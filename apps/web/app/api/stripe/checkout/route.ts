import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { stripe, PLAN_PRICES } from '@/lib/stripe';
import { z } from 'zod';

const checkoutSchema = z.object({ plan: z.enum(['pro', 'business']) });

export async function POST(req: NextRequest): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body: unknown = await req.json().catch(() => ({}));
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
  }

  const checkoutSession = await stripe().checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price: PLAN_PRICES[parsed.data.plan], quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_URL}/dashboard?upgraded=1`,
    cancel_url: `${process.env.NEXT_PUBLIC_URL}/dashboard/billing`,
    metadata: { userId: session.user.id, plan: parsed.data.plan },
  });

  return NextResponse.json({ url: checkoutSession.url });
}
