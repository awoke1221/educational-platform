"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { authFetchJson } from "@/lib/utils/auth-fetch";
import { cachedFetch } from "@/lib/utils/cache";

interface Course {
  id: string;
  title: string;
  coverImage: string;
}

interface CoursesResponse {
  success: boolean;
  error?: string;
  data?: { data?: Course[] };
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="aspect-[4/3] rounded-2xl bg-slate-100" />
      <div className="mt-3 h-12 rounded-xl bg-slate-100" />
    </div>
  );
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState("");
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set());
  const [pendingCourseIds, setPendingCourseIds] = useState<Set<string>>(
    new Set(),
  );
  const [rejectedCourseIds, setRejectedCourseIds] = useState<Set<string>>(
    new Set(),
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    setToken(localStorage.getItem("token") || "");
  }, []);

  useEffect(() => {
    if (!token) return;

    const loadUserInfo = async () => {
      try {
        const profileResult = await authFetchJson("/api/user/profile", {
          method: "GET",
        });
        if (profileResult.response.ok) {
          const profile = profileResult.data.data || {};
          setIsAdmin(profile.role === "admin");
          if (profile.role === "admin") return;
        }

        const result = await authFetchJson("/api/enrollments", {
          method: "GET",
        });
        const enrollmentData = result.data;
        const items = (enrollmentData.data?.data || enrollmentData.data || []) as Array<{
          courseId?: string;
          course?: { id?: string };
          status?: string;
          paymentStatus?: string;
        }>;

        const activeIds: string[] = [];
        const pendingIds: string[] = [];
        const rejectedIds: string[] = [];

        items.forEach((enrollment) => {
          const courseId = String(enrollment.courseId || enrollment.course?.id);
          if (enrollment.status === "active") {
            activeIds.push(courseId);
          } else if (
            enrollment.status === "processing" ||
            enrollment.paymentStatus === "submitted" ||
            enrollment.paymentStatus === "pending"
          ) {
            pendingIds.push(courseId);
          } else if (enrollment.paymentStatus === "rejected") {
            rejectedIds.push(courseId);
          }
        });

        setEnrolledIds(new Set(activeIds));
        setPendingCourseIds(new Set(pendingIds));
        setRejectedCourseIds(new Set(rejectedIds));
      } catch (error) {
        console.warn("Failed to load enrollments", error);
      }
    };

    loadUserInfo();
  }, [token]);

  useEffect(() => {
    if (isAdmin && courses.length > 0) {
      setEnrolledIds(new Set(courses.map((course) => course.id)));
    }
  }, [isAdmin, courses]);

  useEffect(() => {
    cachedFetch("/api/courses", undefined, 15_000)
      .then((result: CoursesResponse) => {
        if (!result.success) {
          setFetchError(result.error || "Failed to load courses");
          setCourses([]);
        } else {
          setCourses(result.data?.data || []);
        }
      })
      .catch((error: Error) => {
        console.error("[COURSES] Fetch error:", error);
        setFetchError(error.message || "Network error — unable to load courses");
        setCourses([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const retryLoadingCourses = () => {
    setLoading(true);
    setFetchError(null);
    cachedFetch("/api/courses", undefined, 0)
      .then((result: CoursesResponse) => {
        if (!result.success) {
          setFetchError(result.error || "Failed to load courses");
          setCourses([]);
        } else {
          setCourses(result.data?.data || []);
        }
      })
      .catch((error: Error) => {
        setFetchError(error.message || "Network error");
        setCourses([]);
      })
      .finally(() => setLoading(false));
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="px-4 pb-8 pt-10 text-center sm:px-6 sm:pb-10 sm:pt-14">
        <motion.h1
          className="mx-auto max-w-3xl text-2xl font-black leading-relaxed tracking-tight text-slate-800 sm:text-3xl md:text-4xl"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          የ TikTok ስኬት ምስጢሮችን ይማሩ። የቫይራል content ይፍጠሩ፣ ታዳሚዎን ያሳድጉ እና የሚታመን
          ዲጂታል ብራንድ ይገንቡ።
        </motion.h1>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <SkeletonCard key={item} />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            {fetchError ? (
              <>
                <p className="mb-4 max-w-md text-sm text-rose-600">
                  {fetchError}
                </p>
                <button
                  type="button"
                  onClick={retryLoadingCourses}
                  className="rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  እንደገና ይሞክሩ
                </button>
              </>
            ) : (
              <p className="text-sm text-slate-500">እስካሁን ኮርሶች የሉም</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, index) => (
              <motion.article
                key={course.id}
                className="group rounded-3xl border border-slate-200 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.06, 0.3) }}
              >
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-100 via-violet-100 to-pink-100">
                  <img
                    src={course.coverImage}
                    alt={course.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(event) => {
                      event.currentTarget.style.visibility = "hidden";
                    }}
                  />
                </div>

                <div className="pt-3">
                  {isAdmin || enrolledIds.has(course.id) ? (
                    <Link
                      href={`/courses/${course.id}`}
                      className="flex min-h-12 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      መማር ይቀጥሉ
                    </Link>
                  ) : pendingCourseIds.has(course.id) ? (
                    <span className="flex min-h-12 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 px-4 text-sm font-bold text-amber-700">
                      በግምገማ ላይ
                    </span>
                  ) : rejectedCourseIds.has(course.id) ? (
                    <span className="flex min-h-12 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-4 text-sm font-bold text-rose-700">
                      ክፍያው ውድቅ ሆኗል
                    </span>
                  ) : (
                    <Link
                      href={`/courses/${course.id}`}
                      aria-label={`አሁን ይመዝገቡ: ${course.title}`}
                      className="flex min-h-12 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300"
                    >
                      አሁን ይመዝገቡ
                    </Link>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
