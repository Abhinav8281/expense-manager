import "server-only";

import { randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { MongoClient } from "mongodb";

const filePath = path.join(process.cwd(), "data", "store.json");
let mongoClient = null;

async function mongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;

  mongoClient ||= new MongoClient(uri).connect();
  const client = await mongoClient;
  const db = client.db(process.env.MONGODB_DB || "expense_manager");
  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("expenses").createIndex({ userId: 1, date: -1 })
  ]);
  return db;
}

async function loadStore() {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch {
    return { users: [], expenses: [] };
  }
}

async function saveStore(store) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(store, null, 2), "utf8");
}

export async function findUserByEmail(email) {
  const db = await mongo();
  if (db) return db.collection("users").findOne({ email });

  const store = await loadStore();
  return store.users.find((user) => user.email === email) || null;
}

export async function createUser(user) {
  const db = await mongo();
  if (db) {
    await db.collection("users").insertOne(user);
    return user;
  }

  const store = await loadStore();
  store.users.push(user);
  await saveStore(store);
  return user;
}

async function allUserExpenses(userId) {
  const db = await mongo();
  if (db) {
    return db.collection("expenses").find({ userId }).sort({ date: -1 }).toArray();
  }

  const store = await loadStore();
  return store.expenses
    .filter((expense) => expense.userId === userId)
    .sort((left, right) => right.date.localeCompare(left.date));
}

export async function getExpenses(userId, filters = {}) {
  const all = await allUserExpenses(userId);
  const search = filters.search?.trim().toLowerCase() || "";
  const filtered = all.filter((expense) => {
    const matchesSearch = !search || expense.title.toLowerCase().includes(search);
    const matchesCategory = !filters.category || expense.category === filters.category;
    const matchesMonth = !filters.month || expense.date.startsWith(filters.month);
    return matchesSearch && matchesCategory && matchesMonth;
  });
  const pageSize = Math.min(Math.max(filters.pageSize || 6, 1), 25);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(Math.max(filters.page || 1, 1), pages);

  return {
    expenses: filtered.slice((page - 1) * pageSize, page * pageSize),
    total: filtered.length,
    page,
    pageSize,
    pages,
    totalAmount: all.reduce((total, expense) => total + expense.amount, 0),
    filteredAmount: filtered.reduce((total, expense) => total + expense.amount, 0)
  };
}

export async function addExpense(userId, input) {
  const timestamp = new Date().toISOString();
  const expense = {
    id: randomUUID(),
    userId,
    ...input,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  const db = await mongo();
  if (db) {
    await db.collection("expenses").insertOne(expense);
    return expense;
  }

  const store = await loadStore();
  store.expenses.push(expense);
  await saveStore(store);
  return expense;
}

export async function editExpense(userId, id, input) {
  const updatedAt = new Date().toISOString();
  const db = await mongo();
  if (db) {
    return db.collection("expenses").findOneAndUpdate(
      { id, userId },
      { $set: { ...input, updatedAt } },
      { returnDocument: "after" }
    );
  }

  const store = await loadStore();
  const expense = store.expenses.find((item) => item.id === id && item.userId === userId);
  if (!expense) return null;
  Object.assign(expense, input, { updatedAt });
  await saveStore(store);
  return expense;
}

export async function removeExpense(userId, id) {
  const db = await mongo();
  if (db) {
    const result = await db.collection("expenses").deleteOne({ id, userId });
    return result.deletedCount === 1;
  }

  const store = await loadStore();
  const previousLength = store.expenses.length;
  store.expenses = store.expenses.filter(
    (expense) => !(expense.id === id && expense.userId === userId)
  );
  if (store.expenses.length === previousLength) return false;
  await saveStore(store);
  return true;
}
