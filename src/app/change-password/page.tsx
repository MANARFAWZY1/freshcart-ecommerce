"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import AuthGate from "@/components/layout/AuthGate";
import { Spinner } from "@/components/ui/Loader";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { changePassword, getErrorMessage } from "@/services/api";

const schema = z
  .object({
    currentPassword: z.string().min(6, "Enter your current password"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    rePassword: z.string(),
  })
  .refine((values) => values.password === values.rePassword, {
    path: ["rePassword"],
    message: "Passwords do not match",
  });

type Values = z.infer<typeof schema>;

function ChangePasswordForm() {
  const { applyToken } = useAuth();
  const { toast } = useToast();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    setSaving(true);
    setError("");
    try {
      const response = await changePassword(values);
      if (response.token) await applyToken(response.token);
      reset();
      toast("Password changed successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Could not change your password."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-lg rounded-2xl border border-gray-200 bg-white p-6">
      <h1 className="text-2xl font-bold text-ink">Change password</h1>
      <p className="mt-1 text-sm text-gray-500">Pick something you do not use anywhere else.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label htmlFor="currentPassword" className="field-label">Current password</label>
          <input id="currentPassword" type="password" className="field-input" {...register("currentPassword")} />
          {errors.currentPassword && <p className="field-error">{errors.currentPassword.message}</p>}
        </div>
        <div>
          <label htmlFor="password" className="field-label">New password</label>
          <input id="password" type="password" className="field-input" {...register("password")} />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>
        <div>
          <label htmlFor="rePassword" className="field-label">Confirm new password</label>
          <input id="rePassword" type="password" className="field-input" {...register("rePassword")} />
          {errors.rePassword && <p className="field-error">{errors.rePassword.message}</p>}
        </div>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Spinner className="h-4 w-4 border-white" /> : "Update password"}
        </button>
      </form>
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <div className="container-page py-8">
      <AuthGate title="Sign in to change your password" message="Password changes are tied to your account.">
        <ChangePasswordForm />
      </AuthGate>
    </div>
  );
}
