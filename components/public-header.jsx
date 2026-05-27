import Link from "next/link";

export function PublicHeader() {
  return (
    <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
      <Link href="/" prefetch className="flex items-center gap-3" aria-label="SpendWise home">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-lg font-bold text-white">
          $
        </span>
        <span className="text-xl font-bold tracking-tight text-ink">SpendWise</span>
      </Link>
      <nav className="flex items-center gap-3" aria-label="Main navigation">
        <Link href="/login" prefetch className="hidden px-3 py-2 text-sm font-medium text-[#52635e] sm:block">
          Sign in
        </Link>
        <Link href="/register" prefetch className="button-primary px-4 py-2.5">
          Get started
        </Link>
      </nav>
    </header>
  );
}
