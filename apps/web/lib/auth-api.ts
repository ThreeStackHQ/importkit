import { NextRequest } from 'next/server';
import { db, apiKeys, workspaces, subscriptions } from '@importkit/db';
import { eq, isNull } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export interface AuthResult {
  workspaceId: string;
  userId: string;
  tier: 'free' | 'pro' | 'business';
}

export async function authenticateApiKey(
  req: NextRequest,
): Promise<AuthResult | null> {
  const apiKey = req.headers.get('x-api-key');
  if (!apiKey || !apiKey.startsWith('ik_live_')) return null;

  const allKeys = await db()
    .select()
    .from(apiKeys)
    .where(isNull(apiKeys.revokedAt));

  let matchedKey: (typeof allKeys)[0] | null = null;
  for (const key of allKeys) {
    const matches = await bcrypt.compare(apiKey, key.keyHash);
    if (matches) {
      matchedKey = key;
      break;
    }
  }

  if (!matchedKey) return null;

  const [workspace] = await db()
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, matchedKey.workspaceId))
    .limit(1);
  if (!workspace) return null;

  const [sub] = await db()
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, workspace.userId))
    .limit(1);
  const tier = (sub?.tier ?? 'free') as 'free' | 'pro' | 'business';

  return { workspaceId: workspace.id, userId: workspace.userId, tier };
}
