import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { LuUser, LuMail, LuLockKeyhole, LuLoaderCircle, LuArrowRight, LuCheck } from "react-icons/lu";
import { AuthShell } from "../components/AuthShell";
import { TextField } from "../components/TextField";
import { signup, signin, errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const RULES = [
  { label: "6+ characters", test: (p: string) => p.length >= 6 },
  { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One number", test: (p: string) => /[0-9]/.test(p) },
];

export const Signup = () => {
  const { isAuthenticated, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passwordValid = RULES.every((r) => r.test(password));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Tell us your name");
    if (!emailValid) return setError("Enter a valid email address");
    if (!passwordValid) return setError("Your password doesn't meet the requirements yet");

    setError("");
    setLoading(true);
    try {
      await signup({ name: name.trim(), email: email.trim(), password });
      // Auto sign-in for a seamless first run.
      const { token, user } = await signin({ email: email.trim(), password });
      login(token, user);
      toast(`Welcome to HabiTab, ${user.name.split(" ")[0]}!`, "success");
      navigate("/dashboard");
    } catch (err) {
      const msg = errorMessage(err, "Could not create your account");
      setError(msg);
      toast(msg, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <div className="clay animate-fade-up p-7 sm:p-8">
        <h2 className="font-display text-3xl font-semibold text-ink">Create your account</h2>
        <p className="mt-1 text-sm text-muted">Start building habits in under a minute.</p>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4">
          <TextField id="name" label="Name" value={name} onChange={setName} placeholder="Your name" icon={LuUser} autoComplete="name" />
          <TextField
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="you@example.com"
            icon={LuMail}
            autoComplete="email"
          />
          <TextField
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="Create a password"
            icon={LuLockKeyhole}
            autoComplete="new-password"
          />

          <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
            {RULES.map((r) => {
              const ok = r.test(password);
              return (
                <li key={r.label} className={`flex items-center gap-1.5 text-xs font-medium ${ok ? "text-accent" : "text-muted"}`}>
                  <span className={`grid h-4 w-4 place-items-center rounded-full ${ok ? "bg-accent text-white" : "bg-cream-deep"}`}>
                    {ok && <LuCheck className="text-[10px]" />}
                  </span>
                  {r.label}
                </li>
              );
            })}
          </ul>

          {error && <p className="text-sm font-medium text-danger">{error}</p>}

          <button type="submit" disabled={loading} className="btn btn-primary mt-1 w-full">
            {loading ? <LuLoaderCircle className="animate-spin text-base" /> : <>Create account <LuArrowRight className="text-base" /></>}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/signin" className="font-semibold text-primary hover:text-primary-strong">
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
};
