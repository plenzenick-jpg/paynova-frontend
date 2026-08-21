"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  getMyReferrals,
  getReferralCode,
  getReferralSummary,
  type Referral,
  type ReferralCodeResponse,
  type ReferralSummary,
} from "@/lib/api";

function formatNaira(
  value: string | number | null | undefined,
): string {
  const amount =
    typeof value === "number" ? value : Number(value ?? 0);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getStatusStyle(status: string): string {
  const normalized = status.toUpperCase();

  if (normalized === "REWARDED") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100";
  }

  if (normalized === "QUALIFIED") {
    return "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100";
  }

  if (
    normalized === "REJECTED" ||
    normalized === "CANCELLED"
  ) {
    return "bg-red-50 text-red-700 ring-1 ring-inset ring-red-100";
  }

  return "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-100";
}

function formatStatus(status: string): string {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function ReferralSkeleton() {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="animate-pulse">
        <div className="h-3 w-28 rounded-full bg-slate-200" />
        <div className="mt-4 h-8 w-20 rounded-lg bg-slate-100" />
        <div className="mt-3 h-3 w-36 rounded-full bg-slate-100" />
      </div>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="animate-pulse overflow-hidden rounded-[30px] bg-slate-950 p-7 sm:p-10">
        <div className="h-3 w-40 rounded-full bg-white/10" />
        <div className="mt-7 h-10 w-3/4 max-w-xl rounded-xl bg-white/10" />
        <div className="mt-4 h-4 w-full max-w-xl rounded-full bg-white/10" />
        <div className="mt-2 h-4 w-2/3 max-w-lg rounded-full bg-white/10" />
        <div className="mt-8 h-14 max-w-2xl rounded-2xl bg-white/10" />
        <div className="mt-4 h-12 w-48 rounded-xl bg-white/10" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ReferralSkeleton />
        <ReferralSkeleton />
        <ReferralSkeleton />
        <ReferralSkeleton />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
  valueClassName = "text-slate-950",
}: {
  label: string;
  value: string | number;
  description: string;
  valueClassName?: string;
}) {
  return (
    <div className="group rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_12px_35px_rgba(16,24,40,0.03)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_45px_rgba(16,24,40,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[9px] font-black uppercase tracking-[0.14em] text-slate-400">
          {label}
        </p>

        <span className="h-2 w-2 rounded-full bg-violet-500/20 transition group-hover:bg-violet-500" />
      </div>

      <p
        className={`mt-3 text-3xl font-black tracking-[-0.045em] ${valueClassName}`}
      >
        {value}
      </p>

      <p className="mt-1 text-[10px] font-medium leading-5 text-slate-400">
        {description}
      </p>
    </div>
  );
}

function StepCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-2xl bg-slate-50 p-5 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-100">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-[10px] font-black text-white">
        {number}
      </span>

      <h3 className="mt-5 text-sm font-black text-slate-950">
        {title}
      </h3>

      <p className="mt-2 text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}

function EmptyReferrals({
  codeAvailable,
  copied,
  onCopy,
}: {
  codeAvailable: boolean;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-xl font-black text-violet-600">
        ↗
      </div>

      <h3 className="mt-5 text-lg font-black text-slate-950">
        No referrals yet
      </h3>

      <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-slate-400">
        Share your PayNova referral link with friends
        and people in your network to start building
        your referral rewards.
      </p>

      <button
        type="button"
        onClick={onCopy}
        disabled={!codeAvailable}
        className="mt-5 rounded-xl bg-slate-950 px-5 py-3 text-[10px] font-black text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {copied ? "Link copied ✓" : "Copy referral link"}
      </button>
    </div>
  );
}

