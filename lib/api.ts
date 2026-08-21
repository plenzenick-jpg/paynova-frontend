const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export interface ApiError {
  detail?: string;
  message?: string;
}

export interface LoginUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active?: boolean;
  is_verified?: boolean;
}

export interface LoginResponse {
  message: string;
  access_token: string;
  token_type: string;
  user: LoginUser;
}

export interface RegisterUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
}

/**
 * Maximum amount of time a normal API request is
 * allowed to remain pending in the browser.
 */
const API_TIMEOUT_MS = 15_000;

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const controller = new AbortController();

  const timeout = window.setTimeout(() => {
    controller.abort();
  }, API_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });

    let data: unknown = null;

    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const errorData = data as ApiError | null;

      const rawMessage =
        errorData?.detail ||
        errorData?.message ||
        "";

      /*
       * Never expose different authentication messages such as:
       * "email does not exist" or "wrong password".
       *
       * This keeps authentication errors generic.
       */
      if (
        response.status === 401 ||
        endpoint === "/auth/login"
      ) {
        throw new Error("Incorrect email or password.");
      }

      throw new Error(
        rawMessage ||
          `Request failed with status ${response.status}`,
      );
    }

    return data as T;
  } catch (error) {
    if (
      error instanceof DOMException &&
      error.name === "AbortError"
    ) {
      throw new Error(
        "The request took too long. Please check your connection and try again.",
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to PayNova. Please check your connection and try again.",
      );
    }

    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  return request<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });
}

export function register(data: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  referral_code?: string;
}): Promise<RegisterUser> {
  return request<RegisterUser>("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      email: data.email.trim().toLowerCase(),
      password: data.password,
      first_name: data.first_name,
      last_name: data.last_name,
      referral_code: data.referral_code || null,
    }),
  });
}

export function forgotPassword(
  email: string,
): Promise<{ message: string }> {
  return request<{ message: string }>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
    }),
  });
}

export function resetPassword(data: {
  token: string;
  new_password: string;
  confirm_password: string;
}): Promise<{ message: string }> {
  return request<{ message: string }>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function changePassword(data: {
  token: string;
  current_password: string;
  new_password: string;
  confirm_password: string;
}): Promise<{ message: string }> {
  return request<{ message: string }>("/auth/change-password", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
    body: JSON.stringify({
      current_password: data.current_password,
      new_password: data.new_password,
      confirm_password: data.confirm_password,
    }),
  });
}

export { API_URL };

export interface DepositAccount {
  bank_name: string;
  account_name: string;
  account_number: string;
}

export interface Deposit {
  id: number;
  user_id: number;
  amount: string;
  status: string;
  reference: string;
  payment_reference: string | null;
  bank_name: string;
  account_name: string;
  account_number: string;
  admin_note: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateDepositRequest {
  amount: number;
}

export interface ConfirmDepositRequest {
  payment_reference: string;
}

import { getAccessToken } from "@/lib/auth";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

async function authenticatedRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
        ...(options.headers || {}),
      },
    },
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.detail ||
      data?.message ||
      "Something went wrong. Please try again.";

    throw new Error(message);
  }

  return data as T;
}

export async function getDepositAccount(): Promise<DepositAccount> {
  return authenticatedRequest<DepositAccount>(
    "/deposits/account",
  );
}

export async function createDeposit(
  amount: number,
): Promise<Deposit> {
  return authenticatedRequest<Deposit>(
    "/deposits/",
    {
      method: "POST",
      body: JSON.stringify({
        amount,
      }),
    },
  );
}

export async function confirmDeposit(
  depositId: number,
  paymentReference: string,
): Promise<Deposit> {
  return authenticatedRequest<Deposit>(
    `/deposits/${depositId}/confirm`,
    {
      method: "POST",
      body: JSON.stringify({
        payment_reference: paymentReference,
      }),
    },
  );
}

export async function getMyDeposits(): Promise<Deposit[]> {
  return authenticatedRequest<Deposit[]>(
    "/deposits/",
  );
}

