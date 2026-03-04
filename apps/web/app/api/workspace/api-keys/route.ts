import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db, workspaces, apiKeys } from '@importkit/db';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';

async function getWorkspace(userId: string) {
  const [ws] = await db()
    .select()
    .from(workspaces)
    .where(eq(workspaces.userId, userId))
    .limit(1);
  return ws;
}

export async function GET(): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const ws = await getWorkspace(session.user.id);
  if (!ws) {
    return NextResponse.json(
      { error: 'Workspace not found' },
      { status: 404 },
    );
  }
  const keys = await db()
    .select({
      id: apiKeys.id,
      keyPrefix: apiKeys.keyPrefix,
      name: apiKeys.name,
      createdAt: apiKeys.createdAt,
      revokedAt: apiKeys.revokedAt,
    })
    .from(apiKeys)
    .where(eq(apiKeys.workspaceId, ws.id));
  return NextResponse.json({ keys });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body: unknown = await req.json().catch(() => ({}));
  const name = z
    .string()
    .min(1)
    .safeParse((body as Record<string, unknown>).name);
  if (!name.success) {
    return NextResponse.json({ error: 'name required' }, { status: 400 });
  }
  const ws = await getWorkspace(session.user.id);
  if (!ws) {
    return NextResponse.json(
      { error: 'Workspace not found' },
      { status: 404 },
    );
  }

  const rawKey = crypto.randomBytes(16).toString('hex');
  const fullKey = `ik_live_${rawKey}`;
  const keyHash = await bcrypt.hash(fullKey, 12);
  const [key] = await db()
    .insert(apiKeys)
    .values({
      workspaceId: ws.id,
      keyPrefix: 'ik_live_',
      keyHash,
      name: name.data,
    })
    .returning();

  return NextResponse.json(
    { id: key.id, key: fullKey, name: key.name, createdAt: key.createdAt },
    { status: 201 },
  );
}
