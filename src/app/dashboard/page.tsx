"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { authFetchJson } from "@/lib/utils/auth-fetch";
import { cachedAuthFetchJson } from "@/lib/utils/cache";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { ProgressRing } from "@/components/ProgressRing";
import {
  AnimatedSection,
  StaggerContainer,
  StaggerItem,
} from "@/components/AnimatedSection";
import AcademyLoader from "@/components/AcademyLoader";

interface CourseInfo {
  id: string;
  title: string;
  coverImage: string;
  instructor: { fullName: string };
}

interface Enrollment {
  id: string;
  status: string;
  paymentStatus?: string;
  completionPercentage: number;
  progressPercentage: number;
  course: CourseInfo;
  courseId?: string;
}

interface DashboardStats {
  overview?: {
    totalEnrollments: number;
    activeCourses: number;
    completedCourses: number;
    certificatesCount: number;
  };
}

interface UserProfile {
  id?: string;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  profileImage?: string;
  role?: string;
  isActive?: boolean;
  createdAt?: string;
  lastLogin?: string;
  paymentStatus?: string;
}

function getInitials(name?: string) {
  if (!name) return "U";

  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  try {
    return new Date(value).toLocaleDateString("en", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

const statIcons = [
  (active: boolean) => (
    <svg
      className={`w-6 h-6 ${active ? "text-secondary" : "text-gray-400"}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  ),
  (active: boolean) => (
    <svg
      className={`w-6 h-6 ${active ? "text-secondary" : "text-gray-400"}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    </svg>
  ),
  (active: boolean) => (
    <svg
      className={`w-6 h-6 ${active ? "text-secondary" : "text-gray-400"}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
      />
    </svg>
  ),
  (active: boolean) => (
    <svg
      className={`w-6 h-6 ${active ? "text-secondary" : "text-gray-400"}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 12l2 2 4-4"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M12 14v3m-3 0h6"
      />
    </svg>
  ),
  (active: boolean) => (
    <svg
      className={`w-6 h-6 ${active ? "text-secondary" : "text-gray-400"}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
      />
    </svg>
  ),
];

export default function DashboardPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [inPersonRegistrations, setInPersonRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const pendingCount = enrollments.filter(
    (enr) =>
      enr.paymentStatus === "submitted" ||
      enr.status === "processing" ||
      enr.paymentStatus === "rejected",
  ).length;

  const handleSetPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordMessage("");
    setPasswordSaving(true);

    try {
      const { response, data } = await authFetchJson("/api/user/password", {
        method: "PUT",
        body: JSON.stringify({
          newPassword,
          confirmPassword,
          refreshToken: localStorage.getItem("refreshToken"),
        }),
      });

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to update your password.");
      }

      const tokens = data.data?.tokens;
      if (tokens?.accessToken) localStorage.setItem("token", tokens.accessToken);
      if (tokens?.refreshToken)
        localStorage.setItem("refreshToken", tokens.refreshToken);
      if (tokens?.expiresAt)
        localStorage.setItem("tokenExpiresAt", String(tokens.expiresAt));

      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Password updated successfully.");
    } catch (error) {
      setPasswordMessage(
        error instanceof Error
          ? error.message
          : "Unable to update your password.",
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t || "");
    if (!t) return;

    const storedUser = localStorage.getItem("user");
    let fallbackProfile: UserProfile | null = null;
    if (storedUser) {
      try {
        fallbackProfile = JSON.parse(storedUser);
      } catch (error) {
        console.warn("Stored profile data is invalid", error);
        localStorage.removeItem("user");
      }
    }

    setProfile(fallbackProfile);

    Promise.all([
      cachedAuthFetchJson("/api/enrollments", { method: "GET" }, 15_000).then(
        (result) => result.data,
      ),
      cachedAuthFetchJson(
        "/api/enrollments/stats",
        { method: "GET" },
        15_000,
      ).then((result) => result.data),
      authFetchJson("/api/user/profile", { method: "GET" }).then(
        (result) => result.data,
      ),
    ])
      .then(([enr, st, profileResult]) => {
        setEnrollments(enr.data?.data || []);
        setStats(st.data);

        const userData =
          profileResult?.data || profileResult || fallbackProfile;
        if (userData) {
          setProfile(userData);
        }
      })
      .catch((error) => {
        console.error("Failed to load dashboard data", error);
        if (fallbackProfile) {
          setProfile(fallbackProfile);
        }
      })
      .finally(() => setLoading(false));

    authFetchJson("/api/in-person-training", { method: "GET" })
      .then((result) => setInPersonRegistrations(result.data?.data || []))
      .catch((error) =>
        console.warn("Failed to load in-person training registrations", error),
      );
  }, []);

  if (token === null || (token && loading)) {
    return <AcademyLoader label="የመማሪያ መረጃዎ በመጫን ላይ ነው..." />;
  }

  if (!token) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center ring-1 ring-primary/20">
            <svg
              className="w-10 h-10 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.2}
                d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
              />
            </svg>
          </div>
          <p className="mb-6 text-lg text-slate-600">
            Please sign in
          </p>
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-6 py-3 font-semibold text-white shadow-md shadow-violet-500/15 transition hover:-translate-y-0.5"
          >
            Sign In
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </Link>
        </motion.div>
      </div>
    );
  }

  const statsData = [
    {
      label: "Enrolled",
      value: stats?.overview?.totalEnrollments || 0,
      icon: statIcons[0],
    },
    {
      label: "Active Courses",
      value: stats?.overview?.activeCourses || 0,
      icon: statIcons[1],
    },
    {
      label: "Completed",
      value: stats?.overview?.completedCourses || 0,
      icon: statIcons[2],
    },
    {
      label: "Certificates",
      value: stats?.overview?.certificatesCount || 0,
      icon: statIcons[3],
    },
    { label: "Pending Payments", value: pendingCount, icon: statIcons[4] },
  ];

  return (
    <div className="academy-light-page min-h-screen bg-gradient-to-br from-slate-50 via-white to-cyan-50 text-slate-900">
      {/* Header */}
      <div className="relative overflow-hidden border-b border-slate-200/80 bg-white/80">
        <div className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-cyan-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 -top-32 h-72 w-72 rounded-full bg-violet-200/40 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-6 sm:py-8">
          <motion.h1
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            My Learning Dashboard
          </motion.h1>
          <motion.p
            className="mt-1 text-sm text-slate-600"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            Track your progress and stay on top of your learning
          </motion.p>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-5 sm:py-7">
        <motion.div
          className="mb-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/5 sm:p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-600 ring-4 ring-violet-50 sm:h-16 sm:w-16">
                {profile?.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={profile.fullName || "User avatar"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-lg font-semibold text-white">
                    {getInitials(profile?.fullName || profile?.email)}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-600">
                  Profile Overview
                </p>
                <h2 className="mt-1 truncate text-lg font-semibold text-slate-900 sm:text-xl">
                  {profile?.fullName || "User Name"}
                </h2>
                <p className="truncate text-sm text-slate-500">
                  {profile?.email || "No email available"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
              <div className="rounded-xl bg-slate-50 px-3 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Role
                </p>
                <p className="mt-0.5 truncate text-sm font-medium text-slate-800">
                  {profile?.role || "Learner"}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 px-3 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Phone
                </p>
                <p className="mt-0.5 truncate text-sm font-medium text-slate-800">
                  {profile?.phoneNumber || "—"}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 px-3 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Joined
                </p>
                <p className="mt-0.5 truncate text-sm font-medium text-slate-800">
                  {formatDate(profile?.createdAt)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 px-3 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </p>
                <p className="mt-0.5 truncate text-sm font-medium text-slate-800">
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      profile?.isActive === false
                        ? "text-rose-600"
                        : "text-emerald-600"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {profile?.isActive === false ? "Inactive" : "Active"}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-500">
              Account security and learning progress
            </p>
            <button
              type="button"
              onClick={() => {
                setPasswordOpen((open) => !open);
                setPasswordMessage("");
              }}
              className="inline-flex items-center justify-center rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700 transition hover:border-violet-300 hover:bg-violet-100"
            >
              {passwordOpen ? "Close" : "Set password"}
            </button>
          </div>
        </motion.div>

        {passwordOpen && (
          <form
            onSubmit={handleSetPassword}
            className="mb-5 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="mb-4">
              <h2 className="font-semibold text-slate-900">Account password</h2>
              <p className="mt-1 text-sm text-slate-500">
                Choose a password with at least 8 characters.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-700">
                New password
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-900 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Confirm password
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-900 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                />
              </label>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={passwordSaving}
                className="rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-500/15 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {passwordSaving ? "Saving..." : "Save password"}
              </button>
              {passwordMessage && (
                <p
                  role="status"
                  className={`text-sm ${
                    passwordMessage.includes("successfully")
                      ? "text-emerald-600"
                      : "text-rose-600"
                  }`}
                >
                  {passwordMessage}
                </p>
              )}
            </div>
          </form>
        )}

        {inPersonRegistrations.length > 0 && (
          <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              In-person training status
            </h2>
            <div className="space-y-3">
              {inPersonRegistrations.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {item.course_id || "In-person training"}
                      </p>
                      <p className="text-xs text-slate-500">
                        Status: {item.registration_status || "Pending"}
                      </p>
                    </div>
                    <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-700">
                      {item.payment_status || "Pending"}
                    </span>
                  </div>
                  {item.coupon_code ? (
                    <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                      <p className="font-semibold">Your coupon code</p>
                      <p className="mt-1 font-mono">{item.coupon_code}</p>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">
                      Your payment is being reviewed. Once approved, your coupon
                      code will appear here.
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats Cards */}
        {stats && (
          <StaggerContainer className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {statsData.map((s, i) => (
              <StaggerItem key={i}>
                <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-4">
                  <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-50 to-violet-100">
                    {s.icon(true)}
                  </div>
                  <div className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">
                    <AnimatedCounter to={s.value} duration={2000} />
                  </div>
                  <div className="mt-1 text-center text-xs text-slate-500">
                    {s.label}
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}

        {/* Enrolled Courses */}
        <AnimatedSection direction="up">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-lg text-slate-900">
            <span className="inline-block h-5 w-1.5 rounded-full bg-gradient-to-b from-cyan-500 to-violet-600" />
            My Enrolled Courses
          </h2>
        </AnimatedSection>

        {enrollments.length === 0 ? (
          <motion.div
            className="rounded-2xl border border-slate-200 bg-white py-12 text-center shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center ring-1 ring-primary/20">
              <svg
                className="h-10 w-10 text-violet-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <p className="mb-6 text-slate-500">
              You haven’t enrolled in any course yet.
            </p>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-6 py-3 font-semibold text-white shadow-md shadow-violet-500/15 transition hover:-translate-y-0.5"
            >
              Browse Courses
            </Link>
          </motion.div>
        ) : (
          <StaggerContainer className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {enrollments.map((enr) => {
              const progress =
                enr.completionPercentage || enr.progressPercentage || 0;
              return (
                <StaggerItem key={enr.id}>
                  <div className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <Link
                      href={`/courses/${enr.course?.id || enr.courseId}`}
                      className="block"
                    >
                      <div className="relative mb-3 flex h-28 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-cyan-500 via-violet-600 to-pink-500">
                        <span className="relative z-10 text-3xl font-bold text-white">
                          {enr.course?.title?.charAt(0) || "?"}
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 to-transparent" />
                      </div>
                      <h3 className="mb-3 line-clamp-1 text-sm font-semibold text-slate-800 transition-colors group-hover:text-violet-700">
                        {enr.course?.title}
                      </h3>
                    </Link>

                    <div className="flex items-center gap-3 mb-3">
                      <ProgressRing
                        percentage={progress}
                        size={48}
                        strokeWidth={4}
                      >
                        <span className="text-[10px] font-bold text-violet-700">
                          {Math.round(progress)}%
                        </span>
                      </ProgressRing>
                      <div className="flex-1 min-w-0">
                        <div className="h-1.5 w-full rounded-full bg-slate-100">
                          <div
                            className="bg-gradient-to-r from-secondary to-accent h-1.5 rounded-full transition-all duration-700"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {Math.round(progress)}% completed
                        </p>
                      </div>
                    </div>

                    {enr.paymentStatus === "rejected" ? (
                      <div className="inline-flex items-center gap-2 text-[#B91C1C] text-xs font-semibold mb-3">
                        <span className="inline-flex h-6 px-2.5 items-center rounded-full bg-[#FECACA] text-[#B91C1C]">
                          Payment rejected
                        </span>
                      </div>
                    ) : enr.paymentStatus === "submitted" ||
                      enr.status === "processing" ? (
                      <div className="inline-flex items-center gap-2 text-[#CA8A04] text-xs font-semibold mb-3">
                        <span className="inline-flex h-6 px-2.5 items-center rounded-full bg-[#FEF3C7] text-[#CA8A04]">
                          Pending payment review
                        </span>
                      </div>
                    ) : null}

                    {enr.status === "active" && (
                      <Link
                        href={`/courses/${enr.course?.id || enr.courseId}`}
                        className="block w-full rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 py-2.5 text-center text-sm font-semibold text-white shadow-sm shadow-violet-500/15 transition hover:-translate-y-0.5"
                      >
                        Watch Video →
                      </Link>
                    )}
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        )}
      </div>
    </div>
  );
}
