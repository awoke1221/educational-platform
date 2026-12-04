import Link from "next/link";

export default function PaymentSuccessPage() {
  return (
    <main className="relative flex min-h-[calc(100vh-64px)] items-center justify-center overflow-hidden bg-gradient-to-br from-cyan-50 via-white to-violet-50 px-4 py-10 text-center sm:px-6 sm:py-16">
      <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 text-slate-800 shadow-xl shadow-violet-950/5 sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 via-violet-600 to-pink-500 text-2xl font-bold text-white shadow-lg shadow-violet-500/20 sm:h-20 sm:w-20 sm:text-3xl">
          ✓
        </div>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.28em] text-violet-700">
          Payment complete • ክፍያ ተጠናቋል
        </p>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
          You are enrolled • ተመዝግበዋል
        </h1>
        <p className="mt-4 text-slate-600">
          Your course is ready. • ኮርሱ ዝግጁ ነው።
        </p>
        <Link
          href="/dashboard"
          className="mt-8 inline-block rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-6 py-3 font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5"
        >
          Start learning • መማር ይጀምሩ
        </Link>
      </div>
    </main>
  );
}
