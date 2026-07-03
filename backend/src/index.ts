import express from "express";
import type { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import { z } from "zod";
import bcrypt from "bcrypt";
import { HabitModel, UserModel } from "./db.js";
import jwt from "jsonwebtoken";
import { Middleware } from "./middleware.js";
import mongoose from "mongoose";
import cors from "cors";
import { computeStreak, computeBestStreak, periodIndex, type Frequency, type Completion } from "./streak.js";

dotenv.config();

// Fail fast on missing config rather than booting into 100% broken auth.
for (const key of ["JWT_SECRET", "MONGODB_URI"] as const) {
    if (!process.env[key]) {
        console.error(`Missing required environment variable: ${key}`);
        process.exit(1);
    }
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const JWT_SECRET = process.env.JWT_SECRET as string;

mongoose
    .connect(process.env.MONGODB_URI as string)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("MongoDB connection error:", err));

// Restrict CORS to the configured frontend origin in production; open in dev.
app.use(cors({ origin: process.env.FRONTEND_ORIGIN ?? true }));
app.use(express.json());

// ---- Schemas ---------------------------------------------------------------

const signupBody = z.object({
    name: z.string().min(1, "Name is required").max(60),
    email: z.email("Enter a valid email"),
    password: z
        .string()
        .min(6, "Password must be at least 6 characters long")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[0-9]/, "Password must contain at least one number")
});

const habitBody = z.object({
    title: z.string().min(1, "Title is required").max(80),
    goal: z.string().max(160).optional().default(""),
    targetCount: z.coerce.number().int().min(1).max(1000).optional().default(1),
    unit: z.string().max(20).optional().default(""),
    frequency: z.enum(["daily", "weekly", "monthly"]).optional().default("daily"),
    color: z.string().max(20).optional().default("amber"),
    icon: z.string().max(30).optional().default("target")
});

const habitUpdateBody = habitBody.partial();

// Attach derived streak fields to a plain habit object.
function withStreaks(habit: Record<string, any>) {
    const frequency = (habit.frequency ?? "daily") as Frequency;
    const target = habit.targetCount ?? 1;
    const completions = (habit.completions ?? []) as Completion[];
    return {
        ...habit,
        streak: computeStreak(completions, frequency, target),
        bestStreak: Math.max(habit.bestStreak ?? 0, computeBestStreak(completions, frequency, target))
    };
}

// ---- Auth ------------------------------------------------------------------

app.post("/signup", async (req, res) => {
    const parsed = signupBody.safeParse(req.body);
    if (!parsed.success) {
        return res.status(411).json({
            message: parsed.error.issues[0]?.message ?? "Details in incorrect format"
        });
    }

    const { name, email, password } = parsed.data;
    const existing = await UserModel.findOne({ email });
    if (existing) {
        return res.status(409).json({ message: "An account with this email already exists" });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 10);
        await UserModel.create({ name, email, password: passwordHash });
    } catch {
        return res.status(500).json({ message: "Could not create your account. Please try again." });
    }

    return res.status(200).json({ message: "Signed up successfully!" });
});

app.post("/signin", async (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        const user = await UserModel.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign({ userId: user._id.toHexString() }, JWT_SECRET, { expiresIn: "7d" });
        return res.json({
            message: "Signed in successfully",
            token,
            user: { name: user.name, email: user.email }
        });
    } catch {
        return res.status(500).json({ message: "Could not sign you in. Please try again." });
    }
});

app.get("/me", Middleware, async (req, res) => {
    //@ts-ignore - injected by Middleware
    const userId = req.userId as string;
    try {
        const user = await UserModel.findById(userId).select("name email");
        if (!user) return res.status(404).json({ message: "User not found" });
        return res.json({ user: { name: user.name, email: user.email } });
    } catch {
        return res.status(500).json({ message: "Internal server error" });
    }
});

// ---- Habits ----------------------------------------------------------------

app.get("/dashboard", Middleware, async (req, res) => {
    //@ts-ignore - injected by Middleware
    const userId = req.userId as string;
    try {
        const [user, habits] = await Promise.all([
            UserModel.findById(userId).select("name email").lean(),
            HabitModel.find({ userId }).sort({ createdAt: -1 }).lean()
        ]);
        return res.json({
            user: user ? { name: user.name, email: user.email } : null,
            habits: habits.map(withStreaks)
        });
    } catch {
        return res.status(500).json({ message: "Unexpected database error" });
    }
});

