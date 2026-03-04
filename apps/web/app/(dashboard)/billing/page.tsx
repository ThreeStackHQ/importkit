import Link from 'next/link';

const currentPlan = {
  name: 'Free',
  sessionsUsed: 2,
  sessionsLimit: 3,
  rowsUsed: 850,
  rowsLimit: 1000,
};

const plans = [
  {
    name: 'Free',
    price: '$0/mo',
    features: ['3 sessions/month', '1,000 rows/session', 'REST API'],
    current: true,
  },
  {
    name: 'Pro',
    price: '$9/mo',
    features: ['Unlimited sessions', '1M rows/month', 'Webhooks', 'Embeddable widget'],
    current: false,
  },
  {
    name: 'Business',
    price: '$29/mo',
    features: ['Everything in Pro', 'Unlimited rows', 'Priority support', 'Custom domain'],
    current: false,
  },
];

function MeterBar({ label, used, limit }: { label: string; used: number; limit: number }) {
  const pct = Math.min(100, Math.round((used / limit) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-400">{label}</span>
        <span className="text-white">
          {used.toLocaleString()} / {limit.toLocaleString()}
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all ${pct > 80 ? 'bg-amber-500' : 'bg-indigo-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-white">Billing</h1>

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-white">Current Plan</h2>
          <span className="rounded-full bg-indigo-500/20 px-3 py-0.5 text-xs font-medium text-indigo-400">
            {currentPlan.name}
          </span>
        </div>
        <div className="mt-6 space-y-4">
          <MeterBar label="Sessions this month" used={currentPlan.sessionsUsed} limit={currentPlan.sessionsLimit} />
          <MeterBar label="Rows this month" used={currentPlan.rowsUsed} limit={currentPlan.rowsLimit} />
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-white">Plans</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl border p-6 ${
                plan.current ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-800 bg-slate-900'
              }`}
            >
              <h3 className="font-semibold text-white">{plan.name}</h3>
              <p className="mt-1 text-2xl font-bold text-white">{plan.price}</p>
              <ul className="mt-4 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <span className="text-green-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              {plan.current ? (
                <div className="mt-6 rounded-lg border border-slate-600 py-2 text-center text-sm text-slate-400">
                  Current Plan
                </div>
              ) : (
                <Link
                  href="/api/stripe/checkout"
                  className="mt-6 block rounded-lg bg-indigo-600 py-2 text-center text-sm font-medium text-white hover:bg-indigo-500"
                >
                  Upgrade to {plan.name}
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
