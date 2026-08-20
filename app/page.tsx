import Navbar from "@/components/layout/Navbar";

const features = [
  {
    number: "01",
    title: "Smart Wallet",
    description:
      "Keep your funds, earnings and financial activity organized in one secure wallet.",
  },
  {
    number: "02",
    title: "Task Wallet",
    description:
      "Complete verified tasks, submit proof and turn your activity into real earnings.",
  },
  {
    number: "03",
    title: "Invest",
    description:
      "Explore investment plans designed to help you put your available funds to work.",
  },
];

const stats = [
  ["01", "One unified wallet"],
  ["02", "Multiple earning channels"],
  ["03", "Built for everyday users"],
];

export default function HomePage() {
  return (
    <main className="overflow-hidden">
      <Navbar />

      {/* HERO */}
      <section className="premium-grid relative min-h-screen pt-32">
        <div className="pointer-events-none absolute left-1/2 top-24 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-[#635BFF]/10 blur-[120px]" />

        <div className="container-paynova relative flex min-h-[calc(100vh-128px)] flex-col items-center justify-center pb-20 text-center">
          <div className="fade-up mb-7 inline-flex items-center gap-2 rounded-full border border-[#635BFF]/15 bg-white/80 px-4 py-2 text-xs font-semibold text-gray-600 shadow-sm backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-[#635BFF]" />
            A smarter way to manage your money
          </div>

          <h1 className="fade-up fade-up-delay-1 max-w-5xl text-5xl font-black tracking-[-0.055em] text-gray-950 sm:text-6xl md:text-7xl lg:text-[84px] lg:leading-[0.98]">
            Your money.
            <br />
            Your tasks.
            <br />
            <span className="text-gradient">Your future.</span>
          </h1>

          <p className="fade-up fade-up-delay-2 mt-7 max-w-2xl text-base leading-7 text-gray-500 sm:text-lg">
            PayNova brings payments, task earnings, investments and financial
            tools together in one modern platform built around you.
          </p>

          <div className="fade-up fade-up-delay-3 mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <a
              href="/register"
              className="rounded-2xl bg-gray-950 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-gray-950/10 transition hover:-translate-y-0.5 hover:bg-gray-800"
            >
              Create your account
            </a>

            <a
              href="#how-it-works"
              className="rounded-2xl border border-gray-200 bg-white px-7 py-4 text-sm font-bold text-gray-800 transition hover:-translate-y-0.5 hover:border-gray-300 hover:bg-gray-50"
            >
              Explore PayNova
            </a>
          </div>

          {/* PRODUCT PREVIEW */}
          <div className="fade-up fade-up-delay-3 relative mt-16 w-full max-w-5xl">
            <div className="absolute -inset-5 rounded-[34px] bg-[#635BFF]/10 blur-3xl" />

            <div className="glow-purple relative overflow-hidden rounded-[28px] border border-white bg-white p-3 text-left">
              <div className="rounded-[22px] bg-[#f7f8fc] p-5 sm:p-7">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-gray-400">
                      TOTAL BALANCE
                    </p>
                    <p className="mt-2 text-3xl font-black tracking-tight text-gray-950 sm:text-4xl">
                      ₦248,500.00
                    </p>
                  </div>

                  <div className="hidden rounded-2xl bg-[#635BFF] px-4 py-3 text-white sm:block">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
                      This month
                    </p>
                    <p className="mt-1 text-sm font-bold">+₦42,800</p>
                  </div>
                </div>

                <div className="mt-7 grid gap-4 sm:grid-cols-3">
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
                    detail="Growing balance"
                  />
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-[1.5fr_1fr]">
                  <div className="rounded-2xl border border-gray-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-gray-900">
                          Activity
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          Your recent financial activity
                        </p>
                      </div>

                      <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] font-bold text-gray-500">
                        LAST 30 DAYS
                      </span>
                    </div>

                    <div className="mt-6 flex h-32 items-end gap-2">
                      {[35, 48, 42, 66, 54, 78, 64, 91, 72, 82, 76, 96].map(
                        (height, index) => (
                          <div
                            key={index}
                            className="flex-1 rounded-t-md bg-[#635BFF]/10"
                            style={{ height: `${height}%` }}
                          >
                            <div
                              className="h-full rounded-t-md bg-[#635BFF]"
                              style={{
                                height: `${Math.max(35, height - 18)}%`,
                              }}
                            />
                          </div>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-gray-950 p-5 text-white">
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <p className="text-xs font-semibold text-white/40">
                          NEXT OPPORTUNITY
                        </p>
                        <p className="mt-3 text-xl font-bold">
                          Complete a task
                        </p>
                        <p className="mt-2 text-sm leading-6 text-white/50">
                          Discover tasks matched to your available access.
                        </p>
                      </div>

                      <div className="mt-8 flex items-center justify-between">
                        <span className="text-lg font-black">+₦2,500</span>
                        <span className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold">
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

      {/* STATS */}
      <section className="border-y border-gray-100 bg-white">
        <div className="container-paynova grid py-8 sm:grid-cols-3">
          {stats.map(([number, text], index) => (
            <div
              key={number}
              className={`flex items-center gap-4 px-5 py-4 ${
                index !== 0 ? "border-t border-gray-100 sm:border-l sm:border-t-0" : ""
              }`}
            >
              <span className="text-xs font-black text-[#635BFF]">
                {number}
              </span>
              <span className="text-sm font-semibold text-gray-600">
                {text}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-white py-28">
        <div className="container-paynova">
          <div className="max-w-2xl">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#635BFF]">
              Everything in one place
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-[-0.04em] text-gray-950 sm:text-5xl">
              Financial tools that actually work together.
            </h2>

            <p className="mt-5 text-base leading-7 text-gray-500">
              PayNova is designed around the way your money actually moves —
              from earning and saving to investing and withdrawing.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="group rounded-[26px] border border-gray-100 bg-[#fafbfc] p-7 transition duration-300 hover:-translate-y-1 hover:bg-white card-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#635BFF]/10 text-sm font-black text-[#635BFF]">
                    {feature.number}
                  </div>

                  <span className="text-gray-300 transition group-hover:text-[#635BFF]">
                    ↗
                  </span>
                </div>

                <h3 className="mt-8 text-xl font-black text-gray-950">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-[#f7f8fc] py-28">
        <div className="container-paynova">
          <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#635BFF]">
                Simple by design
              </p>

              <h2 className="mt-4 text-4xl font-black tracking-[-0.04em] text-gray-950 sm:text-5xl">
                One account.
                <br />
                Multiple possibilities.
              </h2>

              <p className="mt-5 max-w-lg text-base leading-7 text-gray-500">
                Whether you want to earn through tasks, manage your funds or
                explore investments, PayNova keeps everything connected.
              </p>

              <a
                href="/register"
                className="mt-8 inline-flex rounded-2xl bg-gray-950 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-gray-800"
              >
                Get started
              </a>
            </div>

            <div className="space-y-4">
              <Process
                number="01"
                title="Create your PayNova account"
                description="Set up your account and get access to your personal financial dashboard."
              />

              <Process
                number="02"
                title="Fund and manage your wallet"
                description="Deposit funds, track transactions and manage your available balance."
              />

              <Process
                number="03"
                title="Earn, invest and grow"
                description="Access tasks and investment opportunities that fit your PayNova journey."
              />
            </div>
          </div>
        </div>
      </section>

      {/* TASKS */}
      <section id="tasks" className="bg-gray-950 py-28 text-white">
        <div className="container-paynova">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#9b94ff]">
                Task Wallet
              </p>

              <h2 className="mt-4 text-4xl font-black tracking-[-0.04em] sm:text-5xl">
                Turn your time into something valuable.
              </h2>

              <p className="mt-5 max-w-lg text-base leading-7 text-white/50">
                Discover tasks, follow the instructions, submit your proof and
                earn when your work is verified.
              </p>

              <a
                href="/register"
                className="mt-8 inline-flex rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-gray-950 transition hover:bg-gray-100"
              >
                Explore Task Wallet
              </a>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5">
              <div className="rounded-[22px] bg-white p-5 text-gray-950">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-gray-400">
                      AVAILABLE TASK
                    </p>
                    <h3 className="mt-2 text-lg font-black">
                      Social engagement
                    </h3>
                  </div>

                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-600">
                    ₦2,500
                  </span>
                </div>

                <p className="mt-4 text-sm leading-6 text-gray-500">
                  Complete the required steps and submit your proof for review.
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                  <span className="text-xs font-semibold text-gray-400">
                    Estimated time
                  </span>
                  <span className="text-sm font-bold">10–15 min</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INVESTMENTS */}
      <section id="investments" className="bg-white py-28">
        <div className="container-paynova">
          <div className="rounded-[32px] border border-gray-100 bg-[#f7f8fc] p-7 sm:p-10">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-[#635BFF]">
                  Investments
                </p>

                <h2 className="mt-4 text-4xl font-black tracking-[-0.04em] text-gray-950">
                  Put your available funds to work.
                </h2>

                <p className="mt-5 text-base leading-7 text-gray-500">
                  Explore structured plans, understand the terms and keep track
                  of your investment progress from one dashboard.
                </p>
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

                <div className="flex items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white p-5 text-center">
                  <span className="text-sm font-semibold text-gray-400">
                    More plans available
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white pb-28">
        <div className="container-paynova">
          <div className="relative overflow-hidden rounded-[32px] bg-[#635BFF] px-7 py-16 text-center text-white sm:px-12">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-black/10 blur-3xl" />

            <div className="relative mx-auto max-w-2xl">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-white/60">
                Start with PayNova
              </p>

              <h2 className="mt-4 text-4xl font-black tracking-[-0.04em] sm:text-5xl">
                Your next financial move starts here.
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-white/70 sm:text-base">
                Create your account and bring your earning, payment and
                investment journey together.
              </p>

              <a
                href="/register"
                className="mt-8 inline-flex rounded-2xl bg-white px-7 py-4 text-sm font-black text-[#635BFF] transition hover:bg-gray-100"
              >
                Create your PayNova account
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-100 bg-white">
        <div className="container-paynova flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-black text-gray-950">PayNova</p>
            <p className="mt-1 text-xs text-gray-400">
              Finance, earnings and opportunities — together.
            </p>
          </div>

          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} PayNova. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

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
    <div className="rounded-2xl border border-gray-200 bg-white p-4">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
        {label}
      </p>

      <p className="mt-2 text-xl font-black tracking-tight text-gray-950">
        {value}
      </p>

      <p className="mt-1 text-[11px] font-medium text-gray-400">{detail}</p>
    </div>
  );
}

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
    <div className="group flex gap-5 rounded-3xl border border-gray-100 bg-white p-6 transition hover:-translate-y-0.5 card-shadow">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#635BFF]/10 text-xs font-black text-[#635BFF]">
        {number}
      </div>

      <div>
        <h3 className="font-black text-gray-950">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-gray-500">{description}</p>
      </div>
    </div>
  );
}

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
      className={`rounded-2xl border p-5 ${
        featured
          ? "border-[#635BFF]/20 bg-white shadow-lg shadow-[#635BFF]/5"
          : "border-gray-100 bg-white"
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-black">{name}</p>

        {featured && (
          <span className="rounded-full bg-[#635BFF]/10 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-[#635BFF]">
            Popular
          </span>
        )}
      </div>

      <p className="mt-5 text-2xl font-black">{amount}</p>

      <p className="mt-1 text-xs font-medium text-gray-400">{cycle} cycle</p>
    </div>
  );
}