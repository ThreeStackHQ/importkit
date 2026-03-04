import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import Link from 'next/link';

const features = [
  {
    title: 'Schema Validation',
    description: 'Define field types, required columns, and custom rules. Reject bad data before it hits your database.',
  },
  {
    title: 'Column Mapping',
    description: 'Let users map their CSV columns to your schema fields with an intuitive drag-and-drop interface.',
  },
  {
    title: 'Error Rows Export',
    description: 'Download rejected rows with error annotations so users can fix and re-import in seconds.',
  },
  {
    title: 'Webhook Notifications',
    description: 'Get notified when imports complete or fail. Push results to Slack, email, or your backend.',
  },
  {
    title: 'Embeddable Widget',
    description: 'Drop a single iframe into your app. Users upload, map, and confirm — all in your UI.',
  },
  {
    title: 'REST API',
    description: 'Full programmatic access. Create sessions, upload files, query rows, and export results via API.',
  },
];

const faqs = [
  {
    q: 'Does ImportKit support both CSV and XLSX files?',
    a: 'Yes. ImportKit accepts .csv, .xlsx, and .xls files. Files are parsed server-side with automatic encoding detection.',
  },
  {
    q: 'What format do webhook payloads use?',
    a: 'Webhooks send a JSON POST with the session ID, status, row counts, and a signed HMAC header for verification.',
  },
  {
    q: 'Can I embed the import widget in an iframe?',
    a: 'Absolutely. Create a session via the API, then point an iframe to /embed/{sessionId}. The widget posts a message to window.parent on completion.',
  },
  {
    q: 'What are the API rate limits?',
    a: 'Free plans get 60 requests/minute, Pro gets 600/min, and Business gets 6,000/min. Upload endpoints have separate per-session limits.',
  },
  {
    q: 'How long is imported data stored?',
    a: 'Session data is retained for 30 days on Free and Pro plans, 90 days on Business. You can export at any time before deletion.',
  },
];

export default async function LandingPage() {
  const session = await auth();
  if (session) redirect('/dashboard');

  return (
    <div className="min-h-screen bg-[#0f0f23] text-white">
      <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#0f0f23]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-xl font-bold text-indigo-400">ImportKit</span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-slate-300 hover:text-white">
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500"
            >
              Start Free
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h1 className="text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl">
          Ship CSV Imports in{' '}
          <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Minutes
          </span>{' '}
          — Not Months
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          ImportKit is a drop-in CSV &amp; Excel import service. Define a schema, embed the
          widget, and let your users import clean data — with validation, column mapping, and
          error handling built in.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link
            href="/signup"
            className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-medium hover:bg-indigo-500"
          >
            Start Free
          </Link>
          <Link
            href="#features"
            className="rounded-lg border border-slate-700 px-6 py-3 text-sm font-medium text-slate-300 hover:border-slate-500"
          >
            View Docs
          </Link>
        </div>
        <div className="mx-auto mt-14 max-w-xl overflow-hidden rounded-xl border border-slate-800 bg-slate-900 text-left">
          <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3">
            <span className="h-3 w-3 rounded-full bg-red-500" />
            <span className="h-3 w-3 rounded-full bg-yellow-500" />
            <span className="h-3 w-3 rounded-full bg-green-500" />
            <span className="ml-2 text-xs text-slate-500">app.ts</span>
          </div>
          <pre className="overflow-x-auto p-5 text-sm leading-relaxed text-slate-300">
            <code>{`import ImportKit from '@importkit/sdk';

const ik = new ImportKit('ik_live_abc123');

const session = await ik.sessions.create({
  schema: {
    fields: [
      { name: 'email', type: 'email', required: true },
      { name: 'name',  type: 'string' },
    ],
  },
  webhookUrl: 'https://yourapp.com/hook',
});

// Embed: <iframe src={session.embedUrl} />`}</code>
          </pre>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold">Everything you need for data imports</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-400">
          Stop building import flows from scratch. ImportKit handles parsing, validation, mapping,
          and error reporting out of the box.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 hover:border-indigo-500/40"
            >
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold">How ImportKit compares</h2>
        <div className="mt-10 overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-800 bg-slate-900 text-left">
              <tr>
                <th className="px-6 py-4 font-medium text-slate-400">Feature</th>
                <th className="px-6 py-4 font-medium text-indigo-400">ImportKit</th>
                <th className="px-6 py-4 font-medium text-slate-400">Flatfile</th>
                <th className="px-6 py-4 font-medium text-slate-400">Papa Parse</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {([
                ['Schema Validation', '✓', '✓', '✗'],
                ['Column Mapping', '✓', '✓', '✗'],
                ['Embeddable Widget', '✓', '✗', '✗'],
                ['Webhooks', '✓', '✗', '✗'],
                ['Price', '$9/mo', '$375/mo', 'Free (manual)'],
              ] as const).map(([feature, ik, ff, pp]) => (
                <tr key={feature} className="hover:bg-slate-900/50">
                  <td className="px-6 py-3 text-slate-300">{feature}</td>
                  <td className="px-6 py-3 font-medium text-green-400">{ik}</td>
                  <td className="px-6 py-3 text-slate-400">{ff}</td>
                  <td className="px-6 py-3 text-slate-500">{pp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold">Simple, transparent pricing</h2>
        <p className="mt-3 text-center text-slate-400">Start free. Upgrade when you need more.</p>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {([
            {
              name: 'Free',
              price: '$0',
              period: '/mo',
              items: ['3 sessions/month', '1,000 rows/session', 'REST API', 'Community support'],
              cta: 'Get Started',
              highlight: false,
            },
            {
              name: 'Pro',
              price: '$9',
              period: '/mo',
              items: ['Unlimited sessions', '1M rows/month', 'Webhooks', 'Embeddable widget', 'Email support'],
              cta: 'Start Pro Trial',
              highlight: true,
            },
            {
              name: 'Business',
              price: '$29',
              period: '/mo',
              items: ['Everything in Pro', 'Unlimited rows', 'Priority support', 'Custom domain', 'SLA guarantee'],
              cta: 'Contact Sales',
              highlight: false,
            },
          ] as const).map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl border p-8 ${
                plan.highlight
                  ? 'border-indigo-500 bg-indigo-500/5'
                  : 'border-slate-800 bg-slate-900/30'
              }`}
            >
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <div className="mt-4">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-slate-400">{plan.period}</span>
              </div>
              <ul className="mt-6 space-y-3">
                {plan.items.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-slate-300">
                    <span className="text-green-400">✓</span> {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className={`mt-8 block rounded-lg py-2.5 text-center text-sm font-medium ${
                  plan.highlight
                    ? 'bg-indigo-600 hover:bg-indigo-500'
                    : 'border border-slate-700 hover:border-slate-500'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold">Frequently asked questions</h2>
        <div className="mt-10 space-y-4">
          {faqs.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-xl border border-slate-800 bg-slate-900/30 px-6 py-4"
            >
              <summary className="cursor-pointer text-sm font-medium text-slate-200 group-open:text-indigo-400">
                {faq.q}
              </summary>
              <p className="mt-3 text-sm text-slate-400">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <span className="text-sm text-slate-500">&copy; 2025 ImportKit. All rights reserved.</span>
          <div className="flex gap-6 text-sm text-slate-500">
            <Link href="#features" className="hover:text-white">Features</Link>
            <Link href="/login" className="hover:text-white">Sign In</Link>
            <Link href="/signup" className="hover:text-white">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
