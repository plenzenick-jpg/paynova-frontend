"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { getToken } from "@/lib/auth";

type AdminUser = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at?: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = useCallback(
    async (searchValue = "") => {
      try {
        setLoading(true);
        setError("");

        const token = getToken();

        if (!token) {
          throw new Error(
            "Authentication session not found."
          );
        }

        const query = searchValue.trim()
          ? `?search=${encodeURIComponent(
              searchValue.trim()
            )}`
          : "";

        const response = await fetch(
          `/api/admin/users${query}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            cache: "no-store",
          }
        );

        if (!response.ok) {
          const data = await response
            .json()
            .catch(() => null);

          throw new Error(
            data?.detail ||
              "Unable to load users."
          );
        }

        const data =
          (await response.json()) as AdminUser[];

        setUsers(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load users."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function handleSearch(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    loadUsers(search);
  }

  return (
    <div className="min-h-screen">
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-6 lg:px-8">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
            Account management
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] text-gray-950">
            Users
          </h1>

          <p className="mt-2 text-sm font-medium text-gray-500">
            Search and manage PayNova user accounts.
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSearch}
          className="mb-6 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search by name or email..."
            className="h-12 flex-1 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium outline-none focus:border-[#635BFF] focus:ring-4 focus:ring-[#635BFF]/10"
          />

          <button
            type="submit"
            disabled={loading}
            className="h-12 rounded-xl bg-gray-950 px-6 text-sm font-black text-white hover:bg-[#635BFF] disabled:opacity-50"
          >
            Search
          </button>
        </form>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-600">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-5 py-4 text-left text-xs font-black text-gray-400">
                    User
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-black text-gray-400">
                    Role
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-black text-gray-400">
                    Status
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-black text-gray-400">
                    Verification
                  </th>

                  <th className="px-5 py-4 text-right text-xs font-black text-gray-400">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-sm font-bold text-gray-400"
                    >
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-sm font-bold text-gray-400"
                    >
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-gray-100 last:border-0"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-950 text-xs font-black text-white">
                            {user.first_name
                              .charAt(0)
                              .toUpperCase()}
                            {user.last_name
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <p className="text-sm font-black text-gray-950">
                              {user.first_name}{" "}
                              {user.last_name}
                            </p>

                            <p className="text-xs text-gray-400">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-[#635BFF]/10 px-3 py-1 text-[10px] font-black uppercase text-[#635BFF]">
                          {user.role}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={
                            user.is_active
                              ? "rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-black uppercase text-emerald-600"
                              : "rounded-full bg-red-50 px-3 py-1 text-[10px] font-black uppercase text-red-600"
                          }
                        >
                          {user.is_active
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-xs font-bold text-gray-500">
                          {user.is_verified
                            ? "✓ Verified"
                            : "Unverified"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/users/${user.id}`}
                          className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-black text-gray-600 hover:border-[#635BFF]/30 hover:text-[#635BFF]"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}