"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "@/components/ui/Loader";
import { useToast } from "@/context/ToastContext";
import { forgotPassword, getErrorMessage, resetPassword, verifyResetCode } from "@/services/api";

type Step = "email" | "code" | "password" | "done";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const sendCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await forgotPassword(email.trim());
      toast("Reset code sent. Check your inbox.");
      setStep("code");
    } catch (err) {
      setError(getErrorMessage(err, "Could not send the reset code."));
    } finally {
      setBusy(false);
    }
  };

  const confirmCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await verifyResetCode(code.trim());
      toast("Code verified.");
      setStep("password");
    } catch (err) {
      setError(getErrorMessage(err, "The code is invalid or expired."));
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await resetPassword({ email: email.trim(), newPassword: password });
      setStep("done");
      toast("Password updated. You can sign in now.");
      window.setTimeout(() => router.push("/login"), 1200);
    } catch (err) {
      setError(getErrorMessage(err, "Could not reset your password."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page flex justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-7">
        <h1 className="text-2xl font-bold text-ink">Reset your password</h1>
        <p className="mt-1 text-sm text-gray-500">
          {step === "email" && "Enter your account email and we will send a 6-digit reset code."}
          {step === "code" && "Enter the code we sent to your email."}
          {step === "password" && "Choose a new password for your account."}
          {step === "done" && "All set. Redirecting you to the sign-in page..."}
        </p>

        {step === "email" && (
          <form onSubmit={sendCode} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="field-label">Email</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="field-input"
                placeholder="you@example.com"
              />
            </div>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? <Spinner className="h-4 w-4 border-white" /> : "Send reset code"}
            </button>
          </form>
        )}

        {step === "code" && (
          <form onSubmit={confirmCode} className="mt-6 space-y-4">
            <div>
              <label htmlFor="code" className="field-label">Reset code</label>
              <input
                id="code"
                inputMode="numeric"
                required
                value={code}
                onChange={(event) => setCode(event.target.value)}
                className="field-input tracking-[0.3em]"
                placeholder="123456"
              />
            </div>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? <Spinner className="h-4 w-4 border-white" /> : "Verify code"}
            </button>
            <button type="button" onClick={() => setStep("email")} className="w-full text-sm text-gray-500 hover:underline">
              Use a different email
            </button>
          </form>
        )}

        {step === "password" && (
          <form onSubmit={savePassword} className="mt-6 space-y-4">
            <div>
              <label htmlFor="password" className="field-label">New password</label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="field-input"
                placeholder="At least 6 characters"
              />
            </div>
            <div>
              <label htmlFor="confirm" className="field-label">Confirm password</label>
              <input
                id="confirm"
                type="password"
                required
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                className="field-input"
              />
            </div>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? <Spinner className="h-4 w-4 border-white" /> : "Save new password"}
            </button>
          </form>
        )}

        {step === "done" && (
          <Link href="/login" className="btn-primary mt-6 w-full">
            Go to sign in
          </Link>
        )}

        <p className="mt-5 text-center text-sm text-gray-500">
          <Link href="/login" className="font-medium text-brand-700 hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
