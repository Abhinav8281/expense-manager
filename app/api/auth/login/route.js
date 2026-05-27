import { compare } from "bcryptjs";
import { NextResponse } from "next/server";

import { createToken, sessionCookie, sessionOptions } from "@/lib/auth";
import { findUserByEmail } from "@/lib/storage";
import { firstIssue, loginSchema } from "@/lib/validation";

export async function POST(request) {
  const validated = loginSchema.safeParse(await request.json());
  if (!validated.success) {
    return NextResponse.json({ error: firstIssue(validated.error) }, { status: 400 });
  }

  const user = await findUserByEmail(validated.data.email);
  if (!user || !(await compare(validated.data.password, user.passwordHash))) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const sessionUser = { id: user.id, name: user.name, email: user.email };
  const response = NextResponse.json({ user: sessionUser });
  response.cookies.set(sessionCookie, await createToken(sessionUser), sessionOptions());
  return response;
}
