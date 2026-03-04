import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import DashboardSidebar from './DashboardSidebar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect('/login');

  return (
    <div className="flex h-screen bg-[#0f0f23]">
      <DashboardSidebar userEmail={session.user.email} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center border-b border-slate-800 bg-slate-900 px-6">
          <span className="text-sm text-slate-400">ImportKit</span>
          <span className="mx-2 text-slate-600">/</span>
          <span className="text-sm text-white">Workspace</span>
        </header>
        <main className="flex-1 overflow-y-auto bg-[#0f0f23] p-6">{children}</main>
      </div>
    </div>
  );
}
