"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { authFetchJson } from "@/lib/utils/auth-fetch";
import { cachedFetch } from "@/lib/utils/cache";

interface Course {
  id: string;
  title: string;
  coverImage?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  price?: number | null;
  currency?: string | null;
  level?: string | null;
  category?: string | null;
  videoCount?: number | null;
  duration?: number | null;
  instructor?: { fullName?: string | null } | null;
}

interface CoursesResponse {
  success: boolean;
  error?: string;
  data?: { data?: Course[]; total?: number };
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="aspect-video rounded-2xl bg-slate-100" />
      <div className="mt-4 h-6 w-2/3 rounded-lg bg-slate-100" />
      <div className="mt-3 h-12 rounded-xl bg-slate-100" />
      <div className="mt-4 h-10 rounded-xl bg-slate-100" />
    </div>
  );
}

function formatCourseDuration(seconds?: number | null) {
  if (!seconds || seconds <= 0) return null;

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return minutes > 0
      ? `${hours} ሰዓት ${minutes} ደቂቃ`
      : `${hours} ሰዓት`;
  }
  return `${minutes} ደቂቃ`;
}

function formatCoursePrice(course: Course) {
  if (typeof course.price !== "number" || !Number.isFinite(course.price)) {
    return null;
  }
  if (course.price <= 0) return "ነፃ";

  const currency = course.currency || "ETB";
  return `${course.price.toLocaleString()} ${currency === "ETB" ? "ብር" : currency}`;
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
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-cyan-50">
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white/80">
        <div className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full bg-cyan-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-pink-200/40 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-14 lg:px-8">
          <motion.div
            className="mx-auto max-w-3xl text-center"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white/80 px-3 py-1 text-[10px] font-bold tracking-wide text-violet-700 shadow-sm sm:px-4 sm:py-1.5 sm:text-xs">
              <span className="h-2 w-2 rounded-full bg-gradient-to-r from-cyan-500 to-pink-500" />
              ADONAY TIKTOK ACADEMY
            </span>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:mt-5 sm:text-4xl md:text-5xl">
              የኮርስ ማዕከል
            </h1>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-5 text-slate-600 sm:mt-4 sm:text-lg sm:leading-7">
              የሚፈልጉትን ኮርስ ይምረጡ፤ ክህሎትዎን ያዳብሩ እና የቲክቶክ ጉዞዎን ዛሬ ይጀምሩ።
            </p>
            {!loading && courses.length > 0 && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 sm:mt-6 sm:px-4 sm:py-2 sm:text-sm">
                <span className="text-sm font-black sm:text-lg">{courses.length}</span>
                <span>{courses.length === 1 ? "ኮርስ ይገኛል" : "ኮርሶች ይገኛሉ"}</span>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-3 pb-20 sm:px-6 sm:py-10 sm:pb-16 lg:px-8">
        {!loading && courses.length > 0 && (
          <div className="mb-3 flex items-end justify-between gap-4 sm:mb-5">
            <div>
              <p className="hidden text-xs font-bold uppercase tracking-[0.18em] text-violet-600 sm:block">
                LEARN & GROW
              </p>
              <h2 className="text-lg font-bold text-slate-900 sm:mt-1 sm:text-2xl">
                ሁሉም ኮርሶች
              </h2>
            </div>
            <span className="hidden text-sm text-slate-500 sm:block">
              {courses.length} {courses.length === 1 ? "course" : "courses"}
            </span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <SkeletonCard key={item} />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-2xl text-violet-600">
              ✦
            </div>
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
              <>
                <h2 className="text-lg font-bold text-slate-900">
                  እስካሁን ኮርሶች የሉም
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  አዲስ ኮርሶች ሲጨመሩ እዚህ ያገኟቸዋል።
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, index) => {
              const duration = formatCourseDuration(course.duration);
              const price = formatCoursePrice(course);
              const description =
                course.shortDescription?.trim() ||
                course.description?.trim() ||
                "የቲክቶክ ክህሎትዎን ያዳብሩ፣ ይዘት ይፍጠሩ እና ታዳሚዎን ያሳድጉ።";

              return (
                <motion.article
                  key={course.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-950/10 sm:rounded-3xl"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(index * 0.06, 0.3),
                  }}
                >
                  <Link
                    href={`/courses/${course.id}`}
                    className="relative block aspect-[16/7] overflow-hidden bg-gradient-to-br from-cyan-500 via-violet-600 to-pink-500 sm:aspect-video"
                    aria-label={`የኮርስ ሽፋን: ${course.title}`}
                  >
                    {course.coverImage && (
                      <Image
                        src={course.coverImage}
                        alt={course.title}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="z-10 object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(event) => {
                          event.currentTarget.style.visibility = "hidden";
                        }}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 z-0 flex items-center justify-center text-5xl font-black tracking-tight text-white/20 sm:text-6xl"
                    >
                      TIKTOK
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/10" />
                    <span className="absolute left-4 top-4 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                      ACADEMY COURSE
                    </span>
                    <div className="absolute bottom-4 left-4 right-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
                        ADONAY TIKTOK ACADEMY
                      </p>
                    </div>
                  </Link>

                  <div className="p-3 sm:p-5">
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      {course.level && (
                        <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 sm:px-3 sm:py-1 sm:text-xs">
                          {course.level}
                        </span>
                      )}
                      <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 sm:px-3 sm:py-1 sm:text-xs">
                        {course.category || "TikTok"}
                      </span>
                    </div>

                    <h2 className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-slate-900 sm:mt-3 sm:text-xl">
                      {course.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600 sm:mt-2 sm:line-clamp-3 sm:min-h-[4.5rem] sm:text-sm sm:leading-6">
                      {description}
                    </p>

                    <p className="mt-2 text-[11px] font-medium text-slate-500 sm:mt-3 sm:text-xs">
                      {course.instructor?.fullName || "Adonay TikTok Academy"}
                    </p>

                    {(course.videoCount || duration) && (
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-2 text-[11px] font-medium text-slate-500 sm:mt-4 sm:gap-y-2 sm:pt-4 sm:text-xs">
                        {course.videoCount ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
                            {course.videoCount} ትምህርቶች
                          </span>
                        ) : null}
                        {duration && (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-pink-500" />
                            {duration}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 sm:mt-5 sm:gap-3 sm:pt-4">
                      <div>
                        <p className="text-[10px] font-medium text-slate-400 sm:text-[11px]">
                          የኮርስ ዋጋ
                        </p>
                        <p className="mt-0.5 text-base font-extrabold text-slate-900 sm:text-lg">
                          {price || "ዋጋውን ይመልከቱ"}
                        </p>
                      </div>
                      {isAdmin || enrolledIds.has(course.id) ? (
                        <Link
                          href={`/courses/${course.id}`}
                          className="inline-flex min-h-10 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 sm:min-h-11 sm:rounded-xl sm:px-4 sm:text-sm"
                        >
                          መማር ይቀጥሉ
                        </Link>
                      ) : pendingCourseIds.has(course.id) ? (
                        <span className="inline-flex min-h-10 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 px-3 text-xs font-bold text-amber-700 sm:min-h-11 sm:rounded-xl sm:px-4 sm:text-sm">
                          በግምገማ ላይ
                        </span>
                      ) : rejectedCourseIds.has(course.id) ? (
                        <span className="inline-flex min-h-10 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 sm:min-h-11 sm:rounded-xl sm:px-4 sm:text-sm">
                          ክፍያው ውድቅ ሆኗል
                        </span>
                      ) : (
                        <Link
                          href={`/courses/${course.id}`}
                          aria-label={`ኮርሱን ይመልከቱ: ${course.title}`}
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-3 text-xs font-bold text-white shadow-md shadow-violet-500/15 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300 sm:min-h-11 sm:gap-2 sm:rounded-xl sm:px-4 sm:text-sm"
                        >
                          ኮርሱን ይመልከቱ
                          <span aria-hidden="true">→</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
