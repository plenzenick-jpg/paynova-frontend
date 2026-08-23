import { getAccessToken } from "@/lib/auth";

// ============================================================
// API CONFIGURATION
// ============================================================

const DEFAULT_API_URL = "http://127.0.0.1:8000";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL
).replace(/\/+$/, "");

const API_TIMEOUT_MS = 15_000;

// ============================================================
// COMMON TYPES
// ============================================================

export interface ApiError {
  detail?: unknown;
  message?: unknown;
  error?: unknown;
  errors?: unknown;
}

export interface ApiMessage {
  message: string;
}

// ============================================================
// ERROR HANDLING
// ============================================================

function extractErrorMessage(data: unknown): string {
  if (!data) {
    return "Something went wrong. Please try again.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (typeof data === "object") {
    const error = data as ApiError;

    if (typeof error.detail === "string") {
      return error.detail;
    }

    if (typeof error.message === "string") {
      return error.message;
    }

    if (typeof error.error === "string") {
      return error.error;
    }

    if (Array.isArray(error.detail)) {
      const messages = error.detail
        .map((item) => {
          if (
            item &&
            typeof item === "object" &&
            "msg" in item &&
            typeof item.msg === "string"
          ) {
            return item.msg;
          }

          return typeof item === "string"
            ? item
            : null;
        })
        .filter(Boolean);

      if (messages.length > 0) {
        return messages.join(". ");
      }
    }

    try {
      const serialized = JSON.stringify(data);

      if (serialized && serialized !== "{}") {
        return serialized;
      }
    } catch {
      // Ignore serialization errors.
    }
  }

  return "Something went wrong. Please try again.";
}

// ============================================================
// RESPONSE PARSER
// ============================================================

async function parseResponse(
  response: Response,
): Promise<unknown> {
  const contentType =
    response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json().catch(() => null);
  }

  const text = await response.text().catch(() => "");

  return text || null;
}

// ============================================================
// CORE REQUEST
// ============================================================

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  authenticated = false,
): Promise<T> {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, API_TIMEOUT_MS);

  const token = authenticated
    ? getAccessToken()
    : null;

  const headers = new Headers(
    options.headers,
  );

  if (!headers.has("Accept")) {
    headers.set(
      "Accept",
      "application/json",
    );
  }

  if (!(options.body instanceof FormData)) {
    if (!headers.has("Content-Type")) {
      headers.set(
        "Content-Type",
        "application/json",
      );
    }
  }

  if (
    token &&
    !headers.has("Authorization")
  ) {
    headers.set(
      "Authorization",
      `Bearer ${token}`,
    );
  }

  try {
    const response = await fetch(
      `${API_URL}${endpoint}`,
      {
        ...options,
        headers,
        signal: controller.signal,
      },
    );

    const data = await parseResponse(response);

    if (!response.ok) {
      if (
        response.status === 401 &&
        endpoint === "/auth/login"
      ) {
        throw new Error(
          "Incorrect email or password.",
        );
      }

      if (
        response.status === 401 &&
        authenticated
      ) {
        throw new Error(
          "Your session has expired. Please log in again.",
        );
      }

      throw new Error(
        extractErrorMessage(data),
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

    if (error instanceof Error) {
      throw error;
    }

    throw new Error(
      "Something went wrong. Please try again.",
    );
  } finally {
    clearTimeout(timeout);
  }
}

// ============================================================
// AUTHENTICATED REQUEST
// ============================================================

async function authenticatedRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  return request<T>(
    endpoint,
    options,
    true,
  );
}

// ============================================================
// AUTH
// ============================================================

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

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  return request<LoginResponse>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    },
  );
}

export async function register(
  data: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    referral_code?: string;
  },
): Promise<RegisterUser> {
  return request<RegisterUser>(
    "/auth/register",
    {
      method: "POST",
      body: JSON.stringify({
        email: data.email
          .trim()
          .toLowerCase(),
        password: data.password,
        first_name: data.first_name.trim(),
        last_name: data.last_name.trim(),
        referral_code:
          data.referral_code?.trim() || null,
      }),
    },
  );
}

export async function forgotPassword(
  email: string,
): Promise<ApiMessage> {
  return request<ApiMessage>(
    "/auth/forgot-password",
    {
      method: "POST",
      body: JSON.stringify({
        email: email
          .trim()
          .toLowerCase(),
      }),
    },
  );
}

