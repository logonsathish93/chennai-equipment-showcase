import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";
import logo from "@/assets/chennai-equipments-logo.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({
  head: () =>
    pageHead(
      "Reset Administrator Password | Chennai Equipments",
      "Reset your Chennai Equipments website administrator password.",
      "/reset-password",
      true,
    ),
  component: ResetPassword,
});

function ResetPassword() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const hash = window.location.hash;
    if (new URLSearchParams(hash.slice(1)).get("type") !== "recovery") {
      setError(
        "This recovery link is invalid or incomplete. Request a new link from the administrator sign-in page.",
      );
      return;
    }
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    void supabase.auth.getSession().then(({ data: session }) => {
      if (session.session) setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmation = String(form.get("confirmation") ?? "");
    if (password !== confirmation) {
      setError("The passwords do not match.");
      setBusy(false);
      return;
    }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setError(error.message);
    else await navigate({ to: "/admin", search: { tab: "overview", page: 1 } });
    setBusy(false);
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary p-5">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-sm">
        <img src={logo.url} alt="Chennai Equipments" className="w-52" width={1728} height={576} />
        <h1 className="mt-8 text-2xl font-extrabold">Set a new password</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Use at least 8 characters for your administrator password.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">New password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              minLength={8}
              required
              autoComplete="new-password"
              disabled={!ready}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmation">Confirm new password</Label>
            <Input
              id="confirmation"
              name="confirmation"
              type="password"
              minLength={8}
              required
              autoComplete="new-password"
              disabled={!ready}
            />
          </div>
          {error ? (
            <p role="alert" className="rounded-md bg-destructive/10 p-3 text-xs text-destructive">
              {error}
            </p>
          ) : null}
          <Button className="w-full" disabled={!ready || busy}>
            {busy ? <LoaderCircle className="animate-spin" /> : null}Update password
          </Button>
        </form>
        <Link
          to="/admin/login"
          className="mt-6 block text-center text-xs font-bold text-primary-dark"
        >
          Back to administrator sign in
        </Link>
      </div>
    </main>
  );
}
