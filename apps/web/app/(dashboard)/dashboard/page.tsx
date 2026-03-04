import Link from 'next/link';

interface KpiCard {
  label: string;
  value: string;
  sub: string;
}

interface MockSession {
  id: string;
  fileName: string;
  status: 'pending' | 'processing' | 'complete' | 'failed';
  rowsValid: number;
  rowsError: number;
  createdAt: string;
}

const kpis: KpiCard[] = [
  { label: 'Active Sessions', value: '3', sub: 'processing' },
  { label: 'Rows Imported Today', value: '12,450', sub: '+1,200 last hour' },
  { label: 'Error Rate', value: '2.3%', sub: 'across all sessions' },
  { label: 'API Keys', value: '4', sub: 'active' },
];

const recentSessions: MockSession[] = [
  { id: 'a1b2c3d4e5f6g7h8', fileName: 'contacts_export.csv', status: 'complete', rowsValid: 4500, rowsError: 23, createdAt: '2025-01-15' },
  { id: 'b2c3d4e5f6g7h8i9', fileName: 'leads_q4.xlsx', status: 'processing', rowsValid: 1200, rowsError: 0, createdAt: '2025-01-15' },
  { id: 'c3d4e5f6g7h8i9j0', fileName: 'users_batch.csv', status: 'complete', rowsValid: 8700, rowsError: 45, createdAt: '2025-01-14' },
  { id: 'd4e5f6g7h8i9j0k1', fileName: 'products.csv', status: 'failed', rowsValid: 0, rowsError: 312, createdAt: '2025-01-14' },
  { id: 'e5f6g7h8i9j0k1l2', fileName: 'employees.xlsx', status: 'pending', rowsValid: 0, rowsError: 0, createdAt: '2025-01-14' },
];

const statusColors: Record<MockSession['status'], string> = {
  pending: 'bg-gray-500/20 text-gray-400',
  processing: 'bg-amber-500/20 text-amber-400',
  complete: 'bg-green-500/20 text-green-400',
  failed: 'bg-red-500/20 text-red-400',
};

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-white">Dashboard</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">{kpi.label}</p>
            <p className="mt-1 text-2xl font-bold text-white">{kpi.value}</p>
            <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-white">Recent Sessions</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-800 bg-slate-900 text-left">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-400">ID</th>
                <th className="px-4 py-3 font-medium text-slate-400">File</th>
                <th className="px-4 py-3 font-medium text-slate-400">Status</th>
                <th className="px-4 py-3 font-medium text-slate-400">Valid</th>
                <th className="px-4 py-3 font-medium text-slate-400">Errors</th>
                <th className="px-4 py-3 font-medium text-slate-400">Created</th>
                <th className="px-4 py-3 font-medium text-slate-400">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {recentSessions.map((s) => (
                <tr key={s.id} className="hover:bg-slate-900/50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-300">
                    {s.id.slice(0, 8)}&hellip;
                  </td>
                  <td className="px-4 py-3 text-white">{s.fileName}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[s.status]}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{s.rowsValid.toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-300">{s.rowsError.toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-400">{s.createdAt}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/api/v1/sessions/${s.id}/export`}
                      className="text-xs text-indigo-400 hover:text-indigo-300"
                    >
                      Download
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
