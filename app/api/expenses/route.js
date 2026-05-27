import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth";
import { addExpense, getExpenses } from "@/lib/storage";
import { expenseSchema, firstIssue } from "@/lib/validation";

export async function GET(request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const result = await getExpenses(user.id, {
    search: searchParams.get("search") || undefined,
    category: searchParams.get("category") || undefined,
    month: searchParams.get("month") || undefined,
    page: Number(searchParams.get("page")) || 1,
    pageSize: Number(searchParams.get("pageSize")) || 6
  });
  return NextResponse.json(result);
}

export async function POST(request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const validated = expenseSchema.safeParse(await request.json());
  if (!validated.success) {
    return NextResponse.json({ error: firstIssue(validated.error) }, { status: 400 });
  }

  const expense = await addExpense(user.id, validated.data);
  return NextResponse.json({ expense }, { status: 201 });
}
