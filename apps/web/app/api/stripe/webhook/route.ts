import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { db, subscriptions } from '@importkit/db';
import { eq } from 'drizzle-orm';
import Stripe from 'stripe';

type SubscriptionTier = 'free' | 'pro' | 'business';

export async function POST(req: NextRequest): Promise<NextResponse> {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');
  if (!sig) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const tierMap: Record<string, SubscriptionTier> = {
    [process.env.STRIPE_PRICE_PRO ?? '']: 'pro',
    [process.env.STRIPE_PRICE_BUSINESS ?? '']: 'business',
  };

  switch (event.type) {
    case 'checkout.session.completed': {
      const cs = event.data.object as Stripe.Checkout.Session;
      const userId = cs.metadata?.userId;
      if (!userId) break;
      const sub = await stripe().subscriptions.retrieve(
        cs.subscription as string,
      );
      const priceId = sub.items.data[0].price.id;
      const tier: SubscriptionTier = tierMap[priceId] ?? 'pro';

      const existing = await db()
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId))
        .limit(1);
      if (existing.length > 0) {
        await db()
          .update(subscriptions)
          .set({
            tier,
            stripeSubscriptionId: sub.id,
            stripePriceId: priceId,
            stripeCustomerId: sub.customer as string,
            status: sub.status,
            currentPeriodEnd: new Date(sub.current_period_end * 1000),
          })
          .where(eq(subscriptions.userId, userId));
      } else {
        await db().insert(subscriptions).values({
          userId,
          tier,
          stripeSubscriptionId: sub.id,
          stripePriceId: priceId,
          stripeCustomerId: sub.customer as string,
          status: sub.status,
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
        });
      }
      break;
    }
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription;
      const priceId = sub.items.data[0].price.id;
      const tier: SubscriptionTier = tierMap[priceId] ?? 'pro';
      await db()
        .update(subscriptions)
        .set({
          tier,
          status: sub.status,
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
        })
        .where(eq(subscriptions.stripeSubscriptionId, sub.id));
      break;
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription;
      await db()
        .update(subscriptions)
        .set({ tier: 'free', status: 'canceled' })
        .where(eq(subscriptions.stripeSubscriptionId, sub.id));
      break;
    }
  }

  return NextResponse.json({ received: true });
}
