"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  LogOut,
  Pencil,
  Plus,
  ReceiptText,
  Search,
  Trash2,
  Wallet
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";

import { categories } from "@/lib/constants";
import { useAppStore } from "@/lib/store";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function emptyExpense() {
  return {
    title: "",
    amount: "",
    category: "Food",
    date: new Date().toISOString().slice(0, 10),
    notes: ""
  };
}

async function fetcher(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load expenses.");
  return response.json();
}

export function DashboardClient({ user, initialData }) {
  const router = useRouter();
  const setUser = useAppStore((state) => state.setUser);
  const setTotalExpenses = useAppStore((state) => state.setTotalExpenses);
  const totalExpenses = useAppStore((state) => state.totalExpenses);
  const clearStore = useAppStore((state) => state.clear);
  const [filters, setFilters] = useState({ search: "", category: "", month: "", page: 1 });
  const [form, setForm] = useState(emptyExpense);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ message: "", error: false });

  const query = useMemo(() => {
    const parameters = new URLSearchParams({ page: String(filters.page), pageSize: "6" });
    if (filters.search) parameters.set("search", filters.search);
    if (filters.category) parameters.set("category", filters.category);
    if (filters.month) parameters.set("month", filters.month);
    return `/api/expenses?${parameters.toString()}`;
  }, [filters]);

  const isDefaultQuery = !filters.search && !filters.category && !filters.month && filters.page === 1;
  const { data, error, isLoading, mutate } = useSWR(query, fetcher, {
    fallbackData: isDefaultQuery ? initialData : undefined,
    keepPreviousData: true
  });

  useEffect(() => {
    setUser(user);
  }, [setUser, user]);

  useEffect(() => {
    if (data) setTotalExpenses(data.totalAmount);
  }, [data, setTotalExpenses]);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value, page: 1 }));
  }

  function chooseExpense(expense) {
    setEditing(expense);
    setForm({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      notes: expense.notes
    });
    setFeedback({ message: "", error: false });
  }

  function resetForm() {
    setEditing(null);
    setForm(emptyExpense());
  }

  async function submitExpense(event) {
    event.preventDefault();
    setSaving(true);
    setFeedback({ message: "", error: false });

    const response = await fetch(editing ? `/api/expenses/${editing.id}` : "/api/expenses", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const result = await response.json();
    setSaving(false);

    if (!response.ok) {
      setFeedback({ message: result.error || "Could not save expense.", error: true });
      return;
    }

    setFeedback({ message: editing ? "Expense updated." : "Expense added.", error: false });
    resetForm();
    await mutate();
  }

  async function deleteExpense(expense) {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;

    const response = await fetch(`/api/expenses/${expense.id}`, { method: "DELETE" });
    if (!response.ok) {
      setFeedback({ message: "Could not delete expense.", error: true });
      return;
    }

    if (editing?.id === expense.id) resetForm();
    setFeedback({ message: "Expense deleted.", error: false });
    await mutate();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    clearStore();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/" prefetch className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-lg font-bold text-white">$</span>
          <span className="text-xl font-bold tracking-tight">SpendWise</span>
        </Link>
        <button onClick={logout} className="button-secondary gap-2 px-4 py-2.5" type="button">
          <LogOut size={17} /> Log out
        </button>
      </header>
      <main className="mx-auto max-w-7xl px-5 pb-12 pt-4 sm:px-8">
        <div className="border-b border-[#e5e7df] pb-7">
          <p className="text-sm text-[#667570]">Welcome back, {user.name.split(" ")[0]}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Expense Dashboard</h1>
        </div>

        <section className="mt-7 grid gap-5 sm:grid-cols-3" aria-label="Expense summary">
          <SummaryCard icon={Wallet} title="All Expenses" value={currency.format(totalExpenses)} />
          <SummaryCard icon={ReceiptText} title="Filtered Total" value={currency.format(data?.filteredAmount || 0)} />
          <SummaryCard icon={CalendarDays} title="Matching Records" value={String(data?.total || 0)} />
        </section>

        <div className="mt-7 grid items-start gap-7 lg:grid-cols-[1fr_360px]">
          <section className="card overflow-hidden">
            <div className="border-b border-[#eef0e9] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-xl font-semibold">Expenses</h2>
                <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-forest">
                  {data?.total || 0} results
                </span>
              </div>
              <div className="mt-5 grid gap-3 md:grid-cols-[1fr_155px_170px]">
                <label className="relative">
                  <Search className="absolute left-3 top-3.5 text-[#70807b]" size={17} />
                  <span className="sr-only">Search by title</span>
                  <input
                    value={filters.search}
                    onChange={(event) => updateFilter("search", event.target.value)}
                    className="input pl-10"
                    placeholder="Search expenses"
                  />
                </label>
                <select
                  aria-label="Filter category"
                  className="input"
                  value={filters.category}
                  onChange={(event) => updateFilter("category", event.target.value)}
                >
                  <option value="">All categories</option>
                  {categories.map((category) => <option key={category}>{category}</option>)}
                </select>
                <input
                  aria-label="Filter month"
                  type="month"
                  className="input"
                  value={filters.month}
                  onChange={(event) => updateFilter("month", event.target.value)}
                />
              </div>
            </div>
            {isLoading && !data ? (
              <TableSkeleton />
            ) : error ? (
              <p className="p-8 text-center text-[#b64628]">Unable to load expenses. Please refresh.</p>
            ) : data?.expenses.length ? (
              <ExpenseResults
                data={data}
                onEdit={chooseExpense}
                onDelete={deleteExpense}
                onPage={(page) => setFilters((value) => ({ ...value, page }))}
              />
            ) : (
              <div className="p-12 text-center">
                <ReceiptText className="mx-auto text-[#9aa7a1]" size={38} />
                <h3 className="mt-4 font-semibold">No expenses found</h3>
                <p className="mt-2 text-sm text-[#667570]">Add an expense or change your filters.</p>
              </div>
            )}
          </section>
          <ExpenseForm
            editing={editing}
            form={form}
            setForm={setForm}
            saving={saving}
            feedback={feedback}
            onSubmit={submitExpense}
            onCancel={resetForm}
          />
        </div>
      </main>
    </>
  );
}