app.post("/dashboard/addHabit", Middleware, async (req, res) => {
    const parsed = habitBody.safeParse(req.body);
    if (!parsed.success) {
        return res.status(411).json({
            message: parsed.error.issues[0]?.message ?? "Invalid habit details"
        });
    }

    try {
        //@ts-ignore - injected by Middleware
        const habit = await HabitModel.create({ ...parsed.data, userId: req.userId });
        return res.status(201).json({
            message: "Habit added successfully!",
            habit: withStreaks(habit.toObject())
        });
    } catch {
        return res.status(500).json({ message: "Could not add the habit. Please try again." });
    }
});

app.patch("/dashboard/habit/:id", Middleware, async (req, res) => {
    const habitId = req.params.id;
    if (!mongoose.isValidObjectId(habitId)) {
        return res.status(404).json({ message: "Habit not found" });
    }
    const parsed = habitUpdateBody.safeParse(req.body);
    if (!parsed.success) {
        return res.status(411).json({
            message: parsed.error.issues[0]?.message ?? "Invalid habit details"
        });
    }

    try {
        const updated = await HabitModel.findOneAndUpdate(
            //@ts-ignore - injected by Middleware
            { _id: habitId, userId: req.userId },
            { $set: parsed.data },
            { new: true }
        ).lean();

        if (!updated) return res.status(404).json({ message: "Habit not found" });
        return res.json({ message: "Habit updated successfully", habit: withStreaks(updated) });
    } catch {
        return res.status(500).json({ message: "Internal server error" });
    }
});

app.delete("/dashboard/habit/:id", Middleware, async (req, res) => {
    const habitId = req.params.id;
    if (!mongoose.isValidObjectId(habitId)) {
        return res.status(404).json({ message: "Habit not found" });
    }
    try {
        const deleted = await HabitModel.findOneAndDelete({
            _id: habitId,
            //@ts-ignore - injected by Middleware
            userId: req.userId
        });
        if (!deleted) return res.status(404).json({ message: "Habit not found" });
        return res.json({ message: "Habit deleted successfully" });
    } catch {
        return res.status(500).json({ message: "Internal server error" });
    }
});

// Log (or undo) progress for today. body: { delta?: 1 | -1 }
app.post("/dashboard/habit/:id/checkin", Middleware, async (req, res) => {
    const habitId = req.params.id;
    if (!mongoose.isValidObjectId(habitId)) {
        return res.status(404).json({ message: "Habit not found" });
    }
    const rawDelta = Number(req.body?.delta);
    const delta = Number.isFinite(rawDelta) && rawDelta !== 0 ? Math.trunc(rawDelta) : 1;

    try {
        const habit = await HabitModel.findOne({
            _id: habitId,
            //@ts-ignore - injected by Middleware
            userId: req.userId
        });
        if (!habit) return res.status(404).json({ message: "Habit not found" });

        const now = new Date();
        const todayBucket = periodIndex(now, "daily");
        const completions = (habit.completions ?? []).map((c) => ({
            date: c.date as Date,
            count: (c.count ?? 0) as number
        }));

        const existingIdx = completions.findIndex(
            (c) => periodIndex(new Date(c.date), "daily") === todayBucket
        );

        if (existingIdx >= 0) {
            const entry = completions[existingIdx]!;
            entry.count += delta;
            if (entry.count <= 0) completions.splice(existingIdx, 1);
        } else if (delta > 0) {
            completions.push({ date: now, count: delta });
        }

        const frequency = (habit.frequency ?? "daily") as Frequency;
        const target = habit.targetCount ?? 1;
        const streak = computeStreak(completions, frequency, target);
        const bestStreak = Math.max(habit.bestStreak ?? 0, computeBestStreak(completions, frequency, target));

        habit.set("completions", completions);
        habit.streak = streak;
        habit.bestStreak = bestStreak;
        await habit.save();

        return res.json({
            message: "Progress updated",
            habit: { ...habit.toObject(), streak, bestStreak }
        });
    } catch {
        return res.status(500).json({ message: "Could not update progress. Please try again." });
    }
});

// Catch-all error handler: log server-side, never leak stack traces to clients.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
