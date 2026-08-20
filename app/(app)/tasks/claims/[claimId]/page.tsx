"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
  getTask,
  getTaskHistory,
  submitTaskProof,
  type Task,
  type TaskClaim,
} from "@/lib/api";

function formatNaira(value: string | number) {
  const amount = typeof value === "number" ? value : Number(value);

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
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatRemaining(milliseconds: number) {
  if (milliseconds <= 0) {
    return "00:00:00";
  }

  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(seconds).padStart(2, "0"),
  ].join(":");
}

function getStatusStyle(status: string) {
  const normalized = status.toUpperCase();

  if (
    normalized === "APPROVED" ||
    normalized === "COMPLETED" ||
    normalized === "VERIFIED"
  ) {
    return "bg-emerald-50 text-emerald-700";
  }

  if (
    normalized === "REJECTED" ||
    normalized === "CANCELLED" ||
    normalized === "EXPIRED"
  ) {
    return "bg-red-50 text-red-700";
  }

  if (
    normalized === "SUBMITTED" ||
    normalized === "PENDING"
  ) {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-blue-50 text-blue-700";
}

function InfoCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eaecf0] bg-[#fbfcfe] p-4">
      <p className="text-[9px] font-black uppercase tracking-[0.13em] text-[#98a2b3]">
        {label}
      </p>

      <p className="mt-2 text-sm font-black text-[#344054]">
        {value}
      </p>
    </div>
  );
}

