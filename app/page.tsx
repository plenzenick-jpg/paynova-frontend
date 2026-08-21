"use client";

import Link from "next/link";
import Navbar from "@/components/layout/Navbar";

const features = [
  {
    number: "01",
    title: "Smart Wallet",
    description:
      "Manage your available funds, deposits, earnings, transactions, and everyday financial activity from one secure wallet.",
    icon: "₦",
  },
  {
    number: "02",
    title: "Task Wallet",
    description:
      "Discover available tasks, follow the requirements, submit proof, and track verified rewards in one simple flow.",
    icon: "✓",
  },
  {
    number: "03",
    title: "Investments",
    description:
      "Explore available investment plans, understand their terms, and manage your active investments from one dashboard.",
    icon: "↗",
  },
] as const;

const stats = [
  {
    number: "01",
    title: "One unified wallet",
    description: "Your PayNova finances, organized",
  },
  {
    number: "02",
    title: "Multiple ways to earn",
    description: "Tasks, referrals and opportunities",
  },
  {
    number: "03",
    title: "Simple by design",
    description: "Clear tools without the clutter",
  },
];

const activity = [
  {
    type: "Task reward",
    description: "Task verification completed",
    amount: "+₦2,500",
    positive: true,
  },
  {
    type: "Deposit",
    description: "Wallet deposit approved",
    amount: "+₦25,000",
    positive: true,
  },
  {
    type: "Investment",
    description: "Investment activated",
    amount: "₦10,000",
    positive: false,
  },
];

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-white text-[var(--paynova-text)]">
      <Navbar />

      {/* =========================================================
          HERO
      ========================================================= */}
      <section className="premium-grid relative min-h-screen pt-24 sm:pt-28">
        <div className="pointer-events-none absolute left-1/2 top-16 h-[380px] w-[380px] -translate-x-1/2 rounded-full bg-emerald-400/[0.09] blur-[110px] sm:h-[600px] sm:w-[600px]" />

        <div className="pointer-events-none absolute -right-32 top-[30%] h-80 w-80 rounded-full bg-green-300/[0.08] blur-[110px]" />

        <div className="container-paynova relative flex min-h-[calc(100vh-96px)] flex-col items-center justify-center pb-16 text-center sm:pb-24">
          <div className="fade-up mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-100 bg-white/90 px-4 py-2 text-[10px] font-black text-[var(--paynova-text-secondary)] shadow-sm backdrop-blur sm:text-[11px]">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>

            Everything you need. One PayNova account.
          </div>

          <h1 className="fade-up fade-up-delay-1 max-w-5xl text-5xl font-black leading-[0.94] tracking-[-0.07em] text-[var(--paynova-text)] sm:text-6xl md:text-7xl lg:text-[88px]">
            Earn.
            <br />
            Manage.
            <br />
            <span className="text-gradient-green">Grow.</span>
          </h1>

          <p className="fade-up fade-up-delay-2 mt-7 max-w-2xl text-base font-medium leading-7 text-[var(--paynova-text-secondary)] sm:text-lg sm:leading-8">
            PayNova brings your wallet, task earnings, payments, investments,
            referrals, and financial activity together in one modern platform.
          </p>

          <div className="fade-up fade-up-delay-3 mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/register"
              className="group paynova-button-primary h-14 min-w-[190px] rounded-2xl px-7"
            >
              Create your account
              <span className="text-lg transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </Link>

            <Link
              href="#features"
              className="paynova-button-secondary h-14 min-w-[170px] rounded-2xl px-7"
            >
              Explore PayNova
            </Link>
          </div>

          <div className="fade-up fade-up-delay-3 mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[9px] font-black uppercase tracking-[0.14em] text-[var(--paynova-text-muted)] sm:text-[10px]">
            <span>Secure account</span>
            <span className="h-1 w-1 rounded-full bg-emerald-300" />
            <span>Personal wallet</span>
            <span className="h-1 w-1 rounded-full bg-emerald-300" />
            <span>Verified earnings</span>
          </div>

          {/* =====================================================
              PRODUCT PREVIEW
          ===================================================== */}
          <div className="fade-up fade-up-delay-3 relative mt-14 w-full max-w-6xl sm:mt-20">
            <div className="absolute -inset-5 rounded-[38px] bg-emerald-500/[0.08] blur-3xl sm:-inset-7" />

            <div className="relative overflow-hidden rounded-[28px] border border-emerald-100 bg-white p-2 shadow-2xl shadow-emerald-950/[0.07] sm:rounded-[32px] sm:p-3">
              <div className="rounded-[22px] bg-[#f5faf7] p-4 sm:rounded-[26px] sm:p-6 lg:p-7">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/40" />

                      <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[var(--paynova-text-muted)] sm:text-[10px]">
                        Personal wallet
                      </p>
                    </div>

                    <p className="mt-2 text-3xl font-black tracking-[-0.05em] text-[var(--paynova-text)] sm:text-4xl">
                      ₦248,500.00
                    </p>

                    <p className="mt-1 text-xs font-medium text-[var(--paynova-text-muted)]">
                      Total portfolio value
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="hidden rounded-2xl border border-[var(--paynova-border)] bg-white px-4 py-3 text-left sm:block">
                      <p className="text-[9px] font-black uppercase tracking-wider text-[var(--paynova-text-muted)]">
                        This month
                      </p>

                      <p className="mt-1 text-sm font-black text-emerald-600">
                        +₦42,800
                      </p>
                    </div>

                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-sm font-black text-white shadow-lg shadow-emerald-600/20">
                      PN
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4">
                  <PreviewCard
                    label="Available"
                    value="₦126,400"
                    detail="Ready to use"
                  />

                  <PreviewCard
                    label="Task earnings"
                    value="₦68,100"
                    detail="+12.8% this month"
                  />

                  <PreviewCard
                    label="Investments"
                    value="₦54,000"
                    detail="Active portfolio"
                  />
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-[1.45fr_0.8fr]">
                  <div className="rounded-[22px] border border-[var(--paynova-border)] bg-white p-5 text-left sm:p-6">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-black text-[var(--paynova-text)]">
                          Recent activity
                        </p>

                        <p className="mt-1 text-xs font-medium text-[var(--paynova-text-muted)]">
                          A snapshot of your latest activity
                        </p>
                      </div>

                      <span className="hidden rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[9px] font-black tracking-wider text-emerald-700 sm:block">
                        RECENT
                      </span>
                    </div>

                    <div className="mt-6 space-y-3">
                      {activity.map((item) => (
                        <ActivityRow
                          key={item.type}
                          type={item.type}
                          description={item.description}
                          amount={item.amount}
                          positive={item.positive}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="relative overflow-hidden rounded-[22px] bg-[var(--paynova-text)] p-6 text-left text-white">
                    <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-500/20 blur-3xl" />

                    <div className="relative flex h-full flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <p className="text-[9px] font-black uppercase tracking-[0.16em] text-white/40">
                            Next opportunity
                          </p>

                          <span className="rounded-lg bg-emerald-500/10 px-2 py-1 text-[9px] font-bold text-emerald-300">
                            TASK
                          </span>
                        </div>

                        <p className="mt-7 text-xl font-black">
                          Complete a task
                        </p>

                        <p className="mt-2 text-sm leading-6 text-white/45">
                          Explore available tasks and earn when your submission
                          is successfully verified.
                        </p>
                      </div>

                      <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-wider text-white/35">
                            Example reward
                          </p>

                          <p className="mt-1 text-lg font-black">+₦2,500</p>
                        </div>

                        <span className="rounded-xl bg-white/10 px-3 py-2 text-[10px] font-black">
                          Explore →
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          STATS
      ========================================================= */}
      <section className="border-y border-[var(--paynova-border)] bg-white">
        <div className="container-paynova grid py-5 sm:grid-cols-3 sm:py-7">
          {stats.map((stat, index) => (
            <div
              key={stat.number}
              className={`flex items-center gap-4 px-5 py-4 ${
                index !== 0
                  ? "border-t border-[var(--paynova-border)] sm:border-l sm:border-t-0"
                  : ""
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[10px] font-black text-emerald-700">
                {stat.number}
              </span>

              <div>
                <p className="text-sm font-black text-[var(--paynova-text)]">
                  {stat.title}
                </p>

                <p className="mt-0.5 text-[10px] font-medium text-[var(--paynova-text-muted)]">
                  {stat.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================
          FEATURES
      ========================================================= */}
      <section id="features" className="bg-white py-24 sm:py-28">
        <div className="container-paynova">
          <div className="max-w-2xl">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-600">
              The PayNova experience
            </p>

            <h2 className="mt-4 text-4xl font-black leading-[1.03] tracking-[-0.055em] text-[var(--paynova-text)] sm:text-5xl">
              Your financial world,
              <br />
              connected.
            </h2>

            <p className="mt-5 max-w-xl text-base font-medium leading-7 text-[var(--paynova-text-secondary)]">
              PayNova gives you one place to manage your wallet, discover
              earning opportunities, explore investments, and keep track of
              your financial activity.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <FeatureCard
                key={feature.number}
                number={feature.number}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
              />
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          HOW IT WORKS
      ========================================================= */}
      <section
        id="how-it-works"
        className="bg-[var(--paynova-surface-soft)] py-24 sm:py-28"
      >
        <div className="container-paynova">
          <div className="grid gap-14 lg:grid-cols-[0.75fr_1.25fr] lg:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-600">
                Simple by design
              </p>

              <h2 className="mt-4 text-4xl font-black leading-[1.03] tracking-[-0.055em] text-[var(--paynova-text)] sm:text-5xl">
                One account.
                <br />
                More possibilities.
              </h2>

              <p className="mt-5 max-w-lg text-base font-medium leading-7 text-[var(--paynova-text-secondary)]">
                Start with your PayNova account and gradually use the tools
                you need to manage, earn and grow.
              </p>

              <Link
                href="/register"
                className="paynova-button-primary mt-8 h-12 rounded-2xl px-6"
              >
                Get started
                <span>→</span>
              </Link>
            </div>

            <div className="space-y-4">
              <Process
                number="01"
                title="Create your PayNova account"
                description="Set up your account and access your personal PayNova dashboard."
              />

              <Process
                number="02"
                title="Fund and manage your wallet"
                description="Deposit funds, view transactions and keep track of your available balance."
              />

              <Process
                number="03"
                title="Earn and explore"
                description="Discover available tasks, referral opportunities and investment plans."
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          TASK WALLET
      ========================================================= */}
      <section
        id="tasks"
        className="relative overflow-hidden bg-[var(--paynova-text)] py-24 text-white sm:py-28"
      >
        <div className="pointer-events-none absolute -left-40 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-emerald-500/15 blur-[120px]" />

        <div className="pointer-events-none absolute -right-40 top-0 h-80 w-80 rounded-full bg-green-400/[0.08] blur-[120px]" />

        <div className="container-paynova relative">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-white/50">
                  Task Wallet
                </span>
              </div>

              <h2 className="mt-5 max-w-xl text-4xl font-black leading-[1.05] tracking-[-0.055em] sm:text-5xl">
                Turn your time into verified earnings.
              </h2>

              <p className="mt-5 max-w-lg text-base font-medium leading-7 text-white/50">
                Find available tasks, follow the instructions, submit your
                proof and track your rewards from your PayNova dashboard.
              </p>

              <Link
                href="/register"
                className="mt-8 inline-flex h-12 items-center rounded-2xl bg-white px-6 text-sm font-black text-[var(--paynova-text)] transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-50"
              >
                Explore Task Wallet
                <span className="ml-3">→</span>
              </Link>
            </div>

            <div className="rounded-[30px] border border-white/10 bg-white/[0.04] p-3 shadow-2xl">
              <div className="rounded-[24px] bg-white p-5 text-[var(--paynova-text)] sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />

                      <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[var(--paynova-text-muted)]">
                        Available task
                      </p>
                    </div>

                    <h3 className="mt-3 text-xl font-black tracking-tight">
                      Social engagement
                    </h3>
                  </div>

                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-700">
                    ₦2,500
                  </span>
                </div>

                <p className="mt-4 text-sm font-medium leading-6 text-[var(--paynova-text-secondary)]">
                  Complete the required steps and submit your proof for review.
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <TaskMeta label="Estimated time" value="10–15 min" />
                  <TaskMeta label="Verification" value="Proof required" />
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--paynova-border)] pt-5">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-wider text-[var(--paynova-text-muted)]">
                      Potential reward
                    </p>

                    <p className="mt-1 text-lg font-black">₦2,500</p>
                  </div>

                  <span className="rounded-xl bg-[var(--paynova-text)] px-4 py-2.5 text-xs font-black text-white">
                    View task
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          INVESTMENTS
      ========================================================= */}
      <section id="investments" className="bg-white py-24 sm:py-28">
        <div className="container-paynova">
          <div className="overflow-hidden rounded-[32px] border border-[var(--paynova-border)] bg-[var(--paynova-surface-soft)]">
            <div className="p-7 sm:p-10 lg:p-12">
              <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-600">
                    Investments
                  </p>

                  <h2 className="mt-4 text-4xl font-black leading-[1.05] tracking-[-0.055em] text-[var(--paynova-text)] sm:text-5xl">
                    Explore plans built around your goals.
                  </h2>

                  <p className="mt-5 max-w-lg text-base font-medium leading-7 text-[var(--paynova-text-secondary)]">
                    Review available investment plans, understand their terms,
                    and manage your active investments from one dashboard.
                  </p>

                  <div className="mt-7 flex items-start gap-3 rounded-2xl border border-[var(--paynova-border)] bg-white p-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-black text-emerald-700">
                      i
                    </div>

                    <p className="text-[11px] font-medium leading-5 text-[var(--paynova-text-muted)]">
                      Investment availability, returns, minimum amounts and
                      terms are determined by the plans offered on PayNova.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <InvestmentCard
                    name="Starter"
                    amount="₦10,000"
                    cycle="30 days"
                  />

                  <InvestmentCard
                    name="Growth"
                    amount="₦50,000"
                    cycle="60 days"
                    featured
                  />

                  <InvestmentCard
                    name="Premium"
                    amount="₦100,000"
                    cycle="90 days"
                  />

                  <div className="flex min-h-[150px] items-center justify-center rounded-2xl border border-dashed border-[var(--paynova-border-strong)] bg-white p-5 text-center">
                    <div>
                      <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-sm font-black text-emerald-600">
                        +
                      </div>

                      <p className="mt-3 text-sm font-bold text-[var(--paynova-text-muted)]">
                        More plans available
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          CTA
      ========================================================= */}
      <section className="bg-white pb-24 sm:pb-28">
        <div className="container-paynova">
          <div className="relative overflow-hidden rounded-[34px] bg-gradient-to-br from-emerald-500 via-emerald-600 to-green-700 px-7 py-16 text-center text-white shadow-2xl shadow-emerald-600/20 sm:px-12 sm:py-20">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-black/10 blur-3xl" />

            <div className="relative mx-auto max-w-2xl">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-sm font-black shadow-lg shadow-black/5">
                PN
              </div>

              <p className="mt-6 text-xs font-black uppercase tracking-[0.2em] text-white/65">
                Start with PayNova
              </p>

              <h2 className="mt-4 text-4xl font-black leading-[1.05] tracking-[-0.055em] sm:text-5xl">
                Your next move starts here.
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-sm font-medium leading-6 text-white/75 sm:text-base">
                Create your account and bring your wallet, earning activity,
                payments and financial journey together.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex h-14 items-center justify-center rounded-2xl bg-white px-7 text-sm font-black text-emerald-700 shadow-lg shadow-emerald-900/10 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-50"
                >
                  Create your account
                  <span className="ml-3">→</span>
                </Link>

                <Link
                  href="/login"
                  className="inline-flex h-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-7 text-sm font-bold text-white transition duration-200 hover:bg-white/15"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          FOOTER
      ========================================================= */}
      <footer className="border-t border-[var(--paynova-border)] bg-white">
        <div className="container-paynova flex flex-col gap-7 py-9 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/"
              className="text-lg font-black tracking-[-0.04em] text-[var(--paynova-text)]"
            >
              PayNova<span className="text-emerald-600">.</span>
            </Link>

            <p className="mt-1 text-xs font-medium text-[var(--paynova-text-muted)]">
              Finance, earnings and opportunities — together.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-[var(--paynova-text-muted)]">
            <Link
              href="/login"
              className="transition hover:text-emerald-600"
            >
              Sign in
            </Link>

            <Link
              href="/register"
              className="transition hover:text-emerald-600"
            >
              Create account
            </Link>

            <Link
              href="#features"
              className="transition hover:text-emerald-600"
            >
              Features
            </Link>

            <Link
              href="#tasks"
              className="transition hover:text-emerald-600"
            >
              Task Wallet
            </Link>

            <Link
              href="#investments"
              className="transition hover:text-emerald-600"
            >
              Investments
            </Link>
          </div>

          <p className="text-xs text-[var(--paynova-text-muted)]">
            © {new Date().getFullYear()} PayNova. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

/* ===============================================================
   PREVIEW CARD
=============================================================== */

function PreviewCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="group rounded-2xl border border-[var(--paynova-border)] bg-white p-4 text-left transition duration-300 hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-[0_12px_30px_rgba(16,35,26,0.06)]">
      <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[var(--paynova-text-muted)]">
        {label}
      </p>

      <p className="mt-2 text-xl font-black tracking-[-0.03em] text-[var(--paynova-text)]">
        {value}
      </p>

      <p className="mt-1 text-[10px] font-medium text-[var(--paynova-text-muted)]">
        {detail}
      </p>
    </div>
  );
}

/* ===============================================================
   ACTIVITY ROW
=============================================================== */

function ActivityRow({
  type,
  description,
  amount,
  positive,
}: {
  type: string;
  description: string;
  amount: string;
  positive: boolean;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[var(--paynova-border)] bg-[var(--paynova-surface-soft)] p-3 transition hover:border-emerald-100">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
          positive
            ? "bg-emerald-50 text-emerald-600"
            : "bg-green-50 text-green-700"
        }`}
      >
        {positive ? "+" : "↗"}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-black text-[var(--paynova-text)]">
          {type}
        </p>

        <p className="mt-0.5 truncate text-[10px] font-medium text-[var(--paynova-text-muted)]">
          {description}
        </p>
      </div>

      <span
        className={`shrink-0 text-xs font-black ${
          positive ? "text-emerald-600" : "text-[var(--paynova-text)]"
        }`}
      >
        {amount}
      </span>
    </div>
  );
}

/* ===============================================================
   FEATURE CARD
=============================================================== */

function FeatureCard({
  number,
  title,
  description,
  icon,
}: {
  number: string;
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-[28px] border border-[var(--paynova-border)] bg-[var(--paynova-surface-soft)] p-7 transition duration-300 hover:-translate-y-1 hover:border-emerald-100 hover:bg-white hover:shadow-[0_20px_60px_rgba(16,35,26,0.08)]">
      <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-emerald-500/[0.06] blur-2xl transition duration-300 group-hover:bg-emerald-500/10" />

      <div className="relative flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-sm font-black text-emerald-700">
          {icon}
        </div>

        <span className="text-[10px] font-black tracking-[0.15em] text-[var(--paynova-text-muted)]">
          {number}
        </span>
      </div>

      <h3 className="mt-8 text-xl font-black tracking-tight text-[var(--paynova-text)]">
        {title}
      </h3>

      <p className="mt-3 text-sm font-medium leading-6 text-[var(--paynova-text-secondary)]">
        {description}
      </p>

      <div className="mt-7 h-1 w-10 overflow-hidden rounded-full bg-emerald-100 transition-all duration-300 group-hover:w-16">
        <div className="h-full w-full rounded-full bg-emerald-500" />
      </div>
    </div>
  );
}

/* ===============================================================
   PROCESS
=============================================================== */

function Process({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="group flex gap-5 rounded-3xl border border-[var(--paynova-border)] bg-white p-6 transition duration-300 hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-[0_15px_45px_rgba(16,35,26,0.06)]">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-black text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
        {number}
      </div>

      <div>
        <h3 className="font-black tracking-tight text-[var(--paynova-text)]">
          {title}
        </h3>

        <p className="mt-2 text-sm font-medium leading-6 text-[var(--paynova-text-secondary)]">
          {description}
        </p>
      </div>
    </div>
  );
}

/* ===============================================================
   TASK META
=============================================================== */

function TaskMeta({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-[var(--paynova-surface-soft)] p-3">
      <p className="text-[9px] font-black uppercase tracking-wider text-[var(--paynova-text-muted)]">
        {label}
      </p>

      <p className="mt-1 text-xs font-black text-[var(--paynova-text)]">
        {value}
      </p>
    </div>
  );
}

/* ===============================================================
   INVESTMENT CARD
=============================================================== */

function InvestmentCard({
  name,
  amount,
  cycle,
  featured = false,
}: {
  name: string;
  amount: string;
  cycle: string;
  featured?: boolean;
}) {
  return (
    <div
      className={`group min-h-[150px] rounded-2xl border p-5 transition duration-300 hover:-translate-y-0.5 ${
        featured
          ? "border-emerald-200 bg-white shadow-lg shadow-emerald-900/[0.05]"
          : "border-[var(--paynova-border)] bg-white hover:border-emerald-100 hover:shadow-md"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-black text-[var(--paynova-text)]">
          {name}
        </p>

        {featured && (
          <span className="rounded-full bg-emerald-50 px-2 py-1 text-[8px] font-black uppercase tracking-wider text-emerald-700">
            Popular
          </span>
        )}
      </div>

      <p className="mt-5 text-2xl font-black tracking-[-0.04em] text-[var(--paynova-text)]">
        {amount}
      </p>

      <p className="mt-1 text-xs font-medium text-[var(--paynova-text-muted)]">
        {cycle} cycle
      </p>

      <div className="mt-5 h-1 overflow-hidden rounded-full bg-emerald-50">
        <div
          className={`h-full rounded-full bg-emerald-500 transition-all duration-500 ${
            featured ? "w-3/4" : "w-1/2"
          }`}
        />
      </div>
    </div>
  );
}