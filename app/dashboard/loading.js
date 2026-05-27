export default function LoadingDashboard() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <div className="mb-8 h-12 w-72 animate-pulse rounded-xl bg-[#ebeee8]" />
      <div className="grid gap-5 md:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-32 animate-pulse rounded-3xl bg-white" />
        ))}
      </div>
      <div className="mt-8 h-96 animate-pulse rounded-3xl bg-white" />
    </main>
  );
}
