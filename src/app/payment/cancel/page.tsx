import Link from "next/link";

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  return (
    <main className="relative flex min-h-[calc(100vh-64px)] items-center justify-center overflow-hidden bg-gradient-to-br from-cyan-50 via-white to-violet-50 px-4 py-10 text-center sm:px-6 sm:py-16">
      <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 text-slate-800 shadow-xl shadow-violet-950/5 sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-2xl font-bold text-rose-600 sm:h-20 sm:w-20 sm:text-3xl">
          !
        </div>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.28em] text-rose-700">
          Checkout cancelled • ክፍያ ተሰርዟል
        </p>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
          Payment paused • ክፍያው አልተጠናቀቀም
        </h1>
        <p className="mt-4 text-slate-600">No charge was made. • ክፍያ አልተፈጸመም።</p>
        {reason && (
          <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            {reason}
          </p>
        )}
        <Link
          href="/courses"
          className="mt-8 inline-block rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-6 py-3 font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5"
        >
          Back to courses • ወደ ኮርሶች
        </Link>
      </div>
    </main>
  );
}
