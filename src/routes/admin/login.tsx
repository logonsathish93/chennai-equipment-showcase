import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LoaderCircle, LockKeyhole } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import logo from "@/assets/chennai-equipments-logo.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/lib/seo";

type Mode = "signin" | "signup" | "forgot";

export const Route = createFileRoute("/admin/login")({
  head: () =>
    pageHead(
      "Website Administration | Chennai Equipments",
      "Secure administration for Chennai Equipments website content.",
      "/admin/login",
      true,
    ),
  component: AdminLogin,
});

function AdminLogin() {
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (session) void navigate({ to: "/admin", search: { tab: "overview", page: 1 } });
  }, [session, navigate]);

  async function passwordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError("The email or password could not be verified.");
      else await navigate({ to: "/admin", search: { tab: "overview", page: 1 } });
    } else if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/admin/login` },
      });
      if (error) setError(error.message);
      else if (!data.session)
        setMessage(
          "Check your email to confirm the account, then return here to sign in. Administrator access is granted only to invited addresses.",
        );
      else await navigate({ to: "/admin", search: { tab: "overview", page: 1 } });
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) setError(error.message);
      else setMessage("If the account exists, a password reset link has been sent to your email.");
    }
    setBusy(false);
  }

  async function oauth(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
      extraParams: provider === "google" ? { prompt: "select_account" } : {},
    });
    if (result.error) {
      setError(result.error.message);
      setBusy(false);
      return;
    }
    if (!result.redirected) await navigate({ to: "/admin", search: { tab: "overview", page: 1 } });
  }

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[.9fr_1.1fr]">
      <section className="relative hidden overflow-hidden bg-dark p-12 text-dark-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="industrial-grid absolute inset-0 opacity-30" />
        <div className="relative">
          <div className="inline-block rounded-lg bg-background p-3">
            <img
              src={logo.url}
              alt="Chennai Equipments"
              className="w-56"
              width={1728}
              height={576}
            />
          </div>
        </div>
        <div className="relative">
          <span className="eyebrow text-primary">Website administration</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight">
            Your catalogue. Your projects. Your enquiries.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-dark-foreground/65">
            A protected workspace for Chennai Equipments to keep website content accurate without
            coding.
          </p>
        </div>
        <p className="relative text-xs text-dark-foreground/45">
          Only invited administrator accounts can access website data.
        </p>
      </section>
      <section className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            Back to website
          </Link>
          <div className="rounded-2xl border p-6 shadow-sm sm:p-8">
            <div className="grid size-11 place-items-center rounded-xl bg-primary-soft">
              <LockKeyhole className="size-5 text-primary-dark" />
            </div>
            <h2 className="mt-5 text-2xl font-extrabold">
              {mode === "signin"
                ? "Administrator sign in"
                : mode === "signup"
                  ? "Create invited account"
                  : "Reset your password"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {mode === "signup"
                ? "Only an invited email address can claim administrator access."
                : "Use your administrator account to continue."}
            </p>
            {mode !== "forgot" ? (
              <div className="mt-6 grid gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => void oauth("google")}
                  className="h-11 border-[#747775] bg-white text-sm font-medium text-[#1F1F1F]"
                >
                  <GoogleMark />
                  Continue with Google
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => void oauth("lovable")}
                  className="h-11"
                >
                  <LovableMark className="size-[18px]" />
                  Continue with Lovable
                </Button>
                <div className="flex items-center gap-3 py-1">
                  <span className="h-px flex-1 bg-border" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    or use email
                  </span>
                  <span className="h-px flex-1 bg-border" />
                </div>
              </div>
            ) : null}
            <form onSubmit={passwordSubmit} className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={255}
                />
              </div>
              {mode !== "forgot" ? (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    required
                    minLength={8}
                  />
                </div>
              ) : null}
              {error ? (
                <p
                  role="alert"
                  className="rounded-md bg-destructive/10 p-3 text-xs leading-5 text-destructive"
                >
                  {error}
                </p>
              ) : null}
              {message ? (
                <p
                  role="status"
                  className="rounded-md bg-primary-soft p-3 text-xs leading-5 text-primary-dark"
                >
                  {message}
                </p>
              ) : null}
              <Button type="submit" className="h-11 w-full" disabled={busy}>
                {busy ? <LoaderCircle className="animate-spin" /> : null}
                {mode === "signin"
                  ? "Sign in"
                  : mode === "signup"
                    ? "Create account"
                    : "Send reset link"}
              </Button>
            </form>
            <div className="mt-6 text-center text-xs text-muted-foreground">
              {mode === "signin" ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setError("");
                      setMessage("");
                    }}
                    className="font-bold text-primary-dark hover:underline"
                  >
                    Forgot password?
                  </button>
                  <span className="mx-2">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signup");
                      setError("");
                      setMessage("");
                    }}
                    className="font-bold text-primary-dark hover:underline"
                  >
                    Invited? Create account
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setError("");
                    setMessage("");
                  }}
                  className="font-bold text-primary-dark hover:underline"
                >
                  Back to sign in
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" className="size-[18px]" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}
