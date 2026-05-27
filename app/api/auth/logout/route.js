import { NextResponse } from "next/server";

import { sessionCookie, sessionOptions } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ message: "Signed out." });
  response.cookies.set(sessionCookie, "", { ...sessionOptions(), maxAge: 0 });
  return response;
}
