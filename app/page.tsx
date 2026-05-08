import { SpendForm } from "@/components/SpendForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-6">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 shadow-xl">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Day 2</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Spend input + audit engine core</h1>
          <p className="mt-3 text-slate-300">
            Capture tool plans and seats, persist inputs to localStorage, and run pure pricing audit rules.
          </p>
        </section>

        <SpendForm />
      </div>
    </main>
  );
}
