'use client';

import Link from 'next/link';
import { useState } from 'react';

type SessionStatus = 'pending' | 'processing' | 'complete' | 'failed';

interface SchemaField {
  name: string;
  type: string;
  required: boolean;
  example: string;
}

interface MockRow {
  rowIndex: number;
  email: string;
  firstName: string;
  lastName: string;
  status: 'valid' | 'error';
  error: string | null;
}

const sessionData = {
  id: 'a1b2c3d4e5f6g7h8',
  fileName: 'contacts_export.csv',
  fileSize: '2.4 MB',
  status: 'processing' as SessionStatus,
  rowsTotal: 4523,
  rowsValid: 4500,
  rowsError: 23,
  webhookUrl: 'https://yourapp.com/webhooks/import',
  createdAt: '2025-01-15T10:30:00Z',
};

const schema: SchemaField[] = [
  { name: 'email', type: 'email', required: true, example: 'jane@example.com' },
  { name: 'first_name', type: 'string', required: true, example: 'Jane' },
  { name: 'last_name', type: 'string', required: true, example: 'Doe' },
  { name: 'company', type: 'string', required: false, example: 'Acme Inc.' },
  { name: 'phone', type: 'string', required: false, example: '+1-555-0100' },
];

const mockRows: MockRow[] = Array.from({ length: 50 }, (_, i) => ({
  rowIndex: i + 1,
  email: i % 7 === 0 ? '' : `user${i + 1}@example.com`,
  firstName: `First${i + 1}`,
  lastName: `Last${i + 1}`,
  status: (i % 7 === 0 ? 'error' : 'valid') as 'valid' | 'error',
  error: i % 7 === 0 ? 'Missing required field: email' : null,
}));

const statusColors: Record<SessionStatus, string> = {
  pending: 'bg-gray-500/20 text-gray-400',
  processing: 'bg-amber-500/20 text-amber-400',
  complete: 'bg-green-500/20 text-green-400',
  failed: 'bg-red-500/20 text-red-400',
};

const ROWS_PER_PAGE = 10;

export default function SessionDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [tab, setTab] = useState<'overview' | 'rows' | 'schema'>('overview');
  const [page, setPage] = useState(0);

  const totalPages = Math.ceil(mockRows.length / ROWS_PER_PAGE);
  const paginatedRows = mockRows.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE);
  const completionPct = sessionData.rowsTotal > 0
    ? Math.round((sessionData.rowsValid / sessionData.rowsTotal) * 100)
    : 0;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[sessionData.status]}`}>
          {sessionData.status}
        </span>
        <h1 className="text-2xl font-bold text-white">{sessionData.fileName}</h1>
        <span className="text-sm text-slate-400">{sessionData.fileSize}</span>
        <span className="text-xs text-slate-500 font-mono">ID: {params.id.slice(0, 8)}&hellip;</span>
      </div>

      <div className="mt-6 flex gap-1 border-b border-slate-800">
        {(['overview', 'rows', 'schema'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
              tab === t
                ? 'border-b-2 border-indigo-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'overview' && (
          <div>
            {sessionData.status === 'processing' && (
              <div className="mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Progress</span>
                  <span className="text-white">{completionPct}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Rows', value: sessionData.rowsTotal.toLocaleString() },
                { label: 'Valid Rows', value: sessionData.rowsValid.toLocaleString() },
                { label: 'Error Rows', value: sessionData.rowsError.toLocaleString() },
                { label: 'Completion', value: `${completionPct}%` },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                  <p className="text-sm text-slate-400">{stat.label}</p>
                  <p className="mt-1 text-xl font-bold text-white">{stat.value}</p>
                </div>
              ))}
            </div>

            {sessionData.webhookUrl && (
              <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-sm text-slate-400">Webhook URL</p>
                <p className="mt-1 font-mono text-sm text-white">{sessionData.webhookUrl}</p>
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <Link
                href={`/api/v1/sessions/${params.id}/export?type=valid`}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
              >
                Download Valid CSV
              </Link>
              <Link
                href={`/api/v1/sessions/${params.id}/export?type=error`}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:border-slate-500"
              >
                Download Error CSV
              </Link>
            </div>
          </div>
        )}

        {tab === 'rows' && (
          <div>
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-800 bg-slate-900 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium text-slate-400">Row</th>
                    <th className="px-4 py-3 font-medium text-slate-400">Email</th>
                    <th className="px-4 py-3 font-medium text-slate-400">First Name</th>
                    <th className="px-4 py-3 font-medium text-slate-400">Last Name</th>
                    <th className="px-4 py-3 font-medium text-slate-400">Status</th>
                    <th className="px-4 py-3 font-medium text-slate-400">Error</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {paginatedRows.map((row) => (
                    <tr
                      key={row.rowIndex}
                      className={`${
                        row.status === 'error'
                          ? 'border-l-2 border-l-red-500'
                          : 'border-l-2 border-l-green-500'
                      }`}
                    >
                      <td className="px-4 py-3 text-slate-400">{row.rowIndex}</td>
                      <td className="px-4 py-3 text-white">{row.email || '—'}</td>
                      <td className="px-4 py-3 text-slate-300">{row.firstName}</td>
                      <td className="px-4 py-3 text-slate-300">{row.lastName}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                            row.status === 'valid'
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-red-400">{row.error ?? ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Page {page + 1} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:border-slate-500 disabled:opacity-30"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:border-slate-500 disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'schema' && (
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-800 bg-slate-900 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium text-slate-400">Field</th>
                  <th className="px-4 py-3 font-medium text-slate-400">Type</th>
                  <th className="px-4 py-3 font-medium text-slate-400">Required</th>
                  <th className="px-4 py-3 font-medium text-slate-400">Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {schema.map((field) => (
                  <tr key={field.name} className="hover:bg-slate-900/50">
                    <td className="px-4 py-3 font-mono text-sm text-white">{field.name}</td>
                    <td className="px-4 py-3 text-slate-300">{field.type}</td>
                    <td className="px-4 py-3">
                      {field.required ? (
                        <span className="text-green-400">✓</span>
                      ) : (
                        <span className="text-slate-500">✗</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-400">{field.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
