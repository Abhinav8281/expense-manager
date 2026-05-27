import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

export const sessionCookie = "expense_session";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "local-dev-only-change-this-expense-manager-key"
);

export async function createToken(user) {
  return new SignJWT({ name: user.name, email: user.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function readToken(token) {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    if (!payload.sub || typeof payload.email !== "string" || typeof payload.name !== "string") {
      return null;
    }

    return { id: payload.sub, email: payload.email, name: payload.name };
  } catch {
    return null;
  }
}

export async function getSession() {
  const cookieStore = await cookies();
  return readToken(cookieStore.get(sessionCookie)?.value);
}

export function sessionOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  };
}
