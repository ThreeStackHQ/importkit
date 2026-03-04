'use client';

import { useState } from 'react';

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  status: 'active' | 'revoked';
}

const initialKeys: ApiKey[] = [
  { id: '1', name: 'Production', prefix: 'ik_live_abc...', createdAt: '2025-01-10', status: 'active' },
  { id: '2', name: 'Staging', prefix: 'ik_live_def...', createdAt: '2025-01-08', status: 'active' },
  { id: '3', name: 'Development (old)', prefix: 'ik_live_xyz...', createdAt: '2024-12-20', status: 'revoked' },
];

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKey[]>(initialKeys);
  const [showModal, setShowModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyRateLimit, setNewKeyRateLimit] = useState('600');
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleCreate() {
    const fullKey = `ik_live_${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
    setKeys((prev) => [
      {
        id: crypto.randomUUID(),
        name: newKeyName || 'Untitled',
        prefix: `${fullKey.slice(0, 12)}...`,
        createdAt: new Date().toISOString().split('T')[0],
        status: 'active',
      },
      ...prev,
    ]);
    setCreatedKey(fullKey);
    setNewKeyName('');
  }

  function handleRevoke(id: string) {
    setKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, status: 'revoked' as const } : k)),
    );
  }

  function handleCopy() {
    if (createdKey) {
      navigator.clipboard.writeText(createdKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">API Keys</h1>
        <button
          onClick={() => {
            setShowModal(true);
            setCreatedKey(null);
          }}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Create New Key
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-800 bg-slate-900 text-left">
            <tr>
              <th className="px-4 py-3 font-medium text-slate-400">Name</th>
              <th className="px-4 py-3 font-medium text-slate-400">Key</th>
              <th className="px-4 py-3 font-medium text-slate-400">Created</th>
              <th className="px-4 py-3 font-medium text-slate-400">Status</th>
              <th className="px-4 py-3 font-medium text-slate-400">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {keys.map((k) => (
              <tr key={k.id} className="hover:bg-slate-900/50">
                <td className="px-4 py-3 text-white">{k.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-400">{k.prefix}</td>
                <td className="px-4 py-3 text-slate-400">{k.createdAt}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                      k.status === 'active'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {k.status === 'active' ? 'Active' : 'Revoked'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {k.status === 'active' && (
                    <button
                      onClick={() => handleRevoke(k.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Revoke
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6">
            {createdKey ? (
              <div>
                <h2 className="text-lg font-semibold text-white">API Key Created</h2>
                <p className="mt-2 text-sm text-amber-400">
                  Copy this key now — you won&apos;t be able to see it again.
                </p>
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-800 p-3">
                  <code className="flex-1 break-all text-sm text-green-400">{createdKey}</code>
                  <button
                    onClick={handleCopy}
                    className="shrink-0 rounded bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-500"
                  >
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="mt-4 w-full rounded-lg border border-slate-700 py-2 text-sm text-slate-300 hover:border-slate-500"
                >
                  Done
                </button>
              </div>
            ) : (
              <div>
                <h2 className="text-lg font-semibold text-white">Create API Key</h2>
                <div className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="keyName" className="block text-sm font-medium text-slate-300">
                      Key Name
                    </label>
                    <input
                      id="keyName"
                      type="text"
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                      className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                      placeholder="e.g. Production"
                    />
                  </div>
                  <div>
                    <label htmlFor="rateLimit" className="block text-sm font-medium text-slate-300">
                      Rate Limit (req/min)
                    </label>
                    <select
                      id="rateLimit"
                      value={newKeyRateLimit}
                      onChange={(e) => setNewKeyRateLimit(e.target.value)}
                      className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="60">60 / min (Free)</option>
                      <option value="600">600 / min (Pro)</option>
                      <option value="6000">6,000 / min (Business)</option>
                    </select>
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => setShowModal(false)}
                    className="flex-1 rounded-lg border border-slate-700 py-2 text-sm text-slate-300 hover:border-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreate}
                    className="flex-1 rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500"
                  >
                    Create Key
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
