"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { authFetchJson } from "@/lib/utils/auth-fetch";
import { cachedFetch } from "@/lib/utils/cache";
import CourseReviews from "@/components/CourseReviews";
import ExpandableDescription from "@/components/ExpandableDescription";
import AcademyLoader from "@/components/AcademyLoader";
import { formatDuration } from "@/lib/utils/common";

interface CourseDetail {
  id: string;
  title: string;
  description: string;
  price: number;
  currency?: string;
  level: string;
  category: string;
  duration: number;
  videoCount: number;
  enrollmentCount: number;
  coverImage: string;
  instructor: { id: string; fullName: string; profileImage: string };
  lectures: {
    id: string;
    title: string;
    duration: number;
    orderIndex: number;
  }[];
}

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [pendingEnrollment, setPendingEnrollment] = useState(false);
  const [rejectedEnrollment, setRejectedEnrollment] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState<any>(null);
  const [enrollmentData, setEnrollmentData] = useState<any>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState("");

  useEffect(() => {
    setToken(localStorage.getItem("token") || "");
  }, []);

  useEffect(() => {
    const authToken = token || localStorage.getItem("token") || "";

    // Parallel fetch: course data + (if logged in) profile + enrollments
    const promises: Promise<void>[] = [
      cachedFetch(`/api/courses/${courseId}`, undefined, 15_000).then(
        (res: any) => {
          setCourse(res.data || res.data?.data || null);
        },
      ),
    ];

    if (authToken) {
      promises.push(
        (async () => {
          try {
            const [profileResult, enrResult] = await Promise.all([
              authFetchJson("/api/user/profile", { method: "GET" }),
              authFetchJson("/api/enrollments", { method: "GET" }),
            ]);

            if (profileResult.response.ok) {
              const profile = profileResult.data.data || {};
              setUserId(profile.id || null);
              const admin = profile.role === "admin";
              setIsAdmin(admin);
              if (admin) {
                setIsEnrolled(true);
                setPendingEnrollment(false);
                return;
              }
            }

            const items =
              enrResult.data?.data?.data ||
              enrResult.data?.data ||
              enrResult.data ||
              [];
            const matched = items.find(
              (e: any) => (e.courseId || e.course?.id) === courseId,
            );

            if (matched) {
              setEnrollmentData(matched);

              if (matched.status === "active") {
                setIsEnrolled(true);
                setPendingEnrollment(false);
                setRejectedEnrollment(false);
              } else if (matched.status === "processing") {
                setIsEnrolled(false);
                setPendingEnrollment(true);
                setRejectedEnrollment(false);
              } else if (
                matched.paymentStatus === "rejected" ||
                matched.status === "payment_rejected"
              ) {
                setIsEnrolled(false);
                setPendingEnrollment(false);
                setRejectedEnrollment(true);
              }

              // Store payment details
              const payment = Array.isArray(matched.payment)
                ? matched.payment[0]
                : matched.payment;
              if (payment) {
                setPaymentDetails(payment);
              }
            }
          } catch (e) {
            console.warn("Failed to load user enrollment data", e);
          }
        })(),
      );
    }

    Promise.all(promises).finally(() => setLoading(false));
  }, [courseId, token]);

  const getCourseStatus = () => {
    if (isEnrolled) {
      return {
        label: "ኮርሱን መማር ይችላሉ",
        styles: "bg-emerald-100 text-emerald-800",
      };
    }
    if (pendingEnrollment) {
      return {
        label: "ክፍያው በግምገማ ላይ ነው",
        styles: "bg-amber-100 text-amber-800",
      };
    }
    if (rejectedEnrollment) {
      return {
        label: "ክፍያው ውድቅ ሆኗል",
        styles: "bg-red-100 text-red-800",
      };
    }
    return {
      label: "ለምዝገባ ክፍት ነው",
      styles: "bg-slate-100 text-slate-800",
    };
  };

  const courseStatus = getCourseStatus();

  function formatDurationHoursMinutes(seconds: number): string {
    if (!seconds || seconds <= 0) return "0 ደቂቃ";
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return minutes > 0
        ? `${hours} ሰዓት ${minutes} ደቂቃ`
        : `${hours} ሰዓት`;
    }
    return `${minutes} ደቂቃ`;
  }

  // Group lectures into chapters based on title prefix (e.g. "Chapter 1 - ..." or "Podcasts - ...")
  function groupLectures(lectures: CourseDetail["lectures"]) {
    if (!lectures)
      return [] as { group: string; items: CourseDetail["lectures"] }[];

    const map: Record<string, CourseDetail["lectures"]> = {} as any;
    for (const l of lectures) {
      const [maybeGroup] = l.title.split(" - ");
      const isChapter = /^(?:Chapter)\b/i.test(maybeGroup);
      const isPod = /podcast/i.test(maybeGroup) || /podcasts/i.test(maybeGroup);
      const group = isChapter
        ? maybeGroup
        : isPod
          ? "Podcasts"
          : maybeGroup || "Other";
      map[group] = map[group] || [];
      map[group].push(l);
    }

    const groups = Object.keys(map).map((g) => ({ group: g, items: map[g] }));
    groups.sort((a, b) => {
      const na = a.group.match(/Chapter\s*(\d+)/i);
      const nb = b.group.match(/Chapter\s*(\d+)/i);
      if (na && nb) return Number(na[1]) - Number(nb[1]);
      if (na) return -1;
      if (nb) return 1;
      if (a.group === "Podcasts") return 1;
      if (b.group === "Podcasts") return -1;
      return a.group.localeCompare(b.group);
    });
    return groups;
  }

  const lectureGroups = groupLectures(course?.lectures || []);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    lectureGroups.forEach((g) => (init[g.group] = true));
    return init;
  });

  const lectureDurations = course?.lectures?.map((lec) => {
    const value =
      typeof lec.duration === "string" ? Number(lec.duration) : lec.duration;
    return Number.isFinite(value) ? Math.max(0, value) : 0;
  });

  const actualLectureCount =
    course?.lectures?.length ?? course?.videoCount ?? 0;
  const lectureDurationTotal =
    lectureDurations?.reduce((sum, duration) => sum + duration, 0) ?? 0;
  const actualTotalDuration =
    lectureDurationTotal > 0 ? lectureDurationTotal : (course?.duration ?? 0);
  const actualDurationLabel =
    actualTotalDuration > 0
      ? formatDurationHoursMinutes(actualTotalDuration)
      : course?.duration && course.duration > 0
        ? formatDurationHoursMinutes(course.duration)
        : "ያልተገለጸ";

  if (loading) return <AcademyLoader label="ኮርሱ በመጫን ላይ ነው..." />;
  if (!course)
    return (
      <div className="text-center text-gray-400 py-20">Course not found</div>
    );

  const courseCurrency = course.currency || "ETB";
  const coursePriceLabel = `${course.price.toLocaleString()} ${
    courseCurrency === "ETB" ? "ብር" : courseCurrency
  }`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-pink-50 py-6 text-slate-900 sm:py-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <motion.article
          className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-violet-950/5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <header className="relative isolate overflow-hidden bg-gradient-to-br from-cyan-700 via-violet-700 to-pink-600 px-6 py-8 text-white sm:px-10 sm:py-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-28 -z-10 h-72 w-72 rounded-full bg-white/10 blur-3xl"
            />
            <p className="text-sm font-semibold tracking-wide text-white/80">
              Adonay TikTok Academy
            </p>
            <motion.h1
              className="mt-3 max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-4xl"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
            >
              {course.title}
            </motion.h1>
            <div className="mt-6 grid max-w-md grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-xs font-medium text-white/75">የትምህርት ቪዲዮዎች</p>
                <p className="mt-1 text-lg font-bold">
                  {actualLectureCount} ቪዲዮ
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-xs font-medium text-white/75">የኮርሱ ቆይታ</p>
                <p className="mt-1 text-lg font-bold">{actualDurationLabel}</p>
              </div>
            </div>
          </header>

          <div className="space-y-7 p-5 sm:p-8">
            <section aria-labelledby="course-description-heading">
              <h2
                id="course-description-heading"
                className="mb-3 text-lg font-bold text-slate-900"
              >
                የኮርሱ መግለጫ
              </h2>
              <ExpandableDescription
                text={course.description}
                maxLines={4}
                className="text-slate-600"
                variant="light"
              />
            </section>

            {isEnrolled ? (
              <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6">
                <p className="font-semibold text-emerald-800">
                  {courseStatus.label}
                </p>
                <Link
                  href={
                    course.lectures?.length > 0
                      ? `/courses/${courseId}/lectures/${course.lectures[0].id}`
                      : `/progress/${courseId}`
                  }
                  className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-6 py-3 text-center font-bold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300 sm:w-auto"
                >
                  መማር ይቀጥሉ
                </Link>
              </section>
            ) : pendingEnrollment ? (
              <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <p className="font-semibold text-amber-900">
                  {courseStatus.label}
                </p>
                {paymentDetails && (
                  <p className="mt-1 text-sm text-amber-800">
                    {paymentDetails.paymentMethod || "ክፍያ"} •{" "}
                    {paymentDetails.amount}{" "}
                    {paymentDetails.currency || "ETB"}
                  </p>
                )}
              </section>
            ) : (
              <section
                aria-labelledby="course-payment-heading"
                className="rounded-2xl border border-violet-200 bg-gradient-to-br from-cyan-50 via-violet-50 to-pink-50 p-5 sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2
                      id="course-payment-heading"
                      className="text-sm font-semibold text-slate-700"
                    >
                      ኮርሱን ለመክፈት የሚከፈለው
                    </h2>
                    <p className="mt-1 text-3xl font-black tracking-tight text-slate-900">
                      {coursePriceLabel}
                    </p>
                    {rejectedEnrollment && (
                      <p className="mt-2 text-sm font-medium text-rose-700">
                        {courseStatus.label}። እንደገና ክፍያ ይፈጽሙ።
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (rejectedEnrollment) {
                        router.push(
                          `/auth/register/payment?${userId ? `userId=${userId}&` : ""}courseId=${courseId}&redirect=/courses/${courseId}`,
                        );
                      } else if (!token) {
                        router.push(
                          `/auth/register?redirect=${encodeURIComponent(
                            `/auth/register/payment?courseId=${courseId}&redirect=/courses/${courseId}`,
                          )}`,
                        );
                      } else if (isAdmin) {
                        router.push(`/courses/${courseId}`);
                      } else {
                        router.push(
                          `/auth/register/payment?${userId ? `userId=${userId}&` : ""}courseId=${courseId}&redirect=/courses/${courseId}`,
                        );
                      }
                    }}
                    disabled={enrolling}
                    className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-6 py-3 text-center font-bold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {enrolling ? "በመዘጋጀት ላይ..." : "ወደ ክፍያ ሂድ"}
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
                {enrollError && (
                  <p role="alert" className="mt-3 text-sm text-rose-700">
                    {enrollError}
                  </p>
                )}
              </section>
            )}

            {(isEnrolled || isAdmin) && (
              <section className="border-t border-slate-100 pt-6">
                <h2 className="mb-4 text-lg font-bold text-slate-900">
                  የኮርሱ ትምህርቶች
                </h2>
                <div className="space-y-3">
                  {lectureGroups.map((group) => (
                    <div
                      key={group.group}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-3"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenGroups((current) => ({
                            ...current,
                            [group.group]: !current[group.group],
                          }))
                        }
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-white"
                      >
                        <span className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-slate-800">
                            {group.group}
                          </span>
                          <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-medium text-violet-700">
                            {group.items.length} ትምህርት
                          </span>
                        </span>
                        <span className="text-lg text-slate-500">
                          {openGroups[group.group] ? "−" : "+"}
                        </span>
                      </button>

                      {openGroups[group.group] && (
                        <div className="mt-2 space-y-2">
                          {group.items.map((lec, index) => {
                            const displayTitle = lec.title.replace(
                              /^[^-]+-\s*/i,
                              "",
                            );
                            const canOpen = isEnrolled || isAdmin;

                            return (
                              <div
                                key={lec.id}
                                onClick={() => {
                                  if (canOpen) {
                                    router.push(
                                      `/courses/${courseId}/lectures/${lec.id}`,
                                    );
                                  }
                                }}
                                className={`rounded-xl border border-slate-200 bg-white p-3 transition ${
                                  canOpen
                                    ? "cursor-pointer hover:border-violet-300 hover:shadow-sm"
                                    : "opacity-80"
                                }`}
                              >
                                <div className="flex items-start gap-3">
                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                                    {index + 1}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                      <div className="min-w-0">
                                        <h3 className="text-sm font-medium text-slate-800">
                                          {displayTitle}
                                        </h3>
                                        <p className="mt-1 text-xs text-slate-500">
                                          {lec.duration
                                            ? `${formatDuration(lec.duration)} • ለመመልከት ይጫኑ`
                                            : "ለመመልከት ይጫኑ"}
                                        </p>
                                      </div>
                                      <span className="shrink-0 rounded-full bg-cyan-50 px-2.5 py-1 text-[11px] font-medium text-cyan-800">
                                        {lec.duration
                                          ? formatDuration(lec.duration)
                                          : "ቪዲዮ"}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                  {lectureGroups.length === 0 && (
                    <p className="py-8 text-center text-sm text-slate-500">
                      ገና ምንም ትምህርት አልተጨመረም።
                    </p>
                  )}
                </div>
              </section>
            )}
          </div>
        </motion.article>

        {(isEnrolled || isAdmin) && (
          <div className="mt-8">
            <CourseReviews
              courseId={course.id}
              isEnrolled={isEnrolled}
              token={token}
            />
          </div>
        )}
      </div>
    </div>
  );
}
