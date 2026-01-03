"use client";

import { useAuth } from "@/lib/hooks/useAuth";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function DashboardPage() {
  const { getCurrentUser, signOut } = useAuth();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (err) {
        console.error("Failed to load user:", err);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [getCurrentUser]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                CV AI Builder
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">{user?.email}</span>
              <button
                onClick={signOut}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <div className="max-w-7xl mx-auto py-12 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">
          Welcome to your Dashboard
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Create CV Card */}
          <Link
            href="/cv/create"
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition"
          >
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    Create New CV
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Start building your professional CV
                  </p>
                </div>
                <div className="text-3xl">📄</div>
              </div>
            </div>
          </Link>

          {/* My CVs Card */}
          <Link
            href="/cv/list"
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition"
          >
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">My CVs</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    View and manage your CVs
                  </p>
                </div>
                <div className="text-3xl">📋</div>
              </div>
            </div>
          </Link>

          {/* Job Adaptations Card */}
          <Link
            href="/cv/adaptations"
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition"
          >
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    Job Adaptations
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Tailor CVs for specific jobs
                  </p>
                </div>
                <div className="text-3xl">🎯</div>
              </div>
            </div>
          </Link>

          {/* Settings Card */}
          <Link
            href="/settings"
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition"
          >
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    Settings
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Manage your account settings
                  </p>
                </div>
                <div className="text-3xl">⚙️</div>
              </div>
            </div>
          </Link>

          {/* Subscription Card */}
          <Link
            href="/subscription"
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition"
          >
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    Subscription
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">Manage your plan</p>
                </div>
                <div className="text-3xl">💳</div>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
