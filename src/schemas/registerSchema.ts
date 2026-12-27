import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().min(3, "Enter your full name"),
    email: z.string().email("Enter a valid email"),
    phone: z.string().regex(/^01[0-9]{9}$/, "Enter a valid Egyptian mobile number"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    rePassword: z.string(),
  })
  .refine((values) => values.password === values.rePassword, {
    path: ["rePassword"],
    message: "Passwords do not match",
  });

export type RegisterValues = z.infer<typeof registerSchema>;
