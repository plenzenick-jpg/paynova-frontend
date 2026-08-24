"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  Check,
  ChevronRight,
  Copy,
  Gift,
  Link2,
  RefreshCw,
  ShieldCheck,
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

/* ============================================================
   HELPERS
============================================================ */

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
  }).format(
    Number.isFinite(amount) ? amount : 0,
  );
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

  return Number.isFinite(parsed)
    ? parsed
    : 0;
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
        "bg-[#e9f5ef] text-[#287a51]",
      dot: "bg-[#32825a]",
    };
  }

  if (
    normalized.includes("PENDING") ||
    normalized.includes("WAIT")
  ) {
    return {
      label: "Pending",
      className:
        "bg-[#fff4e5] text-[#a96722]",
      dot: "bg-[#c98438]",
    };
  }

  return {
    label: status
      ? String(status)
          .replace(/_/g, " ")
          .replace(/\b\w/g, (letter) =>
            letter.toUpperCase(),
          )
      : "Active",
    className:
      "bg-[#eef3f8] text-[#526a82]",
    dot: "bg-[#7890aa]",
  };
}

/* ============================================================
   ICON
============================================================ */

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name:
    | "copy"
    | "gift"
    | "link"
    | "users"
    | "wallet"
    | "shield"
    | "refresh"
    | "check";
  className?: string;
}) {
  switch (name) {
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

    case "refresh":
      return <RefreshCw className={className} />;

    case "check":
      return <Check className={className} />;

    default:
      return null;
  }
}

/* ============================================================
   STAT ITEM
============================================================ */

