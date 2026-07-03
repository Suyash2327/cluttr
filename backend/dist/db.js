import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    }
}, { timestamps: true });
export const UserModel = mongoose.model("User", userSchema);
const habitSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    title: {
        type: String,
        required: true
    },
    // Free-text description of the goal, e.g. "Run 5km", "Read 20 pages".
    goal: {
        type: String,
        default: ""
    },
    // How many units complete one period (e.g. 1 session, 8 glasses, 30 minutes).
    targetCount: {
        type: Number,
        default: 1,
        min: 1
    },
    // Optional unit label shown next to the count, e.g. "min", "km", "glasses".
    unit: {
        type: String,
        default: ""
    },
    frequency: {
        type: String,
        enum: ["daily", "weekly", "monthly"],
        default: "daily"
    },
    // Visual identity for the card (one of the preset accent keys on the client).
    color: {
        type: String,
        default: "amber"
    },
    // Icon key (one of the preset icons on the client).
    icon: {
        type: String,
        default: "target"
    },
    // Current consecutive-period streak (derived from completions on every read).
    streak: {
        type: Number,
        default: 0
    },
    bestStreak: {
        type: Number,
        default: 0
    },
    completions: [
        {
            date: { type: Date, default: Date.now },
            count: { type: Number, default: 1 }
        }
    ]
}, { timestamps: true });
export const HabitModel = mongoose.model("Habit", habitSchema);
//# sourceMappingURL=db.js.map