export default function ReferralsPage() {
  const [codeData, setCodeData] =
    useState<ReferralCodeResponse | null>(null);

  const [summary, setSummary] =
    useState<ReferralSummary | null>(null);

  const [referrals, setReferrals] =
    useState<Referral[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const loadReferralData = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const [
          referralCode,
          referralSummary,
          referralList,
        ] = await Promise.all([
          getReferralCode(),
          getReferralSummary(),
          getMyReferrals(),
        ]);

        setCodeData(referralCode);
        setSummary(referralSummary);
        setReferrals(
          Array.isArray(referralList)
            ? referralList
            : [],
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your referral information.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadReferralData();
  }, [loadReferralData]);

  const referralMessage = useMemo(() => {
    if (!codeData?.referral_link) {
      return "";
    }

    return `Join me on PayNova and start earning. Use my referral link: ${codeData.referral_link}`;
  }, [codeData]);

  async function copyText(text: string) {
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      window.isSecureContext
    ) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textArea = document.createElement("textarea");

    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";
    textArea.style.opacity = "0";

    document.body.appendChild(textArea);

    textArea.focus();
    textArea.select();

    const successful =
      document.execCommand("copy");

    document.body.removeChild(textArea);

    if (!successful) {
      throw new Error("Copy operation failed.");
    }
  }

  async function copyReferralLink() {
    if (!codeData?.referral_link) {
      setError(
        "Your referral link is not available yet.",
      );
      return;
    }

    try {
      setError("");

      await copyText(codeData.referral_link);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2200);
    } catch {
      setError(
        "Unable to copy the referral link. Please copy it manually.",
      );
    }
  }

  async function shareReferral() {
    if (!codeData?.referral_link) {
      setError(
        "Your referral link is not available yet.",
      );
      return;
    }

    try {
      setSharing(true);
      setError("");

      if (
        typeof navigator !== "undefined" &&
        "share" in navigator
      ) {
        await navigator.share({
          title: "Join PayNova",
          text: referralMessage,
          url: codeData.referral_link,
        });

        return;
      }

      await copyReferralLink();
    } catch (err) {
      if (
        err instanceof DOMException &&
        err.name === "AbortError"
      ) {
        return;
      }

      setError(
        "Unable to share your referral link.",
      );
    } finally {
      setSharing(false);
    }
  }

  const hasReferralLink =
    Boolean(codeData?.referral_link);

  return (
    <main className="min-h-screen w-full bg-slate-50 px-4 py-6 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">

        {/* HEADER */}

        <header className="mb-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-600">
                PayNova Referrals
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-[-0.045em] text-slate-950 sm:text-4xl">
                Invite friends. Earn rewards.
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Share PayNova with your friends and earn
                ₦500 when a referred user qualifies through
                an eligible Task Access purchase.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                void loadReferralData(true)
              }
              disabled={loading || refreshing}
              className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-black text-slate-700 shadow-sm transition hover:border-violet-200 hover:text-violet-600 disabled:cursor-wait disabled:opacity-60"
            >
              <span
                className={
                  refreshing ? "animate-spin" : ""
                }
              >
                ↻
              </span>

              {refreshing
                ? "Refreshing..."
                : "Refresh"}
            </button>
          </div>
        </header>

        {/* ERROR */}

        {error && (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-4 text-sm font-semibold text-red-600 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>

            <button
              type="button"
              onClick={() =>
                void loadReferralData(true)
              }
              disabled={refreshing}
              className="w-fit rounded-lg bg-white px-4 py-2 text-[10px] font-black text-red-600 shadow-sm transition hover:bg-red-100 disabled:opacity-50"
            >
              Retry
            </button>
          </div>
        )}

        {/* INITIAL LOADING */}

        {loading && !codeData && !summary ? (
          <PageSkeleton />
        ) : (
          <>
            {/* HERO */}

            <section className="overflow-hidden rounded-[30px] bg-slate-950 text-white shadow-[0_25px_70px_rgba(8,11,22,0.16)]">
              <div className="grid lg:grid-cols-[1.25fr_0.75fr]">

                {/* HERO CONTENT */}

                <div className="relative overflow-hidden p-7 sm:p-9 lg:p-12">
                  <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

                  <div className="relative">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-sm font-black shadow-[0_8px_25px_rgba(99,91,255,0.3)]">
                        ↗
                      </span>

                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/45">
                        Your referral program
                      </p>
                    </div>

                    <h2 className="mt-7 max-w-xl text-3xl font-black tracking-[-0.05em] sm:text-4xl">
                      Turn your network into extra earnings.
                    </h2>

                    <p className="mt-4 max-w-xl text-sm leading-7 text-white/55">
                      Share your unique referral link. When
                      someone joins PayNova through your link
                      and completes the qualifying Task Access
                      purchase, you receive a ₦500 reward.
                    </p>

                    {/* REFERRAL LINK */}

                    <div className="mt-8">
                      <p className="mb-2 text-[9px] font-black uppercase tracking-[0.16em] text-white/40">
                        Your referral link
                      </p>

                      <div className="flex flex-col gap-2 rounded-2xl bg-white/10 p-2 sm:flex-row">
                        <div className="flex min-h-12 min-w-0 flex-1 items-center overflow-hidden rounded-xl bg-white/5 px-4">
                          {loading ? (
                            <div className="h-3 w-full animate-pulse rounded-full bg-white/10" />
                          ) : (
                            <span className="truncate text-xs font-bold text-white/75">
                              {codeData?.referral_link ||
                                "Referral link unavailable"}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={!hasReferralLink}
                          onClick={() =>
                            void copyReferralLink()
                          }
                          className="h-12 shrink-0 rounded-xl bg-white px-5 text-xs font-black text-slate-950 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {copied
                            ? "Copied ✓"
                            : "Copy link"}
                        </button>
                      </div>
                    </div>

                    {/* SHARE */}

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        disabled={
                          !hasReferralLink ||
                          sharing
                        }
                        onClick={() =>
                          void shareReferral()
                        }
                        className="flex h-12 items-center justify-center rounded-xl bg-violet-600 px-7 text-xs font-black text-white shadow-[0_10px_30px_rgba(99,91,255,0.22)] transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {sharing
                          ? "Opening share..."
                          : "Share referral link →"}
                      </button>

                      <button
                        type="button"
                        disabled={!hasReferralLink}
                        onClick={() =>
                          void copyReferralLink()
                        }
                        className="flex h-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-6 text-xs font-black text-white/80 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 sm:hidden"
                      >
                        {copied
                          ? "Copied ✓"
                          : "Copy link"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* REWARD PANEL */}

                <div className="flex items-center justify-center border-t border-white/10 bg-white/[0.03] p-8 lg:border-l lg:border-t-0">
                  <div className="w-full max-w-xs text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] bg-violet-500/15 text-3xl font-black text-white">
                      ₦
                    </div>

                    <p className="mt-6 text-[10px] font-black uppercase tracking-[0.18em] text-white/40">
                      Reward per qualified referral
                    </p>

                    <p className="mt-2 text-5xl font-black tracking-[-0.06em]">
                      ₦500
                    </p>

                    <p className="mt-3 text-xs leading-5 text-white/45">
                      Earned when your referred user completes
                      the qualifying Task Access purchase.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* STATS */}

            <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {!summary ? (
                <>
                  <ReferralSkeleton />
                  <ReferralSkeleton />
                  <ReferralSkeleton />
                  <ReferralSkeleton />
                </>
              ) : (
                <>
                  <StatCard
                    label="Total referrals"
                    value={summary.total_referrals}
                    description="People who joined through you"
                  />

                  <StatCard
                    label="Pending"
                    value={summary.pending_referrals}
                    description="Waiting for qualification"
                    valueClassName="text-amber-600"
                  />

                  <StatCard
                    label="Rewarded"
                    value={summary.rewarded_referrals}
                    description="Successful referrals"
                    valueClassName="text-emerald-600"
                  />

                  <StatCard
                    label="Total earned"
                    value={formatNaira(
                      summary.total_rewards,
                    )}
                    description="Referral rewards credited"
                    valueClassName="text-violet-600"
                  />
                </>
              )}
            </section>

            {/* HOW IT WORKS */}

            <section className="mt-8 rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(16,24,40,0.03)] sm:p-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-600">
                    How it works
                  </p>

                  <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-slate-950">
                    Three simple steps
                  </h2>
                </div>

                <span className="text-[10px] font-bold text-slate-400">
                  Simple. Automatic. Transparent.
                </span>
              </div>

              <div className="mt-7 grid gap-4 md:grid-cols-3">
                <StepCard
                  number="01"
                  title="Share your link"
                  description="Send your unique PayNova referral link to friends and people in your network."
                />

                <StepCard
                  number="02"
                  title="They get started"
                  description="Your referral creates a pending referral relationship on their PayNova account."
                />

                <StepCard
                  number="03"
                  title="You earn ₦500"
                  description="Once they complete the qualifying Task Access purchase, your reward is credited."
                />
              </div>
            </section>

            {/* REFERRAL HISTORY */}

            <section className="mt-8">
              <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-600">
                    Referral activity
                  </p>

                  <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-slate-950">
                    Your referrals
                  </h2>
                </div>

                <p className="text-[10px] font-bold text-slate-400">
                  {referrals.length} referral
                  {referrals.length === 1 ? "" : "s"}
                </p>
              </div>

              {referrals.length === 0 ? (
                <EmptyReferrals
                  codeAvailable={hasReferralLink}
                  copied={copied}
                  onCopy={() =>
                    void copyReferralLink()
                  }
                />
              ) : (
                <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(16,24,40,0.03)]">

                  {/* DESKTOP HEADER */}

                  <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr] border-b border-slate-200 bg-slate-50 px-6 py-4 text-[9px] font-black uppercase tracking-[0.13em] text-slate-400 md:grid">
                    <span>Referral</span>
                    <span>Status</span>
                    <span>Reward</span>
                    <span>Date</span>
                  </div>

                  {/* REFERRAL LIST */}

                  <div className="divide-y divide-slate-200">
                    {referrals.map((referral) => (
                      <div
                        key={referral.id}
                        className="grid gap-4 px-5 py-5 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:items-center md:px-6"
                      >
                        {/* REFERRAL */}

                        <div>
                          <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 md:hidden">
                            Referral
                          </p>

                          <p className="mt-1 text-sm font-black text-slate-700">
                            User #{referral.referred_user_id}
                          </p>

                          <p className="mt-1 text-[10px] font-medium text-slate-400">
                            Referral #{referral.id}
                          </p>
                        </div>

                        {/* STATUS */}

                        <div>
                          <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 md:hidden">
                            Status
                          </p>

                          <span
                            className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-[9px] font-black uppercase ${getStatusStyle(
                              referral.status,
                            )}`}
                          >
                            {formatStatus(
                              referral.status,
                            )}
                          </span>
                        </div>

                        {/* REWARD */}

                        <div>
                          <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 md:hidden">
                            Reward
                          </p>

                          <p className="mt-1 text-sm font-black text-slate-950">
                            {referral.reward_paid
                              ? formatNaira(
                                  referral.reward_amount,
                                )
                              : "Pending"}
                          </p>

                          {referral.reward_paid && (
                            <p className="mt-1 text-[9px] font-bold text-emerald-600">
                              Reward credited
                            </p>
                          )}
                        </div>

                        {/* DATE */}

                        <div>
                          <p className="text-[9px] font-black uppercase tracking-wider text-slate-400 md:hidden">
                            Date
                          </p>

                          <p className="mt-1 text-xs font-bold text-slate-500">
                            {formatDate(
                              referral.created_at,
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* FOOTER NOTE */}

            <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-5 py-4">
              <p className="text-[10px] leading-5 text-slate-400">
                Referral rewards are credited automatically
                after the referred user completes the
                qualifying Task Access purchase. Referral
                status and reward information are based on
                your PayNova account activity.
              </p>
            </div>
          </>
        )}
      </div>
    </main>
  );
}