"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(result.error || "Unable to continue.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="card w-full max-w-md p-7 sm:p-9">
      <p className="text-sm font-semibold text-forest">{isRegister ? "Get started" : "Welcome back"}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        {isRegister ? "Create account" : "Sign in"}
      </h1>
      <p className="mt-3 text-sm leading-6 text-[#667570]">
        {isRegister ? "Build clearer spending habits today." : "Continue tracking your expenses."}
      </p>
      <div className="mt-8 space-y-5">
        {isRegister && (
          <label>
            <span className="label">Full name</span>
            <input className="input" name="name" autoComplete="name" required placeholder="Alex Morgan" />
          </label>
        )}
        <label>
          <span className="label">Email address</span>
          <input className="input" type="email" name="email" autoComplete="email" required placeholder="alex@example.com" />
        </label>
        <label>
          <span className="label">Password</span>
          <input
            className="input"
            type="password"
            name="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={isRegister ? 8 : undefined}
            required
            placeholder={isRegister ? "At least 8 characters" : "Your password"}
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-[#fff0ec] px-4 py-3 text-sm text-[#b64628]">
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className="button-primary mt-7 w-full">
        {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
      </button>
      <p className="mt-6 text-center text-sm text-[#667570]">
        {isRegister ? "Already have an account? " : "New to SpendWise? "}
        <Link className="font-semibold text-forest hover:underline" href={isRegister ? "/login" : "/register"} prefetch>
          {isRegister ? "Sign in" : "Create account"}
        </Link>
      </p>
    </form>
  );
}
