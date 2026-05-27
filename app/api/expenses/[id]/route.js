import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth";
import { editExpense, removeExpense } from "@/lib/storage";
import { expenseSchema, firstIssue } from "@/lib/validation";

export async function PUT(request, { params }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const validated = expenseSchema.safeParse(await request.json());
  if (!validated.success) {
    return NextResponse.json({ error: firstIssue(validated.error) }, { status: 400 });
  }

  const { id } = await params;
  const expense = await editExpense(user.id, id, validated.data);
  if (!expense) return NextResponse.json({ error: "Expense not found." }, { status: 404 });
  return NextResponse.json({ expense });
}

export async function DELETE(_request, { params }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { id } = await params;
  if (!(await removeExpense(user.id, id))) {
    return NextResponse.json({ error: "Expense not found." }, { status: 404 });
  }
  return NextResponse.json({ message: "Expense deleted." });
}
