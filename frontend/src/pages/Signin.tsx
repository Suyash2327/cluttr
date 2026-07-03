import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { LuMail, LuLockKeyhole, LuLoaderCircle, LuArrowRight } from "react-icons/lu";
import { AuthShell } from "../components/AuthShell";
import { TextField } from "../components/TextField";
import { signin, errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export const Signin = () => {
  const { isAuthenticated, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { token, user } = await signin({ email: email.trim(), password });
      login(token, user);
      toast(`Welcome back, ${user.name.split(" ")[0]}!`, "success");
      navigate("/dashboard");
    } catch (err) {
      const msg = errorMessage(err, "Could not sign you in");
      setError(msg);
      toast(msg, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <div className="clay animate-fade-up p-7 sm:p-8">
        <h2 className="font-display text-3xl font-semibold text-ink">Welcome back</h2>
        <p className="mt-1 text-sm text-muted">Sign in to keep your streaks alive.</p>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4">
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
            placeholder="Your password"
            icon={LuLockKeyhole}
            autoComplete="current-password"
            error={error}
          />
          <button type="submit" disabled={loading} className="btn btn-primary mt-2 w-full">
            {loading ? <LuLoaderCircle className="animate-spin text-base" /> : <>Sign in <LuArrowRight className="text-base" /></>}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          New to HabiTab?{" "}
          <Link to="/signup" className="font-semibold text-primary hover:text-primary-strong">
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
};
