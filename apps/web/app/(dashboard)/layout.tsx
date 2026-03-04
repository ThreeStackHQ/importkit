export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 border-r bg-card lg:block">
        <div className="flex h-16 items-center border-b px-6">
          <span className="text-lg font-bold">
            Import<span className="text-primary">Kit</span>
          </span>
        </div>
        <nav className="space-y-1 p-4">
          <a
            href="/dashboard"
            className="flex items-center rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground"
          >
            Dashboard
          </a>
        </nav>
      </aside>
      <main className="flex-1">
        <header className="flex h-16 items-center border-b px-6">
          <h2 className="text-lg font-semibold">Dashboard</h2>
        </header>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