export async function getMyDeposit(
  depositId: number,
): Promise<Deposit> {
  return authenticatedRequest<Deposit>(
    `/deposits/${depositId}`,
  );
}

export interface Withdrawal {
  id: number;
  user_id: number;
  withdrawal_account_id: number;
  balance_type: string;
  amount: string;
  status: string;
  reference: string;
  reviewed_by: number | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
}

export interface CreateWithdrawalRequest {
  amount: number;
  balance_type?: "MAIN" | "TASK" | "INVESTMENT";
}

export async function createWithdrawal(
  amount: number,
  balanceType: "MAIN" | "TASK" | "INVESTMENT" = "MAIN",
): Promise<Withdrawal> {
  return authenticatedRequest<Withdrawal>(
    "/withdrawals/",
    {
      method: "POST",
      body: JSON.stringify({
        amount,
        balance_type: balanceType,
      }),
    },
  );
}

export async function getMyWithdrawals(): Promise<Withdrawal[]> {
  return authenticatedRequest<Withdrawal[]>(
    "/withdrawals/",
  );
}

export async function getMyWithdrawal(
  withdrawalId: number,
): Promise<Withdrawal> {
  return authenticatedRequest<Withdrawal>(
    `/withdrawals/${withdrawalId}`,
  );
}

export interface WithdrawalAccount {
  id: number;
  account_name: string;
  account_number: string;
  bank_name: string;
  bank_code: string | null;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateWithdrawalAccountRequest {
  account_name: string;
  account_number: string;
  bank_name: string;
  bank_code?: string;
}

export interface UpdateWithdrawalAccountRequest {
  account_name?: string;
  account_number?: string;
  bank_name?: string;
  bank_code?: string;
}

export async function getWithdrawalAccount(): Promise<WithdrawalAccount | null> {
  return authenticatedRequest<WithdrawalAccount | null>(
    "/withdrawal-account/",
  );
}

export async function createWithdrawalAccount(
  data: CreateWithdrawalAccountRequest,
): Promise<WithdrawalAccount> {
  return authenticatedRequest<WithdrawalAccount>(
    "/withdrawal-account/",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
}

export async function updateWithdrawalAccount(
  data: UpdateWithdrawalAccountRequest,
): Promise<WithdrawalAccount> {
  return authenticatedRequest<WithdrawalAccount>(
    "/withdrawal-account/",
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
  );
}

export async function deleteWithdrawalAccount(): Promise<{
  message: string;
}> {
  return authenticatedRequest<{ message: string }>(
    "/withdrawal-account/",
    {
      method: "DELETE",
    },
  );
}

export interface InvestmentPlan {
  id: number;
  name: string;
  description: string | null;
  minimum_amount: string | number;
  maximum_amount: string | number;
  daily_profit: string | number;
  minimum_withdrawal: string | number;
  cycle_days: number;
  is_active: boolean;
  created_at: string;
}

export async function getInvestmentPlans(): Promise<
  InvestmentPlan[]
> {
  return authenticatedRequest<InvestmentPlan[]>(
    "/investment-plans/",
  );
}

export interface Investment {
  id: number;
  user_id: number;
  plan_id: number;
  amount: string | number;
  daily_profit: string | number;
  cycle_days: number;
  days_completed: number;
  total_profit: string | number;
  status: string;
  started_at: string;
  next_payout_at: string | null;
  completed_at: string | null;
}

export interface InvestmentPayout {
  id: number;
  investment_id: number;
  user_id: number;
  day_number: number;
  amount: string | number;
  paid_at: string;
}

export async function getMyInvestments(): Promise<
  Investment[]
> {
  return authenticatedRequest<Investment[]>(
    "/investments/",
  );
}

export async function getMyInvestment(
  investmentId: number,
): Promise<Investment> {
  return authenticatedRequest<Investment>(
    `/investments/${investmentId}`,
  );
}

export async function startInvestment(
  planId: number,
): Promise<Investment> {
  return authenticatedRequest<Investment>(
    `/investments/${planId}/start`,
    {
      method: "POST",
    },
  );
}

export async function getInvestmentPayouts(
  investmentId: number,
): Promise<InvestmentPayout[]> {
  return authenticatedRequest<InvestmentPayout[]>(
    `/investments/${investmentId}/payouts`,
  );
}

export interface Wallet {
  id: number;
  main_balance: string | number;
  task_balance: string | number;
  investment_balance: string | number;
  available_balance: string | number;
}

export interface WalletDashboard {
  main_balance: string | number;
  task_balance: string | number;
  investment_balance: string | number;
  total_balance: string | number;
  available_balance: string | number;
  pending_deposits: number;
  pending_withdrawals: number;
}

export interface Transaction {
  id: number;
  user_id: number;
  transaction_type: string;
  amount: string | number;
  balance_before: string | number;
  balance_after: string | number;
  status: string;
  created_at?: string;
  description?: string;
  reference?: string;
}

export async function getWallet(): Promise<Wallet> {
  return authenticatedRequest<Wallet>("/wallet/");
}

export async function getWalletDashboard(): Promise<WalletDashboard> {
  return authenticatedRequest<WalletDashboard>(
    "/wallet/dashboard",
  );
}

export async function getTransactions(): Promise<Transaction[]> {
  return authenticatedRequest<Transaction[]>(
    "/transactions",
  );
}

// ============================================================
// TASK WALLET TYPES
// ============================================================

export interface Task {
  id: number;
  title: string;
  description: string;
  category: string;
  tier: string;

  access_price: string | number;
  reward: string | number;

  verification_type: string;

  proof_required: boolean;
  proof_instructions: string | null;

  task_url: string | null;
  instructions: string | null;

  is_active: boolean;

  max_completions: number | null;
  completion_count: number;

  claim_duration_minutes: number;
  allow_repeat: boolean;

  created_at: string;
}

export interface TaskClaim {
  id: number;
  user_id: number;
  task_id: number;

  status: string;

  reward: string | number;
  reward_paid: boolean;

  claimed_at: string;
  expires_at: string | null;

  proof_submitted_at: string | null;

  reviewed_at: string | null;
  rejection_reason: string | null;

  completed_at: string | null;
  verified_at: string | null;

  created_at: string;
  updated_at: string;
}

export interface TaskMarketplace {
  is_open: boolean;

  opens_at: string;
  closes_at: string;
  timezone: string;
  current_time: string;

  completed_today: number;
  daily_limit: number;

  tasks: Task[];
}

export interface TaskHistoryItem {
  claim_id: number;

  task_id: number;
  task_title: string;

  category: string;

  reward: string | number;

  status: string;

  reward_paid: boolean;

  claimed_at: string;
  expires_at: string | null;

  proof_submitted_at: string | null;

  completed_at: string | null;

  reviewed_at: string | null;

  rejection_reason: string | null;

  proof_type: string | null;
  proof_url: string | null;
}

export interface TaskHistoryResponse {
  items: TaskHistoryItem[];
  total: number;
}

// ============================================================
// TASK WALLET API
// ============================================================

export async function getTasks(): Promise<TaskMarketplace> {
  return authenticatedRequest<TaskMarketplace>(
    "/tasks/",
  );
}

export async function getTask(
  taskId: number,
): Promise<Task> {
  return authenticatedRequest<Task>(
    `/tasks/${taskId}`,
  );
}

export async function claimTask(
  taskId: number,
): Promise<TaskClaim> {
  return authenticatedRequest<TaskClaim>(
    `/tasks/${taskId}/claim`,
    {
      method: "POST",
    },
  );
}

export async function getTaskHistory(): Promise<TaskHistoryResponse> {
  return authenticatedRequest<TaskHistoryResponse>(
    "/tasks/history",
  );
}

// ============================================================
// TASK PROOF
// ============================================================

export interface TaskProof {
  id: number;

  claim_id: number;
  user_id: number;
  task_id: number;

  proof_type: string;

  file_url: string;
  file_name: string | null;
  mime_type: string | null;
  file_size: number | null;

  note: string | null;

  status: string;
  rejection_reason: string | null;

  reviewed_at: string | null;

  created_at: string;
  updated_at: string;
}

export interface TaskProofSubmissionResponse {
  message: string;
  proof: TaskProof;
  claim: TaskClaim;
}

export async function submitTaskProof(
  claimId: number,
  file: File,
  note?: string,
): Promise<TaskProofSubmissionResponse> {
  const token = getAccessToken();

  const formData = new FormData();

  formData.append(
    "file",
    file,
  );

  if (note?.trim()) {
    formData.append(
      "note",
      note.trim(),
    );
  }

  const response = await fetch(
    `${API_BASE_URL}/tasks/claims/${claimId}/proof`,
    {
      method: "POST",

      headers: {
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
      },

      body: formData,
    },
  );

  const data = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const message =
      data?.detail?.message ||
      data?.detail ||
      data?.message ||
      "Unable to submit proof.";

    throw new Error(message);
  }

  return data as TaskProofSubmissionResponse;
}
// ============================================================
// REFERRAL SYSTEM
// ============================================================

export interface ReferralCodeResponse {
  referral_code: string;
  referral_link: string;
}

export interface ReferralSummary {
  total_referrals: number;
  pending_referrals: number;
  qualified_referrals: number;
  rewarded_referrals: number;
  total_rewards: string | number;
}

export interface Referral {
  id: number;
  referred_user_id: number;
  referral_code: string;
  status: string;
  reward_amount: string | number;
  reward_paid: boolean;
  qualifying_amount: string | number | null;
  qualified_at: string | null;
  rewarded_at: string | null;
  created_at: string;
}

// ============================================================
// GET MY REFERRAL CODE
// ============================================================

export async function getReferralCode(): Promise<ReferralCodeResponse> {
  return authenticatedRequest<ReferralCodeResponse>(
    "/referrals/code",
  );
}

// ============================================================
// GET REFERRAL SUMMARY
// ============================================================

export async function getReferralSummary(): Promise<ReferralSummary> {
  return authenticatedRequest<ReferralSummary>(
    "/referrals/summary",
  );
}

// ============================================================
// GET MY REFERRALS
// ============================================================

export async function getMyReferrals(): Promise<Referral[]> {
  return authenticatedRequest<Referral[]>(
    "/referrals",
  );
}

// ============================================================
// NOTIFICATIONS
// ============================================================

export interface Notification {
  id: number;
  user_id: number;

