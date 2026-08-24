"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  Gift,
  Link2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  WalletCards,
} from "lucide-react";

import {
  getMyReferrals,
  getReferralCode,
  getReferralSummary,
  type Referral,
  type ReferralCodeResponse,
  type ReferralSummary,
} from "@/lib/api";

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function formatNaira(
  value: string | number | null | undefined,
) {
  const amount =
    typeof value === "number"
      ? value
      : Number(value ?? 0);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(value?: string | null) {
  if (!value) return "—";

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

function normalizeText(value: unknown) {
  return String(value ?? "")
    .trim()
    .replace(/_/g, " ")
    .replace(/\s+/g, " ");
}

function formatReferralStatus(status?: string) {
  const value = normalizeText(status);

  if (!value) return "Active";

  return value.replace(
    /\b\w/g,
    (letter) => letter.toUpperCase(),
  );
}

function getObjectField(
  object: unknown,
  keys: string[],
): unknown {
  if (
    !object ||
    typeof object !== "object"
  ) {
    return undefined;
  }

  const record =
    object as Record<string, unknown>;

  for (const key of keys) {
    if (
      record[key] !== undefined &&
      record[key] !== null
    ) {
      return record[key];
    }
  }

  return undefined;
}

function getStringField(
  object: unknown,
  keys: string[],
): string {
  const value = getObjectField(
    object,
    keys,
  );

  if (
    typeof value === "string" ||
    typeof value === "number"
  ) {
    return String(value);
  }

  return "";
}

function getNumberField(
  object: unknown,
  keys: string[],
): number {
  const value = getObjectField(
    object,
    keys,
  );

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

function getReferralStatus(
  status?: string,
) {
  const normalized = String(status || "")
    .trim()
    .toUpperCase();

  if (
    normalized.includes("QUALIFIED") ||
    normalized.includes("COMPLETED") ||
    normalized.includes("REWARDED") ||
    normalized.includes("PAID")
  ) {
    return {
      label: "Rewarded",
      className:
        "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
      dot: "bg-emerald-400",
    };
  }

  if (
    normalized.includes("PENDING") ||
    normalized.includes("WAIT")
  ) {
    return {
      label: "Pending",
      className:
        "border-amber-400/20 bg-amber-400/10 text-amber-300",
      dot: "bg-amber-400",
    };
  }

  return {
    label: formatReferralStatus(status),
    className:
      "border-[#7567ff]/20 bg-[#7567ff]/10 text-[#a78bfa]",
    dot: "bg-[#7567ff]",
  };
}

/* -------------------------------------------------------------------------- */
/* ICONS                                                                      */
/* -------------------------------------------------------------------------- */

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name:
    | "arrow-left"
    | "arrow-right"
    | "copy"
    | "gift"
    | "link"
    | "users"
    | "wallet"
    | "shield"
    | "sparkles"
    | "refresh"
    | "check";
  className?: string;
}) {
  switch (name) {
    case "arrow-left":
      return <ArrowLeft className={className} />;

    case "arrow-right":
      return <ArrowRight className={className} />;

    case "copy":
      return <Copy className={className} />;

    case "gift":
      return <Gift className={className} />;

    case "link":
      return <Link2 className={className} />;

    case "users":
      return <Users className={className} />;

    case "wallet":
      return <WalletCards className={className} />;

    case "shield":
      return <ShieldCheck className={className} />;

    case "sparkles":
      return <Sparkles className={className} />;

    case "refresh":
      return <RefreshCw className={className} />;

    case "check":
      return <Check className={className} />;

    default:
      return null;
  }
}

/* -------------------------------------------------------------------------- */
/* STATUS BADGE                                                               */
/* -------------------------------------------------------------------------- */

function StatusBadge({
  status,
}: {
  status?: string;
}) {
  const config = getReferralStatus(status);

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] ${config.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dot}`}
      />

      {config.label}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* SUMMARY CARD                                                               */
/* -------------------------------------------------------------------------- */

function SummaryCard({
  icon,
  label,
  value,
  description,
  accent = "default",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  description: string;
  accent?: "default" | "purple" | "green";
}) {
  const iconClass =
    accent === "purple"
      ? "bg-[#7567ff]/10 text-[#a78bfa]"
      : accent === "green"
        ? "bg-emerald-400/10 text-emerald-400"
        : "bg-white/[0.05] text-white/50";

  const valueClass =
    accent === "purple"
      ? "text-[#a78bfa]"
      : accent === "green"
        ? "text-emerald-400"
        : "text-white";

  return (
    <div className="group rounded-[24px] border border-white/[0.07] bg-[#0c101c] p-5 shadow-[0_15px_45px_rgba(0,0,0,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.11]">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}
      >
        {icon}
      </div>

      <p className="mt-4 text-[9px] font-black uppercase tracking-[0.16em] text-white/25">
        {label}
      </p>

      <p
        className={`mt-2 break-words text-2xl font-black tracking-tight ${valueClass}`}
      >
        {value}
      </p>

      <p className="mt-1 text-[10px] font-bold text-white/20">
        {description}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* LOADING SKELETON                                                           */
/* -------------------------------------------------------------------------- */

function LoadingSkeleton() {
  return (
    <main className="min-h-screen bg-[#070912] px-4 py-6 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-8 w-32 rounded-xl bg-white/[0.05]" />

        <div className="mt-8 h-11 w-80 max-w-full rounded-xl bg-white/[0.05]" />

        <div className="mt-3 h-4 w-full max-w-2xl rounded bg-white/[0.04]" />

        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-28 rounded-[24px] border border-white/[0.06] bg-white/[0.025]"
            />
          ))}
        </div>

        <div className="mt-6 rounded-[34px] border border-white/[0.06] bg-[#0c101c] p-6">
          <div className="grid gap-7 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="h-6 w-40 rounded bg-white/[0.05]" />
              <div className="h-10 w-4/5 rounded bg-white/[0.05]" />
              <div className="h-4 w-full rounded bg-white/[0.04]" />
              <div className="h-24 rounded-2xl bg-white/[0.04]" />
            </div>

            <div className="h-72 rounded-[28px] bg-white/[0.04]" />
          </div>
        </div>

        <div className="mt-5 h-24 rounded-[30px] bg-white/[0.04]" />

        <div className="mt-6 rounded-[32px] bg-[#0c101c] p-6">
          <div className="h-6 w-40 rounded bg-white/[0.05]" />

          <div className="mt-5 space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-24 rounded-[24px] bg-white/[0.03]"
              />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* EMPTY REFERRALS                                                            */
/* -------------------------------------------------------------------------- */

function EmptyReferrals({
  onCopy,
  disabled,
}: {
  onCopy: () => void;
  disabled: boolean;
}) {
  return (
    <div className="rounded-[26px] border border-dashed border-white/[0.1] bg-white/[0.02] px-6 py-14 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7567ff]/10 text-[#a78bfa]">
        <Icon
          name="users"
          className="h-6 w-6"
        />
      </div>

      <h3 className="mt-5 text-base font-black text-white/80">
        No referrals yet
      </h3>

      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-white/25">
        Share your referral link with friends. People who
        join through your link will appear here.
      </p>

      <button
        type="button"
        onClick={onCopy}
        disabled={disabled}
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#7567ff] px-5 text-[10px] font-black text-white shadow-[0_10px_25px_rgba(117,103,255,0.16)] transition hover:-translate-y-0.5 hover:bg-[#8478ff] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Icon
          name="copy"
          className="h-4 w-4"
        />

        Share referral link
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* REFERRAL ROW                                                               */
/* -------------------------------------------------------------------------- */

function ReferralRow({
  referral,
  index,
}: {
  referral: Referral;
  index: number;
}) {
  const name =
    getStringField(referral, [
      "name",
      "full_name",
      "first_name",
      "username",
      "email",
    ]) ||
    `Referral ${index + 1}`;

  const status = getStringField(referral, [
    "status",
    "referral_status",
  ]);

  const reward = getNumberField(referral, [
    "reward",
    "reward_amount",
    "bonus",
    "earned",
    "reward_earned",
  ]);

  const date = getStringField(referral, [
    "created_at",
    "joined_at",
    "registered_at",
    "date",
  ]);

  const identifier = getStringField(
    referral,
    ["id", "user_id"],
  );

  return (
    <div className="rounded-[24px] border border-white/[0.06] bg-white/[0.02] p-4 transition duration-200 hover:border-[#7567ff]/15 hover:bg-white/[0.035] sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7567ff]/10 text-[#a78bfa]">
            <Users className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-black text-white/75">
              {name}
            </p>

            {identifier && (
              <p className="mt-1 text-[9px] font-mono text-white/20">
                ID #{identifier}
              </p>
            )}

            {date && (
              <p className="mt-1 text-[10px] text-white/25">
                Joined {formatDate(date)}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <div className="sm:text-right">
            <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
              Reward
            </p>

            <p className="mt-1 text-sm font-black text-emerald-400">
              {formatNaira(reward)}
            </p>
          </div>

          <StatusBadge status={status} />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN PAGE                                                                  */
/* -------------------------------------------------------------------------- */

export default function ReferralPage() {
  const [code, setCode] =
    useState<ReferralCodeResponse | null>(null);

  const [summary, setSummary] =
    useState<ReferralSummary | null>(null);

  const [referrals, setReferrals] =
    useState<Referral[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [copied, setCopied] = useState<
    "code" | "link" | null
  >(null);

  const [error, setError] = useState("");

  async function loadReferralData(
    showLoader = true,
  ) {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const [
        codeData,
        summaryData,
        referralsData,
      ] = await Promise.all([
        getReferralCode(),
        getReferralSummary(),
        getMyReferrals(),
      ]);

      setCode(codeData);
      setSummary(summaryData);

      setReferrals(
        Array.isArray(referralsData)
          ? referralsData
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
  }

  useEffect(() => {
    void loadReferralData();
  }, []);

  const referralCode = useMemo(() => {
    return (
      getStringField(code, [
        "code",
        "referral_code",
        "referralCode",
      ]) || ""
    );
  }, [code]);

  const referralLink = useMemo(() => {
    if (!referralCode) {
      return "";
    }

    if (typeof window === "undefined") {
      return `/register?ref=${encodeURIComponent(
        referralCode,
      )}`;
    }

    return `${window.location.origin}/register?ref=${encodeURIComponent(
      referralCode,
    )}`;
  }, [referralCode]);

  const totalReferrals = getNumberField(
    summary,
    [
      "total_referrals",
      "referral_count",
      "total",
      "count",
    ],
  );

  const qualifiedReferrals = getNumberField(
    summary,
    [
      "qualified_referrals",
      "successful_referrals",
      "completed_referrals",
      "qualified",
      "successful",
    ],
  );

  const totalRewards = getNumberField(
    summary,
    [
      "total_rewards",
      "total_earned",
      "referral_rewards",
      "earned",
      "rewards",
    ],
  );

  const pendingRewards = getNumberField(
    summary,
    [
      "pending_rewards",
      "pending",
      "unpaid_rewards",
    ],
  );

  async function copyText(
    text: string,
    type: "code" | "link",
  ) {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);

      setError("");
      setCopied(type);

      window.setTimeout(() => {
        setCopied(null);
      }, 1800);
    } catch {
      setError(
        "Unable to copy automatically. Please copy the referral information manually.",
      );
    }
  }

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#070912] text-white">
      {/* ------------------------------------------------------------------ */}
      {/* BACKGROUND                                                           */}
      {/* ------------------------------------------------------------------ */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-270px] h-[520px] w-[740px] -translate-x-1/2 rounded-full bg-[#7567ff]/[0.07] blur-[130px]" />

        <div className="absolute bottom-[-240px] right-[-160px] h-[500px] w-[500px] rounded-full bg-blue-500/[0.035] blur-[130px]" />

        <div className="absolute left-[-180px] top-[55%] h-[350px] w-[350px] rounded-full bg-purple-500/[0.025] blur-[110px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* ---------------------------------------------------------------- */}
        {/* HEADER                                                             */}
        {/* ---------------------------------------------------------------- */}

        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <Link
              href="/dashboard"
              className="group mb-5 inline-flex items-center gap-2 text-[10px] font-black text-white/35 transition hover:text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] transition group-hover:-translate-x-0.5">
                <Icon
                  name="arrow-left"
                  className="h-4 w-4"
                />
              </span>

              Dashboard
            </Link>

            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#a78bfa]">
              PayNova Referrals
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-[-0.055em] sm:text-4xl lg:text-[46px] lg:leading-[1.05]">
              Grow with your network.
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/35">
              Invite people to PayNova, track qualifying
              referrals, and monitor your referral rewards
              from one place.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.035] px-5 text-xs font-black text-white/55 transition hover:-translate-y-0.5 hover:border-[#7567ff]/30 hover:bg-[#7567ff]/10 hover:text-[#a78bfa]"
          >
            Dashboard

            <Icon
              name="arrow-right"
              className="h-4 w-4"
            />
          </Link>
        </header>

        {/* ---------------------------------------------------------------- */}
        {/* ERROR                                                             */}
        {/* ---------------------------------------------------------------- */}

        {error && (
          <div className="mt-6 rounded-[22px] border border-red-400/15 bg-red-500/[0.06] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 font-black text-red-400">
                !
              </div>

              <div className="min-w-0">
                <p className="text-xs font-black text-red-300">
                  Referral data needs attention
                </p>

                <p className="mt-1 break-words text-[11px] leading-5 text-red-300/55">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* SUMMARY                                                           */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            icon={
              <Users className="h-4 w-4" />
            }
            label="Total referrals"
            value={String(totalReferrals)}
            description="People referred"
          />

          <SummaryCard
            icon={
              <Check className="h-4 w-4" />
            }
            label="Qualified"
            value={String(qualifiedReferrals)}
            description="Successful referrals"
            accent="green"
          />

          <SummaryCard
            icon={
              <WalletCards className="h-4 w-4" />
            }
            label="Rewards earned"
            value={formatNaira(totalRewards)}
            description="Referral rewards earned"
            accent="purple"
          />

          <SummaryCard
            icon={
              <Gift className="h-4 w-4" />
            }
            label="Pending rewards"
            value={formatNaira(pendingRewards)}
            description="Still qualifying"
          />
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* HERO                                                              */}
        {/* ---------------------------------------------------------------- */}

        <section className="relative mt-6 overflow-hidden rounded-[34px] border border-[#7567ff]/15 bg-gradient-to-br from-[#18142f] via-[#0e101b] to-[#0a0d17] p-5 shadow-[0_35px_110px_rgba(0,0,0,0.25)] sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-[#7567ff]/15 blur-[100px]" />

          <div className="pointer-events-none absolute bottom-[-100px] left-1/3 h-64 w-64 rounded-full bg-blue-500/[0.05] blur-[100px]" />

          <div className="relative grid gap-8 lg:grid-cols-[1fr_0.72fr] lg:items-center">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7567ff]/15 bg-[#7567ff]/10 px-3 py-1.5">
                <Icon
                  name="sparkles"
                  className="h-3.5 w-3.5 text-[#a78bfa]"
                />

                <span className="text-[9px] font-black uppercase tracking-[0.17em] text-[#a78bfa]">
                  Your referral program
                </span>
              </div>

              <h2 className="mt-5 max-w-xl text-3xl font-black tracking-[-0.05em] sm:text-4xl">
                Invite. Qualify. Earn.
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-white/40">
                Share your personal referral code or link
                with people you trust. Your rewards depend
                on the qualifying activity connected to
                each referral.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                  <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/25">
                    Step 01
                  </p>

                  <p className="mt-2 text-xs font-black text-white/70">
                    Share your link
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-white/20">
                    Send your personal referral URL.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                  <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/25">
                    Step 02
                  </p>

                  <p className="mt-2 text-xs font-black text-white/70">
                    Friend joins
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-white/20">
                    Their account is connected to you.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                  <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/25">
                    Step 03
                  </p>

                  <p className="mt-2 text-xs font-black text-white/70">
                    Qualification earns
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-white/20">
                    Qualifying activity unlocks rewards.
                  </p>
                </div>
              </div>
            </div>

            {/* CODE CARD */}

            <div className="relative overflow-hidden rounded-[30px] border border-white/[0.07] bg-black/20 p-5 sm:p-6">
              <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#7567ff]/10 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7567ff]/10 text-[#a78bfa]">
                    <Icon
                      name="gift"
                      className="h-5 w-5"
                    />
                  </div>

                  <span className="rounded-full border border-white/[0.07] bg-white/[0.04] px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-white/30">
                    PayNova
                  </span>
                </div>

                <p className="mt-6 text-[9px] font-black uppercase tracking-[0.17em] text-white/25">
                  Referral code
                </p>

                <div className="mt-2 flex min-w-0 items-center gap-2">
                  <div className="min-w-0 flex-1 truncate font-mono text-xl font-black tracking-[0.08em] text-white">
                    {referralCode || "Unavailable"}
                  </div>

                  <button
                    type="button"
                    disabled={!referralCode}
                    onClick={() =>
                      void copyText(
                        referralCode,
                        "code",
                      )
                    }
                    className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 text-[9px] font-black text-white/50 transition hover:border-[#7567ff]/30 hover:bg-[#7567ff]/10 hover:text-[#a78bfa] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {copied === "code" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}

                    {copied === "code"
                      ? "Copied"
                      : "Copy"}
                  </button>
                </div>

                <div className="mt-5 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                  <p className="text-[8px] font-black uppercase tracking-[0.13em] text-white/20">
                    Referral code
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-white/30">
                    Anyone who registers using this code can
                    be attributed to your referral network.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* REFERRAL LINK                                                     */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-5 rounded-[30px] border border-white/[0.07] bg-[#0c101c] p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7567ff]/10 text-[#a78bfa]">
                <Icon
                  name="link"
                  className="h-5 w-5"
                />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-black text-white/75">
                  Your referral link
                </p>

                <p className="mt-1 break-all text-[11px] leading-5 text-white/25">
                  {referralLink ||
                    "Referral link unavailable"}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={!referralLink}
              onClick={() =>
                void copyText(
                  referralLink,
                  "link",
                )
              }
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#7567ff] px-5 text-[10px] font-black text-white shadow-[0_10px_25px_rgba(117,103,255,0.18)] transition hover:-translate-y-0.5 hover:bg-[#8478ff] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied === "link" ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}

              {copied === "link"
                ? "Link copied"
                : "Copy referral link"}
            </button>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* REFERRALS                                                         */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-6 rounded-[32px] border border-white/[0.07] bg-[#0c101c] p-4 shadow-[0_30px_100px_rgba(0,0,0,0.16)] sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
                Network
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-white">
                Your referrals
              </h2>

              <p className="mt-1.5 text-xs leading-6 text-white/25">
                People who registered through your referral.
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.03] px-3.5 py-2.5">
              <span className="text-[10px] font-black text-white/40">
                {referrals.length}{" "}
                {referrals.length === 1
                  ? "referral"
                  : "referrals"}
              </span>
            </div>
          </div>

          {referrals.length === 0 ? (
            <div className="mt-6">
              <EmptyReferrals
                onCopy={() =>
                  void copyText(
                    referralLink,
                    "link",
                  )
                }
                disabled={!referralLink}
              />
            </div>
          ) : (
            <div className="mt-5 space-y-2.5">
              {referrals.map(
                (referral, index) => (
                  <ReferralRow
                    key={
                      getStringField(
                        referral,
                        [
                          "id",
                          "user_id",
                          "referral_id",
                        ],
                      ) ||
                      `${index}-${getStringField(
                        referral,
                        [
                          "name",
                          "email",
                        ],
                      )}`
                    }
                    referral={referral}
                    index={index}
                  />
                ),
              )}
            </div>
          )}
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* INFORMATION                                                       */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-5 rounded-[28px] border border-[#7567ff]/10 bg-[#7567ff]/[0.045] p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7567ff]/10 text-[#a78bfa]">
                <Icon
                  name="shield"
                  className="h-5 w-5"
                />
              </div>

              <div>
                <p className="text-sm font-black text-white/80">
                  Referral rewards are qualification-based
                </p>

                <p className="mt-1 max-w-2xl text-xs leading-5 text-white/30">
                  Your referral reward becomes eligible when
                  the required qualifying activity is completed.
                  This keeps the program consistent and
                  transparent.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                void loadReferralData(false)
              }
              disabled={refreshing}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.035] px-4 text-[10px] font-black text-white/45 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  refreshing
                    ? "animate-spin"
                    : ""
                }`}
              />

              {refreshing
                ? "Refreshing"
                : "Refresh"}
            </button>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* QUICK NAVIGATION                                                  */}
        {/* ---------------------------------------------------------------- */}

        <nav className="flex flex-wrap items-center justify-center gap-1 py-7">
          {[
            {
              href: "/dashboard",
              label: "Dashboard",
            },
            {
              href: "/wallet",
              label: "Wallet",
            },
            {
              href: "/tasks",
              label: "Task Wallet",
            },
            {
              href: "/transactions",
              label: "Transactions",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group inline-flex items-center gap-1 rounded-xl px-3 py-2 text-[10px] font-bold text-white/25 transition hover:bg-white/[0.035] hover:text-white/60"
            >
              {item.label}

              <ChevronRight className="h-3 w-3 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
            </Link>
          ))}
        </nav>

        <div className="h-16 lg:hidden" />
      </div>
    </main>
  );
}