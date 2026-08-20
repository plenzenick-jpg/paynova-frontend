"use client";

import { useEffect, useMemo, useState } from "react";

import {
  getMyReferrals,
  getReferralCode,
  getReferralSummary,
  type Referral,
  type ReferralCodeResponse,
  type ReferralSummary,
} from "@/lib/api";

function formatNaira(value: string | number) {
  const amount =
    typeof value === "number" ? value : Number(value);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getStatusStyle(status: string) {
  const normalized = status.toUpperCase();

  if (normalized === "REWARDED") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (normalized === "QUALIFIED") {
    return "bg-blue-50 text-blue-700";
  }

  if (
    normalized === "REJECTED" ||
    normalized === "CANCELLED"
  ) {
    return "bg-red-50 text-red-700";
  }

  return "bg-amber-50 text-amber-700";
}

function formatStatus(status: string) {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function ReferralSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-[#eaecf0] bg-white p-5">
      <div className="h-4 w-32 rounded bg-[#f2f4f7]" />
      <div className="mt-4 h-3 w-48 rounded bg-[#f2f4f7]" />
      <div className="mt-3 h-3 w-24 rounded bg-[#f2f4f7]" />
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

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [copied, setCopied] =
    useState(false);

  const [sharing, setSharing] =
    useState(false);

  useEffect(() => {
    async function loadReferralData() {
      try {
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
        setReferrals(referralList);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your referral information.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadReferralData();
  }, []);

  const referralMessage = useMemo(() => {
    if (!codeData) {
      return "";
    }

    return `Join me on PayNova and start earning. Use my referral link: ${codeData.referral_link}`;
  }, [codeData]);

  async function copyReferralLink() {
    if (!codeData) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        codeData.referral_link,
      );

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError(
        "Unable to copy the referral link. Please copy it manually.",
      );
    }
  }

  async function shareReferral() {
    if (!codeData) {
      return;
    }

    try {
      setSharing(true);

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

  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 text-[#101828] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <header className="mb-8">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
            PayNova Referrals
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-4xl">
            Invite friends. Earn rewards.
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#667085]">
            Share PayNova with your friends and earn
            ₦500 when a referred user qualifies through
            an eligible Task Access purchase.
          </p>
        </header>

        {/* ERROR */}

        {error && (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-4 text-sm font-semibold text-red-600 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-fit rounded-lg bg-white px-4 py-2 text-[10px] font-black text-red-600"
            >
              Retry
            </button>
          </div>
        )}

        {/* HERO */}

        <section className="overflow-hidden rounded-[30px] bg-[#080b16] text-white shadow-[0_25px_70px_rgba(8,11,22,0.16)]">
          <div className="grid lg:grid-cols-[1.25fr_0.75fr]">

            <div className="p-7 sm:p-9 lg:p-12">

              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635bff] text-sm font-black">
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
                  <div className="flex min-h-12 flex-1 items-center overflow-hidden rounded-xl bg-white/5 px-4">
                    {loading ? (
                      <div className="h-3 w-full animate-pulse rounded bg-white/10" />
                    ) : (
                      <span className="truncate text-xs font-bold text-white/75">
                        {codeData?.referral_link ||
                          "Referral link unavailable"}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!codeData}
                    onClick={copyReferralLink}
                    className="h-12 rounded-xl bg-white px-5 text-xs font-black text-[#080b16] transition hover:bg-[#f2f4f7] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {copied ? "Copied ✓" : "Copy link"}
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={!codeData || sharing}
                onClick={shareReferral}
                className="mt-4 flex h-12 w-full items-center justify-center rounded-xl bg-[#635bff] text-xs font-black text-white transition hover:bg-[#756eff] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:px-7"
              >
                {sharing
                  ? "Opening share..."
                  : "Share referral link →"}
              </button>
            </div>

            {/* REWARD PANEL */}

            <div className="flex items-center justify-center border-t border-white/10 bg-white/[0.03] p-8 lg:border-l lg:border-t-0">
              <div className="w-full max-w-xs text-center">

                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] bg-[#635bff]/15 text-3xl">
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

          {loading || !summary ? (
            <>
              <ReferralSkeleton />
              <ReferralSkeleton />
              <ReferralSkeleton />
              <ReferralSkeleton />
            </>
          ) : (
            <>
              <div className="rounded-[24px] border border-[#eaecf0] bg-white p-5 shadow-[0_12px_35px_rgba(16,24,40,0.03)]">
                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                  Total referrals
                </p>

                <p className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {summary.total_referrals}
                </p>

                <p className="mt-1 text-[10px] text-[#98a2b3]">
                  People who joined through you
                </p>
              </div>

              <div className="rounded-[24px] border border-[#eaecf0] bg-white p-5 shadow-[0_12px_35px_rgba(16,24,40,0.03)]">
                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                  Pending
                </p>

                <p className="mt-3 text-3xl font-black tracking-[-0.04em] text-amber-600">
                  {summary.pending_referrals}
                </p>

                <p className="mt-1 text-[10px] text-[#98a2b3]">
                  Waiting for qualification
                </p>
              </div>

              <div className="rounded-[24px] border border-[#eaecf0] bg-white p-5 shadow-[0_12px_35px_rgba(16,24,40,0.03)]">
                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                  Rewarded
                </p>

                <p className="mt-3 text-3xl font-black tracking-[-0.04em] text-emerald-600">
                  {summary.rewarded_referrals}
                </p>

                <p className="mt-1 text-[10px] text-[#98a2b3]">
                  Successful referrals
                </p>
              </div>

              <div className="rounded-[24px] border border-[#eaecf0] bg-white p-5 shadow-[0_12px_35px_rgba(16,24,40,0.03)]">
                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                  Total earned
                </p>

                <p className="mt-3 text-3xl font-black tracking-[-0.04em]">
                  {formatNaira(summary.total_rewards)}
                </p>

                <p className="mt-1 text-[10px] text-[#98a2b3]">
                  Referral rewards credited
                </p>
              </div>
            </>
          )}

        </section>

        {/* HOW IT WORKS */}

        <section className="mt-8 rounded-[28px] border border-[#eaecf0] bg-white p-6 shadow-[0_12px_40px_rgba(16,24,40,0.03)] sm:p-8">

          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
              How it works
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-[-0.04em]">
              Three simple steps
            </h2>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-3">

            <div className="rounded-2xl bg-[#f8f9fc] p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#080b16] text-xs font-black text-white">
                01
              </span>

              <h3 className="mt-5 text-sm font-black">
                Share your link
              </h3>

              <p className="mt-2 text-xs leading-5 text-[#667085]">
                Send your unique PayNova referral link
                to friends and people in your network.
              </p>
            </div>

            <div className="rounded-2xl bg-[#f8f9fc] p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#080b16] text-xs font-black text-white">
                02
              </span>

              <h3 className="mt-5 text-sm font-black">
                They get started
              </h3>

              <p className="mt-2 text-xs leading-5 text-[#667085]">
                Your referral creates a pending referral
                relationship on their PayNova account.
              </p>
            </div>

            <div className="rounded-2xl bg-[#f8f9fc] p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#080b16] text-xs font-black text-white">
                03
              </span>

              <h3 className="mt-5 text-sm font-black">
                You earn ₦500
              </h3>

              <p className="mt-2 text-xs leading-5 text-[#667085]">
                Once they complete the qualifying Task
                Access purchase, your reward is credited.
              </p>
            </div>

          </div>
        </section>

        {/* REFERRAL HISTORY */}

        <section className="mt-8">

          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                Referral activity
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.04em]">
                Your referrals
              </h2>
            </div>

            <p className="text-[10px] font-bold text-[#98a2b3]">
              {referrals.length} referral
              {referrals.length === 1 ? "" : "s"}
            </p>
          </div>

          {loading ? (
            <div className="grid gap-3">
              <ReferralSkeleton />
              <ReferralSkeleton />
              <ReferralSkeleton />
            </div>
          ) : referrals.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-[#d0d5dd] bg-white px-6 py-16 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f2f4f7] text-xl">
                ↗
              </div>

              <h3 className="mt-5 text-lg font-black">
                No referrals yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#98a2b3]">
                Share your referral link to start
                building your referral rewards.
              </p>

              <button
                type="button"
                onClick={copyReferralLink}
                disabled={!codeData}
                className="mt-5 rounded-xl bg-[#080b16] px-5 py-3 text-[10px] font-black text-white disabled:opacity-40"
              >
                {copied
                  ? "Link copied ✓"
                  : "Copy referral link"}
              </button>

            </div>
          ) : (
            <div className="overflow-hidden rounded-[28px] border border-[#eaecf0] bg-white shadow-[0_12px_40px_rgba(16,24,40,0.03)]">

              {/* DESKTOP HEADER */}

              <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr] border-b border-[#eaecf0] bg-[#fbfcfe] px-6 py-4 text-[9px] font-black uppercase tracking-[0.13em] text-[#98a2b3] md:grid">
                <span>Referral</span>
                <span>Status</span>
                <span>Reward</span>
                <span>Date</span>
              </div>

              <div className="divide-y divide-[#eaecf0]">

                {referrals.map((referral) => (
                  <div
                    key={referral.id}
                    className="grid gap-4 px-5 py-5 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:items-center md:px-6"
                  >

                    <div>
                      <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3] md:hidden">
                        Referral
                      </p>

                      <p className="mt-1 text-sm font-black text-[#344054]">
                        User #{referral.referred_user_id}
                      </p>

                      <p className="mt-1 text-[10px] font-medium text-[#98a2b3]">
                        Referral #{referral.id}
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3] md:hidden">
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

                    <div>
                      <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3] md:hidden">
                        Reward
                      </p>

                      <p className="mt-1 text-sm font-black text-[#101828]">
                        {referral.reward_paid
                          ? formatNaira(
                              referral.reward_amount,
                            )
                          : "Pending"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3] md:hidden">
                        Date
                      </p>

                      <p className="mt-1 text-xs font-bold text-[#667085]">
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

        <div className="mt-8 rounded-2xl border border-[#eaecf0] bg-white px-5 py-4">
          <p className="text-[10px] leading-5 text-[#98a2b3]">
            Referral rewards are credited automatically
            after the referred user completes the
            qualifying Task Access purchase. Referral
            status and reward information are based on
            your PayNova account activity.
          </p>
        </div>

      </div>
    </main>
  );
}