  type: string;

  title: string;
  message: string;

  reference_type: string | null;
  reference_id: number | null;

  is_read: boolean;

  created_at: string;
}

export interface NotificationUnreadCountResponse {
  unread_count: number;
}

export interface NotificationMarkAllReadResponse {
  message: string;
  updated: number;
}

export interface NotificationDeleteResponse {
  message: string;
}

export async function getNotifications(
  limit: number = 50,
  offset: number = 0,
): Promise<Notification[]> {
  return authenticatedRequest<Notification[]>(
    `/notifications?limit=${limit}&offset=${offset}`,
  );
}

export async function getUnreadNotificationCount(): Promise<number> {
  const response =
    await authenticatedRequest<NotificationUnreadCountResponse>(
      "/notifications/unread-count",
    );

  return response.unread_count;
}

export async function markNotificationAsRead(
  notificationId: number,
): Promise<Notification> {
  return authenticatedRequest<Notification>(
    `/notifications/${notificationId}/read`,
    {
      method: "PATCH",
    },
  );
}

export async function markAllNotificationsAsRead(): Promise<NotificationMarkAllReadResponse> {
  return authenticatedRequest<NotificationMarkAllReadResponse>(
    "/notifications/read-all",
    {
      method: "PATCH",
    },
  );
}

export async function deleteNotification(
  notificationId: number,
): Promise<NotificationDeleteResponse> {
  return authenticatedRequest<NotificationDeleteResponse>(
    `/notifications/${notificationId}`,
    {
      method: "DELETE",
    },
  );
}

export async function deleteReadNotifications(): Promise<NotificationDeleteResponse> {
  return authenticatedRequest<NotificationDeleteResponse>(
    "/notifications/read",
    {
      method: "DELETE",
    },
  );
}