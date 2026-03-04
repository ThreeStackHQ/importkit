import { NextRequest, NextResponse } from 'next/server';
import { db, importSessions, importRows } from '@importkit/db';
import { eq, and } from 'drizzle-orm';
import { authenticateApiKey } from '@/lib/auth-api';
import { withCors, corsOptions } from '@/lib/cors';

async function getSession(sessionId: string, workspaceId: string) {
  const [session] = await db()
    .select()
    .from(importSessions)
    .where(
      and(
        eq(importSessions.id, sessionId),
        eq(importSessions.workspaceId, workspaceId),
      ),
    )
    .limit(1);
  return session;
}

export async function OPTIONS(): Promise<NextResponse> {
  return corsOptions();
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  const auth = await authenticateApiKey(req);
  if (!auth) {
    return withCors(
      NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    );
  }

  const session = await getSession(params.id, auth.workspaceId);
  if (!session) {
    return withCors(
      NextResponse.json({ error: 'Not found' }, { status: 404 }),
    );
  }

  return withCors(NextResponse.json({ session }));
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  const auth = await authenticateApiKey(req);
  if (!auth) {
    return withCors(
      NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    );
  }

  const session = await getSession(params.id, auth.workspaceId);
  if (!session) {
    return withCors(
      NextResponse.json({ error: 'Not found' }, { status: 404 }),
    );
  }

  await db().delete(importRows).where(eq(importRows.sessionId, params.id));
  await db()
    .delete(importSessions)
    .where(eq(importSessions.id, params.id));

  return withCors(NextResponse.json({ success: true }));
}
