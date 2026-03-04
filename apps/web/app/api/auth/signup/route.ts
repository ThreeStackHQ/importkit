import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { db, users, workspaces, apiKeys } from '@importkit/db';
import { eq } from 'drizzle-orm';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
});

export async function POST(req: NextRequest): Promise<NextResponse> {
  const body: unknown = await req.json();
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { email, password, name } = parsed.data;
  const existing = await db()
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing.length > 0) {
    return NextResponse.json(
      { error: 'Email already in use' },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [user] = await db()
    .insert(users)
    .values({ email, passwordHash, name })
    .returning();

  const [workspace] = await db()
    .insert(workspaces)
    .values({ userId: user.id, name: `${name}'s Workspace` })
    .returning();

  const rawKey = crypto.randomBytes(16).toString('hex');
  const fullKey = `ik_live_${rawKey}`;
  const keyHash = await bcrypt.hash(fullKey, 12);
  await db().insert(apiKeys).values({
    workspaceId: workspace.id,
    keyPrefix: 'ik_live_',
    keyHash,
    name: 'Default Key',
  });

  return NextResponse.json(
    { success: true, message: 'Account created. Your API key: ' + fullKey },
    { status: 201 },
  );
}
