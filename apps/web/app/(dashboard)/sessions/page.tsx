'use client';

import Link from 'next/link';
import { useState } from 'react';

type SessionStatus = 'pending' | 'processing' | 'complete' | 'failed';

interface Session {
  id: string;
  fileName: string;
  schemaColumns: number;
  status: SessionStatus;
  rowsValid: number;
  rowsError: number;
  createdAt: string;
}

const mockSessions: Session[] = [
  { id: 'a1b2c3d4e5f6g7h8', fileName: 'contacts_export.csv', schemaColumns: 5, status: 'complete', rowsValid: 4500, rowsError: 23, createdAt: '2025-01-15' },
  { id: 'b2c3d4e5f6g7h8i9', fileName: 'leads_q4.xlsx', schemaColumns: 8, status: 'processing', rowsValid: 1200, rowsError: 0, createdAt: '2025-01-15' },
  { id: 'c3d4e5f6g7h8i9j0', fileName: 'users_batch.csv', schemaColumns: 4, status: 'complete', rowsValid: 8700, rowsError: 45, createdAt: '2025-01-14' },
  { id: 'd4e5f6g7h8i9j0k1', fileName: 'products.csv', schemaColumns: 12, status: 'failed', rowsValid: 0, rowsError: 312, createdAt: '2025-01-14' },
  { id: 'e5f6g7h8i9j0k1l2', fileName: 'employees.xlsx', schemaColumns: 6, status: 'pending', rowsValid: 0, rowsError: 0, createdAt: '2025-01-14' },
  { id: 'f6g7h8i9j0k1l2m3', fileName: 'invoices_jan.csv', schemaColumns: 7, status: 'complete', rowsValid: 2300, rowsError: 5, createdAt: '2025-01-13' },
  { id: 'g7h8i9j0k1l2m3n4', fileName: 'vendors.csv', schemaColumns: 4, status: 'complete', rowsValid: 150, rowsError: 0, createdAt: '2025-01-12' },
  { id: 'h8i9j0k1l2m3n4o5', fileName: 'transactions.xlsx', schemaColumns: 9, status: 'failed', rowsValid: 0, rowsError: 1024, createdAt: '2025-01-11' },
];

const statusColors: Record<SessionStatus, string> = {
  pending: 'bg-gray-500/20 text-gray-400',
  processing: 'bg-amber-500/20 text-amber-400',
  complete: 'bg-green-500/20 text-green-400',
  failed: 'bg-red-500/20 text-red-400',
};

const tabs: { label: string; value: SessionStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Processing', value: 'processing' },
  { label: 'Complete', value: 'complete' },
  { label: 'Failed', value: 'failed' },
];

export default function SessionsPage() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<SessionStatus | 'all'>('all');

  const filtered = mockSessions.filter((s) => {
    if (filter !== 'all' && s.status !== filter) return false;
    if (search && !s.fileName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function handleDelete(id: string) {
    if (confirm(`Delete session ${id.slice(0, 8)}...?`)) {
      // TODO: call API
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">Sessions</h1>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          placeholder="Search by file name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none sm:w-64"
        />
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === tab.value
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12 text-center">
          <p className="text-slate-400">No sessions found.</p>
          <p className="mt-2 text-sm text-slate-500">
            Create a session via the API or embed widget to get started.
          </p>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-800 bg-slate-900 text-left">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-400">ID</th>
                <th className="px-4 py-3 font-medium text-slate-400">File</th>
                <th className="px-4 py-3 font-medium text-slate-400">Columns</th>
                <th className="px-4 py-3 font-medium text-slate-400">Status</th>
                <th className="px-4 py-3 font-medium text-slate-400">Valid</th>
                <th className="px-4 py-3 font-medium text-slate-400">Errors</th>
                <th className="px-4 py-3 font-medium text-slate-400">Created</th>
                <th className="px-4 py-3 font-medium text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-900/50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-300">
                    {s.id.slice(0, 8)}&hellip;
                  </td>
                  <td className="px-4 py-3 text-white">{s.fileName}</td>
                  <td className="px-4 py-3 text-slate-300">{s.schemaColumns}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[s.status]}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{s.rowsValid.toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-300">{s.rowsError.toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-400">{s.createdAt}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/sessions/${s.id}`}
                        className="text-xs text-indigo-400 hover:text-indigo-300"
                      >
                        View
                      </Link>
                      <Link
                        href={`/api/v1/sessions/${s.id}/export`}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        Download
                      </Link>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="text-xs text-red-400 hover:text-red-300"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
