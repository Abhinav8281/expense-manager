import { z } from "zod";

import { categories } from "@/lib/constants";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(60),
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters.").max(100)
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  password: z.string().min(1, "Enter your password.")
});

export const expenseSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(100),
  amount: z.coerce.number().positive("Amount must be greater than zero.").max(100000000),
  category: z.enum(categories),
  date: z.string().refine((value) => !Number.isNaN(Date.parse(value)), "Select a date."),
  notes: z.string().trim().max(240).default("")
});

export function firstIssue(error) {
  return error.issues[0]?.message || "Please check your information.";
}
