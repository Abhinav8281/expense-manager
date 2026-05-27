import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth-form";
import { PublicHeader } from "@/components/public-header";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getSession()) redirect("/dashboard");

  return (
    <>
      <PublicHeader />
      <main className="grid min-h-[calc(100vh-92px)] place-items-center px-5 pb-12">
        <AuthForm mode="login" />
      </main>
    </>
  );
}
