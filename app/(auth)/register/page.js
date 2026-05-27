import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth-form";
import { PublicHeader } from "@/components/public-header";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Create account" };

export default async function RegisterPage() {
  if (await getSession()) redirect("/dashboard");

  return (
    <>
      <PublicHeader />
      <main className="grid min-h-[calc(100vh-92px)] place-items-center px-5 pb-12">
        <AuthForm mode="register" />
      </main>
    </>
  );
}
