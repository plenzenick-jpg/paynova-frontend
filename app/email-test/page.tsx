"use client";

import { FormEvent, useState } from "react";

export default function EmailTestPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        "/api/email/welcome-test",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            firstName: "PayNova User",
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to send email.",
        );
      }

      setMessage(
        `✅ ${data.message}`,
      );
    } catch (error) {
      setMessage(
        `❌ ${
          error instanceof Error
            ? error.message
            : "Something went wrong."
        }`,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5faf7] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            PayNova Email Test
          </h1>

          <p className="mt-2 text-gray-500">
            Test the PayNova welcome email.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            placeholder="Enter your email address"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#168a45]"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#168a45] px-4 py-3 font-semibold text-white transition hover:bg-[#11753a] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Sending..."
              : "Send Welcome Email"}
          </button>
        </form>

        {message && (
          <div className="mt-5 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
            {message}
          </div>
        )}
      </div>
    </main>
  );
}