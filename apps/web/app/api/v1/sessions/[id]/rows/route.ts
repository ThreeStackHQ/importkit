import { NextRequest, NextResponse } from 'next/server';
import { db, importSessions, importRows } from '@importkit/db';
import { eq, and } from 'drizzle-orm';
import { authenticateApiKey } from '@/lib/auth-api';
import { withCors, corsOptions } from '@/lib/cors';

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

  const [session] = await db()
    .select()
    .from(importSessions)
    .where(
      and(
        eq(importSessions.id, params.id),
        eq(importSessions.workspaceId, auth.workspaceId),
      ),
    )
    .limit(1);
  if (!session) {
    return withCors(
      NextResponse.json({ error: 'Not found' }, { status: 404 }),
    );
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') as 'valid' | 'error' | null;
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '100'), 1000);
  const offset = (page - 1) * limit;

  const rows = await db()
    .select()
    .from(importRows)
    .where(
      status
        ? and(
            eq(importRows.sessionId, params.id),
            eq(importRows.status, status),
          )
        : eq(importRows.sessionId, params.id),
    )
    .limit(limit)
    .offset(offset);

  return withCors(NextResponse.json({ rows, page, limit }));
}
