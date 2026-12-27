import { Suspense } from "react";
import Loader from "@/components/ui/Loader";
import RegisterForm from "./RegisterForm";

export const metadata = { title: "Create account - FreshCart" };

export default function RegisterPage() {
  return (
    <Suspense fallback={<Loader />}>
      <RegisterForm />
    </Suspense>
  );
}
