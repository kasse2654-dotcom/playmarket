export function AuthShell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="wrap grid min-h-[70vh] place-items-center py-12">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <h1 className="h-display text-3xl">{title}</h1>
        <p className="mb-6 mt-2 text-mute">{sub}</p>
        {children}
      </div>
    </div>
  );
}