function SummaryCard({ icon: Icon, title, value }) {
  return (
    <article className="card flex items-center gap-4 p-5 sm:p-6">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-mint text-forest">
        <Icon size={23} />
      </span>
      <div>
        <p className="text-sm text-[#667570]">{title}</p>
        <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
      </div>
    </article>
  );
}

function ExpenseResults({ data, onEdit, onDelete, onPage }) {
  return (
    <>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#fafaf6] text-xs uppercase tracking-wide text-[#667570]">
            <tr>
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4 text-right">Amount</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.expenses.map((expense) => (
              <tr key={expense.id} className="border-t border-[#eef0e9]">
                <td className="px-6 py-4 font-medium">{expense.title}</td>
                <td className="px-6 py-4"><CategoryTag category={expense.category} /></td>
                <td className="whitespace-nowrap px-6 py-4 text-[#667570]">{formatDate(expense.date)}</td>
                <td className="px-6 py-4 text-right font-semibold">{currency.format(expense.amount)}</td>
                <td className="px-6 py-4">
                  <div className="flex justify-end gap-1">
                    <IconButton label="Edit" onClick={() => onEdit(expense)} icon={Pencil} />
                    <IconButton label="Delete" onClick={() => onDelete(expense)} icon={Trash2} danger />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 p-4 sm:hidden">
        {data.expenses.map((expense) => (
          <article key={expense.id} className="rounded-2xl border border-[#eef0e9] p-4">
            <div className="flex justify-between gap-3">
              <div>
                <p className="font-medium">{expense.title}</p>
                <p className="mt-1 text-xs text-[#667570]">{formatDate(expense.date)}</p>
              </div>
              <p className="font-semibold">{currency.format(expense.amount)}</p>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <CategoryTag category={expense.category} />
              <div className="flex gap-1">
                <IconButton label="Edit" onClick={() => onEdit(expense)} icon={Pencil} />
                <IconButton label="Delete" onClick={() => onDelete(expense)} icon={Trash2} danger />
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-[#eef0e9] p-5 text-sm">
        <button
          type="button"
          disabled={data.page === 1}
          className="button-secondary px-4 py-2"
          onClick={() => onPage(data.page - 1)}
        >
          Previous
        </button>
        <span className="text-[#667570]">Page {data.page} of {data.pages}</span>
        <button
          type="button"
          disabled={data.page === data.pages}
          className="button-secondary px-4 py-2"
          onClick={() => onPage(data.page + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
}

function ExpenseForm({ editing, form, setForm, saving, feedback, onSubmit, onCancel }) {
  return (
    <form onSubmit={onSubmit} className="card p-6 lg:sticky lg:top-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{editing ? "Edit expense" : "Add expense"}</h2>
        {editing && (
          <button type="button" className="text-sm font-medium text-forest hover:underline" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      <p className="mt-2 text-sm text-[#667570]">Keep your records current and organized.</p>
      <div className="mt-6 space-y-4">
        <label>
          <span className="label">Title</span>
          <input className="input" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Groceries" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="label">Amount</span>
            <input className="input" required type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} placeholder="0.00" />
          </label>
          <label>
            <span className="label">Category</span>
            <select className="input" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
        </div>
        <label>
          <span className="label">Date</span>
          <input className="input" required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
        </label>
        <label>
          <span className="label">Notes <span className="font-normal text-[#87948f]">(optional)</span></span>
          <textarea className="input min-h-20 resize-none" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Anything to remember?" />
        </label>
      </div>
      {feedback.message && (
        <p
          aria-live="polite"
          className={`mt-4 rounded-xl px-4 py-3 text-sm ${feedback.error ? "bg-[#fff0ec] text-[#b64628]" : "bg-mint text-forest"}`}
        >
          {feedback.message}
        </p>
      )}
      <button className="button-primary mt-6 w-full gap-2" type="submit" disabled={saving}>
        <Plus size={17} /> {saving ? "Saving..." : editing ? "Save changes" : "Add expense"}
      </button>
    </form>
  );
}

function CategoryTag({ category }) {
  return <span className="rounded-full bg-mint px-3 py-1 text-xs font-medium text-forest">{category}</span>;
}

function IconButton({ label, onClick, icon: Icon, danger = false }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`rounded-lg p-2 transition hover:bg-[#f1f4ef] ${danger ? "text-[#c15438]" : "text-[#536560]"}`}
    >
      <Icon size={16} />
    </button>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-4 p-6" aria-label="Loading expenses">
      {[1, 2, 3, 4].map((row) => <div className="h-12 animate-pulse rounded-xl bg-[#f0f2ed]" key={row} />)}
    </div>
  );
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
    new Date(`${date}T00:00:00`)
  );
}
