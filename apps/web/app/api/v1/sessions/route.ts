import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, importSessions } from '@importkit/db';
import { eq, and, gte, sql } from 'drizzle-orm';
import { authenticateApiKey } from '@/lib/auth-api';
import { TIER_LIMITS } from '@/lib/tier';
import { withCors, corsOptions } from '@/lib/cors';

const schemaFieldSchema = z.object({
  field: z.string().min(1),
  type: z.enum(['string', 'number', 'boolean', 'date', 'email']),
  required: z.boolean().optional().default(false),
  unique: z.boolean().optional().default(false),
});

const createSessionSchema = z.object({
  schema: z.array(schemaFieldSchema).min(1),
  webhookUrl: z.string().url().optional(),
  delimiter: z.string().optional().default(','),
});

export async function OPTIONS(): Promise<NextResponse> {
  return corsOptions();
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const auth = await authenticateApiKey(req);
  if (!auth) {
    return withCors(
      NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    );
  }

  const body: unknown = await req.json().catch(() => null);
  const parsed = createSessionSchema.safeParse(body);
  if (!parsed.success) {
    return withCors(
      NextResponse.json({ error: parsed.error.flatten() }, { status: 400 }),
    );
  }

  const limits = TIER_LIMITS[auth.tier];
  if (limits.sessionsPerMonth !== Infinity) {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const [{ count }] = await db()
      .select({ count: sql<number>`count(*)` })
      .from(importSessions)
      .where(
        and(
          eq(importSessions.workspaceId, auth.workspaceId),
          gte(importSessions.createdAt, startOfMonth),
        ),
      );
    if (Number(count) >= limits.sessionsPerMonth) {
      return withCors(
        NextResponse.json(
          { error: `Session limit reached for ${auth.tier} tier` },
          { status: 429 },
        ),
      );
    }
  }

  const [session] = await db()
    .insert(importSessions)
    .values({
      workspaceId: auth.workspaceId,
      schema: parsed.data.schema,
      webhookUrl: parsed.data.webhookUrl,
      delimiter: parsed.data.delimiter,
    })
    .returning();

  return withCors(
    NextResponse.json({ id: session.id, status: session.status }, { status: 201 }),
  );
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const auth = await authenticateApiKey(req);
  if (!auth) {
    return withCors(
      NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    );
  }

  const { searchParams } = new URL(req.url);
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 100);
  const offset = parseInt(searchParams.get('offset') ?? '0');
  const status = searchParams.get('status');

  const sessions = await db()
    .select()
    .from(importSessions)
    .where(
      status
        ? and(
            eq(importSessions.workspaceId, auth.workspaceId),
            eq(
              importSessions.status,
              status as 'pending' | 'processing' | 'complete' | 'failed',
            ),
          )
        : eq(importSessions.workspaceId, auth.workspaceId),
    )
    .limit(limit)
    .offset(offset);

  return withCors(NextResponse.json({ sessions }));
}