export default function ClaimedTaskPage() {
  const router = useRouter();
  const params = useParams();

  const taskId = Number(params.taskId);
  const claimId = Number(params.claimId);

  const [task, setTask] = useState<Task | null>(null);
  const [claim, setClaim] = useState<TaskClaim | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofNote, setProofNote] = useState("");

  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (
      !Number.isInteger(taskId) ||
      taskId <= 0 ||
      !Number.isInteger(claimId) ||
      claimId <= 0
    ) {
      setError("Invalid task claim.");
      setLoading(false);
      return;
    }

    async function loadClaimedTask() {
      try {
        setError("");

        const [taskData, history] = await Promise.all([
          getTask(taskId),
          getTaskHistory(),
        ]);

        setTask(taskData);

        const historyItem = history.items.find(
          (item) => item.claim_id === claimId,
        );

        if (!historyItem) {
          throw new Error(
            "This task claim could not be found.",
          );
        }

        setClaim({
          id: historyItem.claim_id,
          user_id: 0,
          task_id: historyItem.task_id,
          status: historyItem.status,
          reward: historyItem.reward,
          reward_paid: historyItem.reward_paid,
          claimed_at: historyItem.claimed_at,
          expires_at: historyItem.expires_at,
          proof_submitted_at:
            historyItem.proof_submitted_at,
          reviewed_at: historyItem.reviewed_at,
          rejection_reason:
            historyItem.rejection_reason,
          completed_at: historyItem.completed_at,
          verified_at: null,
          created_at: historyItem.claimed_at,
          updated_at: historyItem.claimed_at,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your claimed task.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadClaimedTask();
  }, [taskId, claimId]);

  const remaining = useMemo(() => {
    if (!claim?.expires_at) {
      return Infinity;
    }

    return Math.max(
      new Date(claim.expires_at).getTime() - now,
      0,
    );
  }, [claim?.expires_at, now]);

  const expired =
    remaining !== Infinity && remaining <= 0;

  const alreadySubmitted = Boolean(
    claim?.proof_submitted_at,
  );

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f6f7fb] px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="h-8 w-32 animate-pulse rounded-lg bg-white" />

          <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_360px]">
            <div className="h-[600px] animate-pulse rounded-[30px] bg-white" />
            <div className="h-[420px] animate-pulse rounded-[30px] bg-white" />
          </div>
        </div>
      </main>
    );
  }

  if (error && !task) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] px-4">
        <div className="w-full max-w-lg rounded-[28px] bg-white p-8 text-center shadow-[0_20px_60px_rgba(16,24,40,0.06)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl font-black text-red-600">
            !
          </div>

          <h1 className="mt-5 text-xl font-black">
            Unable to load claim
          </h1>

          <p className="mt-2 text-sm text-[#667085]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => router.push("/tasks")}
            className="mt-6 h-11 rounded-xl bg-[#080b16] px-6 text-xs font-black text-white"
          >
            Back to tasks
          </button>
        </div>
      </main>
    );
  }

  if (!task || !claim) {
    return null;
  }

  const claimStatus = claim.status.toUpperCase();

  const isRejected = claimStatus === "REJECTED";

  const isCompleted =
    claimStatus === "COMPLETED" ||
    claimStatus === "VERIFIED" ||
    claimStatus === "APPROVED";

  const canSubmit =
    !expired &&
    !alreadySubmitted &&
    !isCompleted &&
    !submitting;

  async function handleSubmitProof() {
    if (!claim || !task) {
      return;
    }

    if (!proofFile) {
      setError("Please select an image or video as proof.");
      return;
    }

    if (expired) {
      setError("This task claim has expired.");
      return;
    }

    if (!canSubmit) {
      setError("Proof cannot be submitted for this claim.");
      return;
    }

    try {
      setError("");
      setSuccess("");
      setSubmitting(true);

      const result = await submitTaskProof(
        claim.id,
        proofFile,
        proofNote.trim() || undefined,
      );

      setClaim(result.claim);

      setSuccess(
        result.message ||
          "Your proof has been submitted successfully.",
      );

      setProofFile(null);
      setProofNote("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your proof.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 text-[#101828] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => router.push("/tasks")}
            className="text-xs font-black text-[#667085] transition hover:text-[#635bff]"
          >
            ← Back to marketplace
          </button>

          <button
            type="button"
            onClick={() => router.push("/tasks/history")}
            className="rounded-xl border border-[#e4e7ec] bg-white px-4 py-2.5 text-xs font-black text-[#344054] transition hover:border-[#635bff]/30 hover:text-[#635bff]"
          >
            Task history
          </button>
        </div>

        {/* ALERTS */}

        {error && (
          <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            {success}
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">

          {/* MAIN */}

          <section className="rounded-[30px] border border-[#eaecf0] bg-white p-6 shadow-[0_20px_60px_rgba(16,24,40,0.05)] sm:p-8 lg:p-10">

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-purple-50 px-3 py-1.5 text-[9px] font-black uppercase text-purple-700">
                {task.category}
              </span>

              <span
                className={`rounded-full px-3 py-1.5 text-[9px] font-black uppercase ${getStatusStyle(
                  claim.status,
                )}`}
              >
                {claim.status}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
              {task.title}
            </h1>

            <p className="mt-4 text-sm leading-7 text-[#667085]">
              {task.description}
            </p>

            {/* CLAIM TIMER */}

            {!isCompleted && !alreadySubmitted && (
              <div
                className={`mt-7 rounded-[24px] p-6 ${
                  expired
                    ? "bg-red-50"
                    : "bg-[#080b16]"
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p
                      className={`text-[9px] font-black uppercase tracking-[0.16em] ${
                        expired
                          ? "text-red-500"
                          : "text-white/40"
                      }`}
                    >
                      Claim expires in
                    </p>

                    <p
                      className={`mt-2 text-3xl font-black tracking-[-0.04em] ${
                        expired
                          ? "text-red-600"
                          : "text-white"
                      }`}
                    >
                      {expired
                        ? "Expired"
                        : remaining === Infinity
                          ? "No expiry"
                          : formatRemaining(remaining)}
                    </p>
                  </div>

                  <div
                    className={`rounded-2xl px-4 py-3 ${
                      expired
                        ? "bg-white text-red-600"
                        : "bg-white/10 text-white"
                    }`}
                  >
                    <p className="text-[9px] font-black uppercase tracking-wider opacity-50">
                      Reward
                    </p>

                    <p className="mt-1 text-sm font-black">
                      +{formatNaira(claim.reward)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* INSTRUCTIONS */}

            <div className="mt-8">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                Task instructions
              </p>

              <h2 className="mt-2 text-xl font-black">
                Complete the task
              </h2>

              <div className="mt-5 rounded-2xl border border-[#eaecf0] bg-[#fbfcfe] p-5">
                <p className="whitespace-pre-line text-sm leading-7 text-[#475467]">
                  {task.instructions ||
                    "Follow the task instructions carefully and complete every required step."}
                </p>
              </div>
            </div>

            {/* TASK URL */}

            {task.task_url && (
              <div className="mt-6">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                  Task destination
                </p>

                <a
                  href={task.task_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex min-h-12 items-center justify-between gap-4 rounded-xl border border-[#eaecf0] bg-white px-4 py-3 text-xs font-bold text-[#344054] transition hover:border-[#635bff]/30 hover:text-[#635bff]"
                >
                  <span className="truncate">
                    {task.task_url}
                  </span>

                  <span className="shrink-0">
                    Open ↗
                  </span>
                </a>
              </div>
            )}

            {/* PROOF SECTION */}

            <div className="mt-8">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                Proof submission
              </p>

              <h2 className="mt-2 text-xl font-black">
                Submit your proof
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#667085]">
                {task.proof_instructions ||
                  "Upload clear proof that you completed the task."}
              </p>

              {isRejected && claim.rejection_reason && (
                <div className="mt-5 rounded-2xl border border-red-100 bg-red-50 p-4">
                  <p className="text-[9px] font-black uppercase tracking-wider text-red-500">
                    Previous rejection
                  </p>

                  <p className="mt-2 text-xs leading-6 text-red-700">
                    {claim.rejection_reason}
                  </p>
                </div>
              )}

              {alreadySubmitted ? (
                <div className="mt-6 rounded-2xl border border-amber-100 bg-amber-50 p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-lg">
                      ⏳
                    </div>

                    <div>
                      <h3 className="text-sm font-black text-amber-800">
                        Proof submitted
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-amber-700">
                        Your proof has been submitted and
                        is waiting for review.
                      </p>

                      {claim.proof_submitted_at && (
                        <p className="mt-3 text-[10px] font-bold text-amber-600">
                          Submitted{" "}
                          {formatDate(
                            claim.proof_submitted_at,
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : isCompleted ? (
                <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
                  <h3 className="text-sm font-black text-emerald-800">
                    Task completed
                  </h3>

                  <p className="mt-1 text-xs text-emerald-700">
                    This task has already been completed.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-5">

                  {/* FILE */}

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-wider text-[#667085]">
                      Upload proof
                    </label>

                    <label
                      htmlFor="proof-file"
                      className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-7 text-center transition ${
                        canSubmit
                          ? "border-[#d0d5dd] bg-[#fbfcfe] hover:border-[#635bff]/50 hover:bg-[#635bff]/[0.02]"
                          : "cursor-not-allowed border-[#eaecf0] bg-[#f2f4f7]"
                      }`}
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#080b16] text-lg text-white">
                        ↑
                      </div>

                      <p className="mt-4 text-sm font-black text-[#344054]">
                        {proofFile
                          ? proofFile.name
                          : "Choose an image or video"}
                      </p>

                      <p className="mt-1 text-[10px] text-[#98a2b3]">
                        JPG, PNG, WEBP up to 10 MB · MP4,
                        WEBM, MOV up to 50 MB
                      </p>

                      {proofFile && (
                        <p className="mt-2 text-[10px] font-bold text-[#635bff]">
                          {(proofFile.size / 1024 / 1024).toFixed(
                            2,
                          )}{" "}
                          MB
                        </p>
                      )}
                    </label>

                    <input
                      id="proof-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                      disabled={!canSubmit}
                      className="hidden"
                      onChange={(event) => {
                        const file =
                          event.target.files?.[0] || null;

                        setError("");

                        if (!file) {
                          setProofFile(null);
                          return;
                        }

                        const allowedTypes = [
                          "image/jpeg",
                          "image/png",
                          "image/webp",
                          "video/mp4",
                          "video/webm",
                          "video/quicktime",
                        ];

                        if (!allowedTypes.includes(file.type)) {
                          setError(
                            "Only JPG, PNG, WEBP images and MP4, WEBM, MOV videos are allowed.",
                          );
                          event.target.value = "";
                          setProofFile(null);
                          return;
                        }

                        const isVideo =
                          file.type.startsWith("video/");

                        const maxSize = isVideo
                          ? 50 * 1024 * 1024
                          : 10 * 1024 * 1024;

                        if (file.size > maxSize) {
                          setError(
                            isVideo
                              ? "Video proof cannot exceed 50 MB."
                              : "Image proof cannot exceed 10 MB.",
                          );
                          event.target.value = "";
                          setProofFile(null);
                          return;
                        }

                        setProofFile(file);
                      }}
                    />
                  </div>

                  {/* NOTE */}

                  <div>
                    <label
                      htmlFor="proof-note"
                      className="text-[10px] font-black uppercase tracking-wider text-[#667085]"
                    >
                      Note
                    </label>

                    <textarea
                      id="proof-note"
                      value={proofNote}
                      onChange={(event) =>
                        setProofNote(event.target.value)
                      }
                      placeholder="Add any useful information for the reviewer..."
                      disabled={!canSubmit}
                      rows={4}
                      className="mt-2 w-full resize-none rounded-xl border border-[#d0d5dd] bg-white px-4 py-3 text-sm font-medium outline-none transition placeholder:text-[#98a2b3] focus:border-[#635bff] focus:ring-4 focus:ring-[#635bff]/10 disabled:bg-[#f2f4f7]"
                    />
                  </div>

                  {/* SUBMIT */}

                  <button
                    type="button"
                    disabled={
                      submitting ||
                      !canSubmit ||
                      !proofFile
                    }
                    onClick={handleSubmitProof}
                    className="flex h-12 w-full items-center justify-center rounded-xl bg-[#080b16] text-xs font-black text-white transition hover:bg-[#635bff] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {submitting
                      ? "Uploading proof..."
                      : expired
                        ? "Claim expired"
                        : "Submit proof →"}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* SIDEBAR */}

          <aside className="h-fit rounded-[30px] border border-[#eaecf0] bg-white p-6 shadow-[0_20px_60px_rgba(16,24,40,0.05)] lg:sticky lg:top-6">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
              Claim summary
            </p>

            <h2 className="mt-2 text-xl font-black">
              {task.title}
            </h2>

            <div className="mt-6 grid gap-3">
              <InfoCard
                label="Reward"
                value={formatNaira(claim.reward)}
              />

              <InfoCard
                label="Claim ID"
                value={`#${claim.id}`}
              />

              <InfoCard
                label="Status"
                value={claim.status}
              />

              <InfoCard
                label="Claimed"
                value={formatDate(claim.claimed_at)}
              />

              <InfoCard
                label="Expires"
                value={
                  claim.expires_at
                    ? formatDate(claim.expires_at)
                    : "No expiry"
                }
              />
            </div>

            <div className="mt-5 rounded-2xl bg-[#f8f9fc] p-4">
              <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
                Verification
              </p>

              <p className="mt-2 text-xs font-black text-[#344054]">
                {task.verification_type}
              </p>

              <p className="mt-1 text-[10px] leading-5 text-[#98a2b3]">
                {task.proof_required
                  ? "Proof is required before this task can be reviewed."
                  : "This task does not require proof."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push("/tasks")}
              className="mt-5 h-11 w-full rounded-xl border border-[#e4e7ec] bg-white text-xs font-black text-[#344054] transition hover:border-[#635bff]/30 hover:text-[#635bff]"
            >
              Browse more tasks
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}