function StatItem({
  icon,
  label,
  value,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eef3f8] text-[#426481]">
          {icon}
        </div>

        <p className="truncate text-[8px] font-black uppercase tracking-[0.1em] text-[#8a99a8]">
          {label}
        </p>
      </div>

      <p className="mt-3 truncate text-lg font-black tracking-[-0.04em] text-[#0b1f3a]">
        {value}
      </p>

      <p className="mt-0.5 truncate text-[9px] font-medium text-[#9aa6b2]">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  status,
}: {
  status?: string;
}) {
  const config =
    getReferralStatus(status);

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.08em] ${config.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dot}`}
      />

      {config.label}
    </span>
  );
}

/* ============================================================
   REFERRAL ROW
============================================================ */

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

  const status = getStringField(
    referral,
    [
      "status",
      "referral_status",
    ],
  );

  const reward = getNumberField(
    referral,
    [
      "reward",
      "reward_amount",
      "bonus",
      "earned",
      "reward_earned",
    ],
  );

  const date = getStringField(
    referral,
    [
      "created_at",
      "joined_at",
      "registered_at",
      "date",
    ],
  );

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef3f8] text-[#426481]">
          <Users className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-black text-[#243a50]">
            {name}
          </p>

          <p className="mt-1 truncate text-[9px] text-[#9aa6b2]">
            {date
              ? `Joined ${formatDate(date)}`
              : "Referral account"}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <p className="text-[10px] font-black text-[#287a51]">
          +{formatNaira(reward)}
        </p>

        <StatusBadge status={status} />
      </div>
    </div>
  );
}

/* ============================================================
   LOADING
============================================================ */

function LoadingReferralPage() {
  return (
    <main className="min-h-screen bg-[#f5f7fa] px-4 py-5 sm:px-5">
      <div className="mx-auto w-full max-w-[620px] animate-pulse">
        <div className="h-3 w-24 rounded bg-[#e5ebf1]" />

        <div className="mt-3 h-7 w-40 rounded bg-[#e5ebf1]" />

        <div className="mt-2 h-3 w-64 max-w-full rounded bg-[#e9eef3]" />

        <div className="mt-6 h-48 rounded-[28px] bg-white" />

        <div className="mt-4 h-24 rounded-2xl bg-[#eaf0f6]" />

        <div className="mt-6 h-64 rounded-[23px] bg-white" />
      </div>
    </main>
  );
}

/* ============================================================
   EMPTY
============================================================ */

function EmptyReferrals({
  onCopy,
  disabled,
}: {
  onCopy: () => void;
  disabled: boolean;
}) {
  return (
    <div className="px-5 py-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef3f8] text-[#55708c]">
        <Icon
          name="users"
          className="h-5 w-5"
        />
      </div>

      <p className="mt-3 text-xs font-black text-[#243a50]">
        No referrals yet
      </p>

      <p className="mx-auto mt-1.5 max-w-[260px] text-[9px] leading-4 text-[#99a5b1]">
        Share your referral link with
        friends. New referrals will appear
        here once they join.
      </p>

      <button
        type="button"
        onClick={onCopy}
        disabled={disabled}
        className="mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#0b1f3a] px-4 text-[9px] font-black text-white disabled:opacity-40"
      >
        <Icon
          name="copy"
          className="h-3.5 w-3.5"
        />

        Copy referral link
      </button>
    </div>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function ReferralPage() {
  const [code, setCode] =
    useState<ReferralCodeResponse | null>(
      null,
    );

  const [summary, setSummary] =
    useState<ReferralSummary | null>(
      null,
    );

  const [referrals, setReferrals] =
    useState<Referral[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [copied, setCopied] = useState<
    "code" | "link" | null
  >(null);

  const [error, setError] =
    useState("");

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

  const referralCode =
    getStringField(code, [
      "code",
      "referral_code",
      "referralCode",
    ]);

  const referralLink = referralCode
    ? `${
        typeof window !== "undefined"
          ? window.location.origin
          : ""
      }/register?ref=${encodeURIComponent(
        referralCode,
      )}`
    : "";

  const totalReferrals =
    getNumberField(summary, [
      "total_referrals",
      "referral_count",
      "total",
      "count",
    ]);

  const qualifiedReferrals =
    getNumberField(summary, [
      "qualified_referrals",
      "successful_referrals",
      "completed_referrals",
      "qualified",
      "successful",
    ]);

  const totalRewards =
    getNumberField(summary, [
      "total_rewards",
      "total_earned",
      "referral_rewards",
      "earned",
      "rewards",
    ]);

  const pendingRewards =
    getNumberField(summary, [
      "pending_rewards",
      "pending",
      "unpaid_rewards",
    ]);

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
    return <LoadingReferralPage />;
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f7fa] text-[#0b1728]">
      <div className="mx-auto min-h-screen w-full max-w-[620px]">
        <div className="px-4 pb-8 pt-5 sm:px-5">

          {/* ==================================================
              PAGE INTRO
          ================================================== */}

          <section>
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#7890aa]">
              Referrals
            </p>

            <h1 className="mt-1 text-[25px] font-black tracking-[-0.05em] text-[#0b1f3a]">
              Invite & earn
            </h1>

            <p className="mt-2 max-w-[480px] text-[10px] leading-5 text-[#8b99a8]">
              Share your PayNova referral link
              and earn rewards when qualifying
              activity is completed.
            </p>
          </section>

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4">
              <p className="text-xs font-black text-red-700">
                Referral data couldn't load
              </p>

              <p className="mt-1 text-[10px] leading-4 text-red-500">
                {error}
              </p>
            </div>
          )}

          {/* ==================================================
              REFERRAL OVERVIEW
          ================================================== */}

          <section className="mt-6">
            <div className="relative overflow-hidden rounded-[28px] bg-white p-5 shadow-[0_14px_45px_rgba(15,35,58,.09)]">
              <div className="pointer-events-none absolute -right-8 -top-5 opacity-[0.045]">
                <Users
                  className="h-40 w-40 text-[#0b1f3a]"
                  strokeWidth={0.8}
                />
              </div>

              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#8291a2]">
                      Referral earnings
                    </p>

                    <p className="mt-2 text-[30px] font-black tracking-[-0.06em] text-[#081a30]">
                      {formatNaira(
                        totalRewards,
                      )}
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3edff] text-[#7658a8]">
                    <Gift className="h-4 w-4" />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 divide-x divide-[#e9edf2] border-t border-[#edf0f4] pt-4 sm:grid-cols-4">
                  <div className="px-2 first:pl-0">
                    <StatItem
                      icon={
                        <Users className="h-3.5 w-3.5" />
                      }
                      label="Total"
                      value={String(
                        totalReferrals,
                      )}
                      description="Referred"
                    />
                  </div>

                  <div className="px-2">
                    <StatItem
                      icon={
                        <Check className="h-3.5 w-3.5" />
                      }
                      label="Qualified"
                      value={String(
                        qualifiedReferrals,
                      )}
                      description="Successful"
                    />
                  </div>

                  <div className="border-t border-[#edf0f4] px-2 pt-4 sm:border-l sm:border-t-0 sm:pt-0">
                    <StatItem
                      icon={
                        <WalletCards className="h-3.5 w-3.5" />
                      }
                      label="Earned"
                      value={formatNaira(
                        totalRewards,
                      )}
                      description="Rewards"
                    />
                  </div>

                  <div className="border-t border-[#edf0f4] px-2 pt-4 sm:border-t-0 sm:pt-0">
                    <StatItem
                      icon={
                        <Gift className="h-3.5 w-3.5" />
                      }
                      label="Pending"
                      value={formatNaira(
                        pendingRewards,
                      )}
                      description="Qualifying"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================
              REFERRAL CODE
          ================================================== */}

          <section className="mt-5">
            <div className="rounded-2xl border border-[#dce4ec] bg-[#eaf0f6] px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0b1f3a] text-white">
                  <Icon
                    name="gift"
                    className="h-4 w-4"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#708196]">
                    Your referral code
                  </p>

                  <p className="mt-1 truncate font-mono text-sm font-black tracking-[0.08em] text-[#0b1f3a]">
                    {referralCode ||
                      "Unavailable"}
                  </p>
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
                  className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 text-[9px] font-black text-[#36516b] shadow-sm disabled:opacity-40"
                >
                  {copied === "code" ? (
                    <Check className="h-3.5 w-3.5 text-[#287a51]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}

                  {copied === "code"
                    ? "Copied"
                    : "Copy"}
                </button>
              </div>
            </div>
          </section>

          {/* ==================================================
              REFERRAL LINK
          ================================================== */}

          <section className="mt-4">
            <div className="rounded-[22px] border border-[#dfe5eb] bg-white p-4 shadow-[0_6px_24px_rgba(15,35,58,.045)]">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f3edff] text-[#7658a8]">
                  <Link2 className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#8190a0]">
                    Referral link
                  </p>

                  <p className="mt-1 break-all text-[10px] leading-4 text-[#8e9ba8]">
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
                className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#0b1f3a] text-[10px] font-black text-white disabled:opacity-40"
              >
                {copied === "link" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}

                {copied === "link"
                  ? "Link copied"
                  : "Copy referral link"}
              </button>
            </div>
          </section>

          {/* ==================================================
              HOW IT WORKS
          ================================================== */}

          <section className="mt-7">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#7890aa]">
                How it works
              </p>

              <h2 className="mt-1 text-[17px] font-black tracking-[-0.035em] text-[#0b1f3a]">
                Invite, qualify, earn
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                {
                  number: "01",
                  title: "Share",
                  text: "Send your link.",
                },
                {
                  number: "02",
                  title: "Join",
                  text: "They register.",
                },
                {
                  number: "03",
                  title: "Earn",
                  text: "Qualification unlocks rewards.",
                },
              ].map((item) => (
                <div
                  key={item.number}
                  className="rounded-[20px] border border-[#dfe5eb] bg-white p-3.5"
                >
                  <p className="text-[8px] font-black uppercase tracking-[0.12em] text-[#8da0b2]">
                    {item.number}
                  </p>

                  <p className="mt-3 text-xs font-black text-[#243a50]">
                    {item.title}
                  </p>

                  <p className="mt-1 text-[9px] leading-4 text-[#9aa6b2]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ==================================================
              REFERRAL ACTIVITY
          ================================================== */}

          <section className="mt-7">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#7890aa]">
                  Activity
                </p>

                <h2 className="mt-1 text-[17px] font-black tracking-[-0.035em] text-[#0b1f3a]">
                  Your referrals
                </h2>
              </div>

              <div className="rounded-full bg-[#eaf0f6] px-3 py-1.5">
                <span className="text-[9px] font-black text-[#607389]">
                  {referrals.length}{" "}
                  {referrals.length === 1
                    ? "referral"
                    : "referrals"}
                </span>
              </div>
            </div>

            <div className="mt-3 overflow-hidden rounded-[23px] border border-[#dfe5eb] bg-white shadow-[0_8px_30px_rgba(15,35,58,.05)]">
              {referrals.length === 0 ? (
                <EmptyReferrals
                  onCopy={() =>
                    void copyText(
                      referralLink,
                      "link",
                    )
                  }
                  disabled={!referralLink}
                />
              ) : (
                <div className="divide-y divide-[#edf0f3]">
                  {referrals.map(
                    (
                      referral,
                      index,
                    ) => (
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
            </div>
          </section>

          {/* ==================================================
              TRUST / INFO
          ================================================== */}

          <section className="mt-5">
            <div className="flex items-start gap-3 rounded-2xl border border-[#dce4ec] bg-white px-4 py-4 shadow-[0_6px_22px_rgba(15,35,58,.04)]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf3ee] text-[#26734a]">
                <ShieldCheck className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black uppercase tracking-[0.12em] text-[#8190a0]">
                  Referral rewards
                </p>

                <p className="mt-1 text-xs font-black text-[#15304c]">
                  Rewards are qualification-based
                </p>

                <p className="mt-1 text-[9px] leading-4 text-[#99a5b1]">
                  Rewards become eligible when
                  the required qualifying activity
                  is completed.
                </p>
              </div>
            </div>
          </section>

          {/* ==================================================
              REFRESH
          ================================================== */}

          <button
            type="button"
            onClick={() =>
              void loadReferralData(false)
            }
            disabled={refreshing}
            className="mx-auto mt-6 flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-black text-[#7b8b9d] disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                refreshing
                  ? "animate-spin"
                  : ""
              }`}
            />

            {refreshing
              ? "Refreshing..."
              : "Refresh referrals"}
          </button>
        </div>
      </div>
    </main>
  );
}