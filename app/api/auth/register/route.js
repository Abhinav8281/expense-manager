import { hash } from "bcryptjs";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

import { createToken, sessionCookie, sessionOptions } from "@/lib/auth";
import { createUser, findUserByEmail } from "@/lib/storage";
import { firstIssue, registerSchema } from "@/lib/validation";

export async function POST(request) {
  const validated = registerSchema.safeParse(await request.json());
  if (!validated.success) {
    return NextResponse.json({ error: firstIssue(validated.error) }, { status: 400 });
  }

  if (await findUserByEmail(validated.data.email)) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const user = {
    id: randomUUID(),
    name: validated.data.name,
    email: validated.data.email,
    passwordHash: await hash(validated.data.password, 12),
    createdAt: new Date().toISOString()
  };

  try {
    await createUser(user);
  } catch {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const sessionUser = { id: user.id, name: user.name, email: user.email };
  const response = NextResponse.json({ user: sessionUser }, { status: 201 });
  response.cookies.set(sessionCookie, await createToken(sessionUser), sessionOptions());
  return response;
}
