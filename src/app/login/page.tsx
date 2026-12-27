import { Suspense } from "react";
import Loader from "@/components/ui/Loader";
import LoginForm from "./LoginForm";

export const metadata = { title: "Sign in - FreshCart" };

export default function LoginPage() {
  return (
    <Suspense fallback={<Loader />}>
      <LoginForm />
    </Suspense>
  );
}
