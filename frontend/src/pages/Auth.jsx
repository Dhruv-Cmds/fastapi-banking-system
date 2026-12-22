import { useState } from "react";
import { errorMessage } from "../api/api";
import { loginUser, signupUser } from "../api/authApi";
import { Brand } from "../components/Shell";
import { Button, Field, Notice, Tabs } from "../components/ui";

export default function Auth({ expired, onSignIn }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", username: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const signingUp = mode === "signup";
  const bind = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  async function submit(e) {
    e.preventDefault();
    const name = form.name.trim();
    const username = form.username.trim();
    const { password } = form;

    // Same rules as backend/app/schemas/common.py
    let problem = null;
    if (signingUp && !name) problem = "Enter your name.";
    else if (username.length < 3) problem = "The username needs at least 3 characters.";
    else if (password.length < 4) problem = "The password needs at least 4 characters.";
    setError(problem);
    if (problem) return;

    setBusy(true);
    try {
      if (signingUp) {
        await signupUser({ name, username, password });
        // If the automatic sign-in below fails, the user can retry it directly.
        setMode("login");
      }
      const { data } = await loginUser({ username, password });
      onSignIn(data.access_token);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-black p-12 text-white lg:flex">
        <Brand />
        <div>
          <p className="max-w-md text-5xl leading-tight font-semibold tracking-tight">
            Your money, in black and white.
          </p>
          <p className="mt-5 max-w-sm text-neutral-400">
            Open accounts, move money and see every transaction in one place.
          </p>
        </div>
      </div>

      <main className="flex items-center justify-center bg-surface px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Brand />
          </div>
          <h1 className="mb-6 text-2xl font-semibold tracking-tight">
            {signingUp ? "Create your profile" : "Sign in"}
          </h1>
          <Tabs
            label="Sign in or sign up"
            items={[
              ["login", "Sign in"],
              ["signup", "Sign up"],
            ]}
            value={mode}
            onChange={(next) => {
              setMode(next);
              setError(null);
            }}
          />
          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            {signingUp && (
              <Field label="Full name" autoComplete="name" maxLength={50} {...bind("name")} />
            )}
            <Field
              label="Username"
              autoComplete="username"
              autoCapitalize="none"
              maxLength={30}
              {...bind("username")}
            />
            <Field
              label="Password"
              type="password"
              autoComplete={signingUp ? "new-password" : "current-password"}
              maxLength={72}
              {...bind("password")}
            />
            {expired && !error && (
              <Notice kind="info">Your session ended. Sign in again to continue.</Notice>
            )}
            <Notice>{error}</Notice>
            <Button type="submit" disabled={busy} className="min-h-11 w-full">
              {busy ? "Please wait…" : signingUp ? "Create profile" : "Sign in"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
