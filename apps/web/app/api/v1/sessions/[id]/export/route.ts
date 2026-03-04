import { NextRequest, NextResponse } from 'next/server';
import { db, importSessions, importRows } from '@importkit/db';
import { eq, and } from 'drizzle-orm';
import { authenticateApiKey } from '@/lib/auth-api';
import { withCors, corsOptions, corsHeaders } from '@/lib/cors';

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
  const format = searchParams.get('format') ?? 'json';

  const rows = await db()
    .select()
    .from(importRows)
    .where(
      and(
        eq(importRows.sessionId, params.id),
        eq(importRows.status, 'valid'),
      ),
    );

  if (format === 'csv') {
    if (rows.length === 0) {
      return withCors(
        new NextResponse('', {
          headers: { 'Content-Type': 'text/csv', ...corsHeaders() },
        }),
      );
    }
    const data = rows[0].data as Record<string, unknown>;
    const fields = Object.keys(data);
    const header = fields.join(',');
    const csvRows = rows.map((r: typeof rows[number]) => {
      const rowData = r.data as Record<string, unknown>;
      return fields
        .map((f) => {
          const val = String(rowData[f] ?? '');
          return val.includes(',')
            ? `"${val.replace(/"/g, '""')}"`
            : val;
        })
        .join(',');
    });
    const csv = [header, ...csvRows].join('\n');
    return withCors(
      new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="export-${params.id}.csv"`,
        },
      }),
    );
  }

  return withCors(NextResponse.json({ rows: rows.map((r: typeof rows[number]) => r.data) }));
}
