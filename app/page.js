import Image from "next/image";
import Link from "next/link";
import { BarChart3, ShieldCheck, WalletCards } from "lucide-react";

import { PublicHeader } from "@/components/public-header";

export const revalidate = 3600;

const features = [
  {
    icon: WalletCards,
    title: "Track Expenses",
    text: "Quickly add, edit, and categorize every expense."
  },
  {
    icon: BarChart3,
    title: "Analyze Spending",
    text: "Understand your habits with totals and smart filters."
  },
  {
    icon: ShieldCheck,
    title: "Stay in Control",
    text: "Secure accounts keep your personal finances private."
  }
];

export default function HomePage() {
  return (
    <>
      <PublicHeader />
      <main>
        <section className="mx-auto grid max-w-7xl gap-14 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:pb-20 lg:pt-20">
          <div>
            <p className="mb-5 inline-flex rounded-full bg-mint px-4 py-2 text-sm font-semibold text-forest">
              Personal finance, simplified
            </p>
            <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight text-ink sm:text-6xl">
              Take Control of Your Money
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-[#667570]">
              Track expenses, manage budgets, and make smarter financial decisions, all in one
              place.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/register" prefetch className="button-primary gap-2">
                Get Started <span aria-hidden>&rarr;</span>
              </Link>
              <Link href="/login" prefetch className="button-secondary">
                Sign In
              </Link>
            </div>
            <div className="mt-14 flex flex-wrap gap-x-9 gap-y-4 border-t border-[#e5e7df] pt-7 text-sm text-[#61706c]">
              <span><strong className="block text-2xl text-ink">Secure</strong>JWT sessions</span>
              <span><strong className="block text-2xl text-ink">Fast</strong>SWR updates</span>
              <span><strong className="block text-2xl text-ink">Simple</strong>Expense insights</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-5 -z-10 rounded-full bg-[#edf4ee]" />
            <Image
              src="/dashboard-preview.svg"
              width={780}
              height={620}
              alt="SpendWise dashboard with expenses and a spending chart"
              className="h-auto w-full"
              priority
            />
          </div>
        </section>
        <section className="border-t border-[#e7e8df] bg-white/65 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 text-center sm:px-8">
            <h2 className="text-3xl font-bold tracking-tight text-ink">Everything you need to stay on track</h2>
            <p className="mt-3 text-[#667570]">Simple tools to help you manage your finances effectively.</p>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {features.map(({ icon: Icon, title, text }) => (
                <article key={title} className="rounded-3xl bg-[#f8f8f3] px-8 py-10 text-left">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-mint text-forest">
                    <Icon size={26} />
                  </span>
                  <h3 className="mt-6 text-lg font-semibold">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#667570]">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
