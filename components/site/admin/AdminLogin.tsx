import React, { useState } from "react";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  LockIcon,
  MailIcon,
  ShieldCheckIcon,
  UserIcon,
} from "@/components/icons/Icons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { authService } from "@/lib/portfolio/authService";
import { Button, Field, Input } from "./ui";

interface AdminLoginProps {
  onSuccess: () => void;
  onExit: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onSuccess,
  onExit,
}) => {
  const isInitialized = authService.isMasterInitialized();
  const [isSetupMode, setIsSetupMode] = useState(!isInitialized);

  const [email, setEmail] = useState(
    isInitialized ? "" : "ytabhabibbd@gmail.com",
  );
  const [name, setName] = useState("Habib");
  // Only the first-run wizard is prefilled with the demo key.
  const [password, setPassword] = useState(isInitialized ? "" : "admin123");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = isSetupMode
        ? authService.setupMasterAccount(name, email, password)
        : authService.login(email, password);
      if (res.success) onSuccess();
      else setErrorMsg(res.message);
    } catch {
      setErrorMsg("Something went wrong while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const iconInput = (icon: React.ReactNode, input: React.ReactNode) => (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">
        {icon}
      </span>
      {input}
    </div>
  );

  return (
    <div className="relative flex min-h-dvh flex-col bg-background font-sans text-foreground">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          Back to website
        </button>
        <ThemeToggle />
      </div>

      <div className="flex flex-1 items-center justify-center px-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-lg bg-hero text-white shadow-[0_10px_30px_-12px_rgb(155_27_6/0.6)]">
              <ShieldCheckIcon className="size-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {isSetupMode ? "Set up admin access" : "Sign in to admin"}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {isSetupMode
                ? "Create the master account that manages this site."
                : "Manage services, projects, articles and inquiries."}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_20px_40px_-24px_rgb(0_0_0/0.25)] sm:p-6">
            {errorMsg && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-md border border-danger/30 bg-danger/5 px-3 py-2.5 text-sm text-danger"
              >
                <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid gap-4">
              {isSetupMode && (
                <Field label="Name">
                  {(id) =>
                    iconInput(
                      <UserIcon />,
                      <Input
                        id={id}
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="name"
                        className="pl-9"
                      />,
                    )
                  }
                </Field>
              )}

              <Field label="Email">
                {(id) =>
                  iconInput(
                    <MailIcon />,
                    <Input
                      id={id}
                      type="email"
                      inputMode="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="username"
                      placeholder="you@example.com"
                      className="pl-9"
                    />,
                  )
                }
              </Field>

              <Field
                label="Password"
                hint={
                  isSetupMode
                    ? "Demo key: admin123. Change it before going live."
                    : undefined
                }
              >
                {(id) =>
                  iconInput(
                    <LockIcon />,
                    <Input
                      id={id}
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={
                        isSetupMode ? "new-password" : "current-password"
                      }
                      placeholder="••••••••"
                      className="pl-9"
                    />,
                  )
                }
              </Field>

              <Button
                type="submit"
                disabled={loading}
                className="mt-1 h-11 w-full"
              >
                {loading
                  ? "Please wait…"
                  : isSetupMode
                    ? "Create account & sign in"
                    : "Sign in"}
                {!loading && <ArrowRightIcon />}
              </Button>
            </form>
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isSetupMode ? "Already set up?" : "Need to reconfigure?"}{" "}
            <button
              type="button"
              onClick={() => {
                setIsSetupMode(!isSetupMode);
                setErrorMsg(null);
              }}
              className="cursor-pointer font-medium text-primary hover:underline"
            >
              {isSetupMode ? "Sign in" : "Run setup again"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
