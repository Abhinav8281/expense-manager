import { jwtVerify } from "jose/jwt/verify";
import { NextResponse } from "next/server";

const sessionCookie = "expense_session";
const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "local-dev-only-change-this-expense-manager-key"
);

export async function middleware(request) {
  const token = request.cookies.get(sessionCookie)?.value;
  let authenticated = false;

  if (token) {
    try {
      await jwtVerify(token, secret);
      authenticated = true;
    } catch {
      authenticated = false;
    }
  }

  if (authenticated) return NextResponse.next();

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("from", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/expenses/:path*"]
};
