'use client';

import { useState } from 'react';

export default function SettingsPage() {
  const [workspaceName, setWorkspaceName] = useState('My Workspace');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  function handleSaveWorkspace() {
    alert(`Workspace name saved: ${workspaceName}`);
  }

  function handleChangePassword() {
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    alert('Password change is a TODO placeholder.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  function handleDeleteWorkspace() {
    if (confirm('Are you sure you want to delete this workspace? This action cannot be undone.')) {
      alert('Delete workspace is a TODO placeholder.');
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-white">Settings</h1>

      {/* Workspace */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-white">Workspace</h2>
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <label htmlFor="wsName" className="block text-sm font-medium text-slate-300">
            Workspace Name
          </label>
          <div className="mt-2 flex gap-3">
            <input
              id="wsName"
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
            <button
              onClick={handleSaveWorkspace}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Save
            </button>
          </div>
        </div>
      </section>

      {/* Account */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-white">Account</h2>
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="mb-4">
            <p className="text-sm text-slate-400">Email</p>
            <p className="mt-1 text-sm text-white">user@example.com</p>
          </div>
          <h3 className="text-sm font-medium text-slate-300">Change Password</h3>
          <div className="mt-3 space-y-3">
            <input
              type="password"
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="block w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="block w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="block w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <button
              onClick={handleChangePassword}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Update Password
            </button>
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-white">Danger Zone</h2>
        <div className="mt-4 rounded-xl border border-red-500/50 bg-red-500/5 p-5">
          <h3 className="text-sm font-medium text-red-400">Delete Workspace</h3>
          <p className="mt-1 text-sm text-slate-400">
            Permanently delete this workspace and all associated data. This action cannot be undone.
          </p>
          <button
            onClick={handleDeleteWorkspace}
            className="mt-4 rounded-lg border border-red-500 px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10"
          >
            Delete Workspace
          </button>
        </div>
      </section>
    </div>
  );
}