export async function resetPassword(
  data: {
    token: string;
    new_password: string;
    confirm_password: string;
  },
): Promise<ApiMessage> {
  return request<ApiMessage>(
    "/auth/reset-password",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
}

export async function changePassword(
  data: {
    token: string;
    current_password: string;
    new_password: string;
    confirm_password: string;
  },
): Promise<ApiMessage> {
  return request<ApiMessage>(
    "/auth/change-password",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${data.token}`,
      },
      body: JSON.stringify({
        current_password:
          data.current_password,
        new_password:
          data.new_password,
        confirm_password:
          data.confirm_password,
      }),
    },
  );
}

// ============================================================
// PROFILE / USER SETTINGS
// ============================================================

export interface Profile {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  telegram_username: string | null;
  telegram_connected: boolean;
  is_verified: boolean;
}

export interface ProfileUpdateRequest {
  first_name: string;
  last_name: string;
}

export interface ProfileUpdateResponse {
  message: string;
  profile: Profile;
}

export interface EmailChangeRequest {
  new_email: string;
}

export interface EmailChangeVerifyRequest {
  token: string;
}

export interface EmailChangeResponse {
  message: string;
}

export async function getMyProfile(): Promise<Profile> {
  return authenticatedRequest<Profile>(
    "/profile",
  );
}

export async function updateMyProfile(
  data: ProfileUpdateRequest,
): Promise<ProfileUpdateResponse> {
  return authenticatedRequest<ProfileUpdateResponse>(
    "/profile",
    {
      method: "PUT",
      body: JSON.stringify({
        first_name:
          data.first_name.trim(),
        last_name:
          data.last_name.trim(),
      }),
    },
  );
}

export async function requestEmailChange(
  newEmail: string,
): Promise<EmailChangeResponse> {
  return authenticatedRequest<EmailChangeResponse>(
    "/profile/email/change",
    {
      method: "POST",
      body: JSON.stringify({
        new_email: newEmail
          .trim()
          .toLowerCase(),
      }),
    },
  );
}

export async function verifyEmailChange(
  token: string,
): Promise<EmailChangeResponse> {
  return authenticatedRequest<EmailChangeResponse>(
    "/profile/email/verify",
    {
      method: "POST",
      body: JSON.stringify({
        token: token.trim(),
      }),
    },
  );
}

// ============================================================
// USER PASSWORD
// ============================================================

export interface ChangeMyPasswordRequest {
  current_password: string;
  new_password: string;
  confirm_password?: string;
}

export async function changeMyPassword(
  data: ChangeMyPasswordRequest,
): Promise<ApiMessage> {
  return authenticatedRequest<ApiMessage>(
    "/auth/change-password",
    {
      method: "POST",
      body: JSON.stringify({
        current_password:
          data.current_password,
        new_password:
          data.new_password,
        ...(data.confirm_password
          ? {
              confirm_password:
                data.confirm_password,
            }
          : {}),
      }),
    },
  );
}

// ============================================================
// USER NOTIFICATION PREFERENCES
// ============================================================

export interface NotificationPreferences {
  emailNotifications: boolean;
  transactionAlerts: boolean;
  securityAlerts: boolean;
  taskNotifications: boolean;
}

export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  return authenticatedRequest<NotificationPreferences>(
    "/settings/notifications",
  );
}

export async function updateNotificationPreferences(
  data: NotificationPreferences,
): Promise<NotificationPreferences> {
  return authenticatedRequest<NotificationPreferences>(
    "/settings/notifications",
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
  );
}

// ============================================================
// DEPOSITS
// ============================================================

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
        payment_reference:
          paymentReference.trim(),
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

// ============================================================
// WITHDRAWALS
// ============================================================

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
  balance_type?:
    | "MAIN"
    | "TASK"
    | "INVESTMENT";
}

export async function createWithdrawal(
  amount: number,
  balanceType:
    | "MAIN"
    | "TASK"
    | "INVESTMENT" = "MAIN",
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

// ============================================================
// USER WITHDRAWAL ACCOUNT
// ============================================================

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
  bank_code?: string | null;
}

export interface UpdateWithdrawalAccountRequest {
  account_name?: string;
  account_number?: string;
  bank_name?: string;
  bank_code?: string | null;
}

export async function getWithdrawalAccount(): Promise<
  WithdrawalAccount | null
> {
  return authenticatedRequest<
    WithdrawalAccount | null
  >(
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
      body: JSON.stringify({
        account_name:
          data.account_name.trim(),
        account_number:
          data.account_number.trim(),
        bank_name:
          data.bank_name.trim(),
        bank_code:
          data.bank_code?.trim() || null,
      }),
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
      body: JSON.stringify({
        ...(data.account_name !== undefined
          ? {
              account_name:
                data.account_name.trim(),
            }
          : {}),
        ...(data.account_number !== undefined
          ? {
              account_number:
                data.account_number.trim(),
            }
          : {}),
        ...(data.bank_name !== undefined
          ? {
              bank_name:
                data.bank_name.trim(),
            }
          : {}),
        ...(data.bank_code !== undefined
          ? {
              bank_code:
                data.bank_code?.trim() ||
                null,
            }
          : {}),
      }),
    },
  );
}

export async function deleteWithdrawalAccount(): Promise<ApiMessage> {
  return authenticatedRequest<ApiMessage>(
    "/withdrawal-account/",
    {
      method: "DELETE",
    },
  );
}

// ============================================================
// INVESTMENTS
// ============================================================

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
  return authenticatedRequest<
    InvestmentPlan[]
  >("/investment-plans/");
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
  return authenticatedRequest<
    InvestmentPayout[]
  >(
    `/investments/${investmentId}/payouts`,
  );
}

// ============================================================
// WALLET
// ============================================================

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

export async function getWallet(): Promise<Wallet> {
  return authenticatedRequest<Wallet>(
    "/wallet/",
  );
}

export async function getWalletDashboard(): Promise<WalletDashboard> {
  return authenticatedRequest<WalletDashboard>(
    "/wallet/dashboard",
  );
}

// ============================================================
// TRANSACTIONS
// ============================================================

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

export async function getTransactions(): Promise<
  Transaction[]
> {
  return authenticatedRequest<Transaction[]>(
    "/transactions",
  );
}

// ============================================================
// TASK ACCESS
// ============================================================

export interface TaskAccessPlan {
  id: number;
  name: string;
  tier: string;
  price: string | number;
  description: string | null;
  duration_days: number;
  is_active: boolean;
  created_at: string;
}

export interface UserTaskAccess {
  id: number;
  user_id: number;
  task_access_plan_id: number;
  amount_paid: string | number;
  payment_reference: string | null;
  is_active: boolean;
  activated_at: string | null;
  expires_at: string | null;
  created_at: string;
}

export interface TaskAccessPurchaseResponse {
  message: string;
  access: UserTaskAccess;
}

export async function getTaskAccessPlans(): Promise<
  TaskAccessPlan[]
> {
  const response =
    await request<TaskAccessPlan[]>(
      "/task-access/plans",
    );

  if (!Array.isArray(response)) {
    throw new Error(
      "The task access service returned an invalid plans response.",
    );
  }

  return response;
}

export async function getMyTaskAccess(): Promise<
  UserTaskAccess | null
> {
  try {
    return await authenticatedRequest<UserTaskAccess>(
      "/task-access/me",
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message
        .toLowerCase()
        .includes("active task access")
    ) {
      return null;
    }

    throw error;
  }
}

export async function purchaseTaskAccess(
  planId: number,
): Promise<TaskAccessPurchaseResponse> {
  return authenticatedRequest<TaskAccessPurchaseResponse>(
    "/task-access/purchase",
    {
      method: "POST",
      body: JSON.stringify({
        plan_id: planId,
      }),
    },
  );
}

// ============================================================
// TASK WALLET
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
  verification_target?: string | null;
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

export async function getTasks(): Promise<TaskMarketplace> {
  const response =
    await authenticatedRequest<TaskMarketplace>(
      "/tasks/",
    );

  if (
    !response ||
    typeof response !== "object"
  ) {
    throw new Error(
      "The task service returned an invalid response.",
    );
  }

  return {
    ...response,
    tasks: Array.isArray(response.tasks)
      ? response.tasks
      : [],
  };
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

export async function getTaskHistory(): Promise<
  TaskHistoryResponse
> {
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

  return authenticatedRequest<TaskProofSubmissionResponse>(
    `/tasks/claims/${claimId}/proof`,
    {
      method: "POST",
      body: formData,
    },
  );
}

// ============================================================
// REFERRALS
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

export async function getReferralCode(): Promise<
  ReferralCodeResponse
> {
  return authenticatedRequest<ReferralCodeResponse>(
    "/referrals/code",
  );
}

export async function getReferralSummary(): Promise<
  ReferralSummary
> {
  return authenticatedRequest<ReferralSummary>(
    "/referrals/summary",
  );
}

export async function getMyReferrals(): Promise<
  Referral[]
> {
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
  limit = 50,
  offset = 0,
): Promise<Notification[]> {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  return authenticatedRequest<Notification[]>(
    `/notifications?${params.toString()}`,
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

export async function markAllNotificationsAsRead(): Promise<
  NotificationMarkAllReadResponse
> {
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

export async function deleteReadNotifications(): Promise<
  NotificationDeleteResponse
> {
  return authenticatedRequest<NotificationDeleteResponse>(
    "/notifications/read",
    {
      method: "DELETE",
    },
  );
}

// ============================================================
// SUPPORT
// ============================================================

export interface SupportTicket {
  id: number;
  user_id: number;
  category: string;
  subject: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
}

export interface SupportMessage {
  id: number;
  ticket_id: number;
  sender_id: number;
  sender_role: string;
  message: string;
  created_at: string;
}

export interface SupportTicketDetail
  extends SupportTicket {
  assigned_to: number | null;
  message: string;
  resolved_at: string | null;
  closed_at: string | null;
  messages: SupportMessage[];
}

export interface CreateSupportTicketRequest {
  category: string;
  subject: string;
  message: string;
}

export interface SupportTicketReplyRequest {
  message: string;
}

export async function createSupportTicket(
  data: CreateSupportTicketRequest,
): Promise<SupportTicket> {
  return authenticatedRequest<SupportTicket>(
    "/support/tickets",
    {
      method: "POST",
      body: JSON.stringify({
        category: data.category,
        subject: data.subject.trim(),
        message: data.message.trim(),
      }),
    },
  );
}

export async function getMySupportTickets(): Promise<
  SupportTicket[]
> {
  return authenticatedRequest<SupportTicket[]>(
    "/support/tickets",
  );
}

export async function getMySupportTicket(
  ticketId: number,
): Promise<SupportTicketDetail> {
  return authenticatedRequest<SupportTicketDetail>(
    `/support/tickets/${ticketId}`,
  );
}

export async function replyToSupportTicket(
  ticketId: number,
  message: string,
): Promise<SupportMessage> {
  return authenticatedRequest<SupportMessage>(
    `/support/tickets/${ticketId}/reply`,
    {
      method: "POST",
      body: JSON.stringify({
        message: message.trim(),
      }),
    },
  );
}

// ============================================================
// ADMIN SYSTEM SETTINGS
// ============================================================

export type SystemSettings = {
  id: number;
  site_name: string;
  support_email: string | null;
  support_phone: string | null;
  maintenance: boolean;
  maintenance_message: string | null;
  registration_enabled: boolean;
  email_verification_required: boolean;
  deposit_account_active: boolean;
  deposit_bank_name: string | null;
  deposit_account_name: string | null;
  deposit_account_number: string | null;
  deposits_enabled: boolean;
  withdrawals_enabled: boolean;
  minimum_withdrawal: number;
  created_at: string;
  updated_at: string;
};

export type SystemSettingsUpdateRequest = {
  site_name?: string;
  support_email?: string | null;
  support_phone?: string | null;
  maintenance?: boolean;
  maintenance_message?: string | null;
  registration_enabled?: boolean;
  email_verification_required?: boolean;
  deposit_account_active?: boolean;
  deposit_bank_name?: string | null;
  deposit_account_name?: string | null;
  deposit_account_number?: string | null;
  deposits_enabled?: boolean;
  withdrawals_enabled?: boolean;
  minimum_withdrawal?: number;
};

export async function getAdminSystemSettings(): Promise<SystemSettings> {
  return authenticatedRequest<SystemSettings>(
    "/admin/settings",
  );
}

export async function updateAdminSystemSettings(
  data: SystemSettingsUpdateRequest,
): Promise<SystemSettings> {
  return authenticatedRequest<SystemSettings>(
    "/admin/settings",
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
  );
}

// ============================================================
// ADMIN DASHBOARD
// ============================================================

export interface AdminDashboardStats {
  total_users: number;
  active_users: number;
  inactive_users: number;

  total_wallet_balance: number;
  total_task_balance: number;
  total_investment_balance: number;

  total_deposits: number;
  pending_deposits: number;
  approved_deposits: number;
  rejected_deposits: number;
  total_deposit_amount: number;

  total_withdrawals: number;
  pending_withdrawals: number;
  approved_withdrawals: number;
  completed_withdrawals: number;
  rejected_withdrawals: number;
  total_withdrawal_amount: number;

  total_investments: number;
  active_investments: number;
  completed_investments: number;

  total_tasks: number;
  active_tasks: number;
  pending_task_submissions: number;

  pending_actions: number;
}

export async function getAdminDashboard(): Promise<AdminDashboardStats> {
  return authenticatedRequest<AdminDashboardStats>(
    "/admin/dashboard",
  );
}

// ============================================================
// ADMIN USERS
// ============================================================

export interface AdminUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at?: string;
}

export interface AdminWallet {
  id: number;
  user_id: number;
  main_balance: number;
  task_balance: number;
  investment_balance: number;
  available_balance: number;
}

export interface AdminUserDetails {
  user: AdminUser;
  wallet: AdminWallet | null;
}

export async function getAdminUsers(
  search?: string,
): Promise<AdminUser[]> {
  const query = search?.trim()
    ? `?search=${encodeURIComponent(
        search.trim(),
      )}`
    : "";

  return authenticatedRequest<AdminUser[]>(
    `/admin/users${query}`,
  );
}

export async function getAdminUser(
  userId: number,
): Promise<AdminUserDetails> {
  return authenticatedRequest<AdminUserDetails>(
    `/admin/users/${userId}`,
  );
}

export async function activateAdminUser(
  userId: number,
): Promise<AdminUser> {
  return authenticatedRequest<AdminUser>(
    `/admin/users/${userId}/activate`,
    {
      method: "POST",
    },
  );
}

export async function deactivateAdminUser(
  userId: number,
): Promise<AdminUser> {
  return authenticatedRequest<AdminUser>(
    `/admin/users/${userId}/deactivate`,
    {
      method: "POST",
    },
  );
}

// ============================================================
// ADMIN DEPOSITS
// ============================================================

export type AdminDeposit = Deposit & {
  user?: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
  } | null;

  reviewed_by?: number | null;
};

export async function getAdminDeposits(): Promise<AdminDeposit[]> {
  return authenticatedRequest<AdminDeposit[]>(
    "/admin/deposits",
  );
}

export async function approveAdminDeposit(
  depositId: number,
): Promise<AdminDeposit> {
  return authenticatedRequest<AdminDeposit>(
    `/admin/deposits/${depositId}/approve`,
    {
      method: "PATCH",
    },
  );
}

export async function rejectAdminDeposit(
  depositId: number,
  reason: string,
): Promise<AdminDeposit> {
  return authenticatedRequest<AdminDeposit>(
    `/admin/deposits/${depositId}/reject`,
    {
      method: "PATCH",
      body: JSON.stringify({
        reason: reason.trim(),
      }),
    },
  );
}

// ============================================================
// ADMIN WITHDRAWALS
// ============================================================

export type AdminWithdrawal = Withdrawal & {
  processed_by?: number | null;
  processed_at?: string | null;

  user?: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
  } | null;

  withdrawal_account?: {
    id: number;
    bank_name?: string;
    account_name?: string;
    account_number?: string;
  } | null;
};

export async function getAdminWithdrawals(): Promise<
  AdminWithdrawal[]
> {
  return authenticatedRequest<AdminWithdrawal[]>(
    "/admin/withdrawals",
  );
}

export async function approveAdminWithdrawal(
  withdrawalId: number,
): Promise<AdminWithdrawal> {
  return authenticatedRequest<AdminWithdrawal>(
    `/admin/withdrawals/${withdrawalId}/approve`,
    {
      method: "PATCH",
    },
  );
}

export async function rejectAdminWithdrawal(
  withdrawalId: number,
  reason: string,
): Promise<AdminWithdrawal> {
  return authenticatedRequest<AdminWithdrawal>(
    `/admin/withdrawals/${withdrawalId}/reject`,
    {
      method: "PATCH",
      body: JSON.stringify({
        reason: reason.trim(),
      }),
    },
  );
}

export async function completeAdminWithdrawal(
  withdrawalId: number,
): Promise<AdminWithdrawal> {
  return authenticatedRequest<AdminWithdrawal>(
    `/admin/withdrawals/${withdrawalId}/complete`,
    {
      method: "PATCH",
    },
  );
}

// ============================================================
// ADMIN WALLET
// ============================================================

export type AdminWalletAdjustmentType =
  | "credit"
  | "debit";

export type AdminBalanceType =
  | "MAIN"
  | "TASK"
  | "INVESTMENT";

export interface AdminWalletAdjustmentRequest {
  amount: number;
  balance_type: AdminBalanceType;
  reason: string;
}

export async function getAdminWallet(
  userId: number,
): Promise<AdminWallet> {
  return authenticatedRequest<AdminWallet>(
    `/admin/wallets/${userId}`,
  );
}

export async function creditAdminWallet(
  userId: number,
  data: AdminWalletAdjustmentRequest,
): Promise<AdminWallet> {
  return authenticatedRequest<AdminWallet>(
    `/admin/wallets/${userId}/credit`,
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
}

export async function debitAdminWallet(
  userId: number,
  data: AdminWalletAdjustmentRequest,
): Promise<AdminWallet> {
  return authenticatedRequest<AdminWallet>(
    `/admin/wallets/${userId}/debit`,
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
}

// ============================================================
// ADMIN TASKS
// ============================================================

export type AdminTask = {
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
  verification_target: string | null;
  task_url: string | null;
  instructions: string | null;
  is_active: boolean;
  max_completions: number | null;
  completion_count: number;
  claim_duration_minutes: number;
  allow_repeat: boolean;
  created_at: string;
  updated_at: string;
};

export type AdminTaskCreateRequest = {
  title: string;
  description: string;
  category: string;
  tier: string;
  access_price: number;
  reward: number;
  verification_type: string;
  proof_required: boolean;
  proof_instructions: string | null;
  verification_target: string | null;
  task_url: string | null;
  instructions: string | null;
  is_active: boolean;
  max_completions: number | null;
  claim_duration_minutes: number;
  allow_repeat: boolean;
};

export type AdminTaskUpdateRequest =
  Partial<AdminTaskCreateRequest>;

export async function getAdminTasks(): Promise<AdminTask[]> {
  return authenticatedRequest<AdminTask[]>(
    "/admin/tasks",
  );
}

export async function getAdminTask(
  taskId: number,
): Promise<AdminTask> {
  return authenticatedRequest<AdminTask>(
    `/admin/tasks/${taskId}`,
  );
}

export async function createAdminTask(
  data: AdminTaskCreateRequest,
): Promise<AdminTask> {
  return authenticatedRequest<AdminTask>(
    "/admin/tasks",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
}

export async function updateAdminTask(
  taskId: number,
  data: AdminTaskUpdateRequest,
): Promise<AdminTask> {
  return authenticatedRequest<AdminTask>(
    `/admin/tasks/${taskId}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
  );
}

export async function setAdminTaskStatus(
  taskId: number,
  isActive: boolean,
): Promise<AdminTask> {
  return authenticatedRequest<AdminTask>(
    `/admin/tasks/${taskId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({
        is_active: isActive,
      }),
    },
  );
}

// ============================================================
// ADMIN INVESTMENT MANAGEMENT
// ============================================================

export interface AdminInvestmentPlan {
  id: number;
  name: string;
  description: string | null;
  minimum_amount: string | number;
  maximum_amount:
    | string
    | number
    | null;
  daily_profit: string | number;
  minimum_withdrawal: string | number;
  cycle_days: number;
  is_active: boolean;
  created_at: string;
}

export interface AdminInvestmentPlanCreateRequest {
  name: string;
  description: string | null;
  minimum_amount: number;
  maximum_amount: number | null;
  daily_profit: number;
  minimum_withdrawal: number;
  cycle_days: number;
  is_active: boolean;
}

export type AdminInvestmentPlanUpdateRequest =
  Partial<AdminInvestmentPlanCreateRequest>;

export async function getAdminInvestmentPlans(): Promise<
  AdminInvestmentPlan[]
> {
  return authenticatedRequest<
    AdminInvestmentPlan[]
  >(
    "/admin/investment-plans",
  );
}

export async function getAdminInvestmentPlan(
  planId: number,
): Promise<AdminInvestmentPlan> {
  return authenticatedRequest<AdminInvestmentPlan>(
    `/admin/investment-plans/${planId}`,
  );
}

export async function createAdminInvestmentPlan(
  data: AdminInvestmentPlanCreateRequest,
): Promise<AdminInvestmentPlan> {
  return authenticatedRequest<AdminInvestmentPlan>(
    "/admin/investment-plans",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
}

export async function updateAdminInvestmentPlan(
  planId: number,
  data: AdminInvestmentPlanUpdateRequest,
): Promise<AdminInvestmentPlan> {
  return authenticatedRequest<AdminInvestmentPlan>(
    `/admin/investment-plans/${planId}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
  );
}

export async function setAdminInvestmentPlanStatus(
  planId: number,
  isActive: boolean,
): Promise<AdminInvestmentPlan> {
  return authenticatedRequest<AdminInvestmentPlan>(
    `/admin/investment-plans/${planId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({
        is_active: isActive,
      }),
    },
  );
}

// ============================================================
// ADMIN SUPPORT
// ============================================================

export interface AdminSupportTicket
  extends SupportTicket {}

export interface AdminSupportTicketDetail
  extends SupportTicketDetail {}

export interface SupportTicketStatusRequest {
  status:
    | "OPEN"
    | "IN_PROGRESS"
    | "RESOLVED"
    | "CLOSED";
}

export interface SupportTicketPriorityRequest {
  priority:
    | "LOW"
    | "NORMAL"
    | "HIGH"
    | "URGENT";
}

export async function getAdminSupportTickets(
  params?: {
    status?: string;
    category?: string;
    priority?: string;
  },
): Promise<AdminSupportTicket[]> {
  const searchParams =
    new URLSearchParams();

  if (params?.status) {
    searchParams.set(
      "status",
      params.status,
    );
  }

  if (params?.category) {
    searchParams.set(
      "category",
      params.category,
    );
  }

  if (params?.priority) {
    searchParams.set(
      "priority",
      params.priority,
    );
  }

  const query =
    searchParams.toString();

  return authenticatedRequest<
    AdminSupportTicket[]
  >(
    `/admin/support/tickets${
      query ? `?${query}` : ""
    }`,
  );
}

export async function getAdminSupportTicket(
  ticketId: number,
): Promise<AdminSupportTicketDetail> {
  return authenticatedRequest<AdminSupportTicketDetail>(
    `/admin/support/tickets/${ticketId}`,
  );
}

export async function replyToAdminSupportTicket(
  ticketId: number,
  message: string,
): Promise<SupportMessage> {
  return authenticatedRequest<SupportMessage>(
    `/admin/support/tickets/${ticketId}/reply`,
    {
      method: "POST",
      body: JSON.stringify({
        message: message.trim(),
      }),
    },
  );
}

export async function updateAdminSupportTicketStatus(
  ticketId: number,
  status: SupportTicketStatusRequest["status"],
): Promise<SupportTicket> {
  return authenticatedRequest<SupportTicket>(
    `/admin/support/tickets/${ticketId}/status`,
    {
      method: "PUT",
      body: JSON.stringify({
        status,
      }),
    },
  );
}

export async function updateAdminSupportTicketPriority(
  ticketId: number,
  priority: SupportTicketPriorityRequest["priority"],
): Promise<SupportTicket> {
  return authenticatedRequest<SupportTicket>(
    `/admin/support/tickets/${ticketId}/priority`,
    {
      method: "PUT",
      body: JSON.stringify({
        priority,
      }),
    },
  );
}

// ============================================================
// EMAIL VERIFICATION
// ============================================================

export interface VerifyEmailRequest {
  email: string;
  code: string;
}

export interface VerifyEmailResponse {
  message: string;
}

export interface ResendVerificationResponse {
  message: string;
}

export async function verifyEmail(
  data: VerifyEmailRequest,
): Promise<VerifyEmailResponse> {
  return request<VerifyEmailResponse>(
    "/auth/verify-email",
    {
      method: "POST",
      body: JSON.stringify({
        email: data.email.trim().toLowerCase(),
        code: data.code.trim(),
      }),
    },
  );
}

export async function resendVerificationEmail(
  email: string,
): Promise<ResendVerificationResponse> {
  return request<ResendVerificationResponse>(
    "/auth/resend-verification",
    {
      method: "POST",
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
      }),
    },
  );
}