"use client";
import Image from "next/image";
import { Suspense, useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authFetchJson } from "@/lib/utils/auth-fetch";
import { cachedFetch, cachedAuthFetchJson } from "@/lib/utils/cache";
import AcademyLoader from "@/components/AcademyLoader";

function PaymentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryUserId = searchParams.get("userId");
  const redirectTo = searchParams.get("redirect") || "/dashboard";
  const courseId = searchParams.get("courseId");

  const [paymentType, setPaymentType] = useState<"local" | "diaspora" | null>(
    null,
  );
  const [localChannel, setLocalChannel] = useState<"telebirr" | "cbbirr">(
    "telebirr",
  );
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resolvedUserId, setResolvedUserId] = useState<string | null>(
    queryUserId,
  );
  const [token] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem("token") || "";
  });
  const [loadingUser, setLoadingUser] = useState<boolean>(
    !!queryUserId || Boolean(token),
  );
  const [course, setCourse] = useState<{
    id: string;
    title: string;
    price: number;
    currency?: string;
  } | null>(null);
  const [profile, setProfile] = useState<{
    id: string;
    fullName: string;
    email: string;
    paymentStatus?: string;
    pendingReceiptUrl?: string | null;
  } | null>(null);
  const [paymentDetails, setPaymentDetails] = useState<{
    status?: string;
    paymentType?: string;
    paymentMethod?: string;
  } | null>(null);
  const [courseStatus, setCourseStatus] = useState<
    "active" | "processing" | "rejected" | "none"
  >("none");
  const [fullName, setFullName] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const revokeRef = useRef<string | null>(null);
  const [step, setStep] = useState<"type-selection" | "details" | "receipt">(
    "type-selection",
  );
  const [success, setSuccess] = useState(false);
  const [showRejectedNotice, setShowRejectedNotice] = useState(true);

  useEffect(() => {
    return () => {
      if (revokeRef.current) {
        URL.revokeObjectURL(revokeRef.current);
        revokeRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!token && !queryUserId) {
      return;
    }

    const loadData = async () => {
      setLoadingUser(true);

      try {
        // Parallel fetch: profile, course, and enrollments all at once
        const promises: Promise<void>[] = [];

        if (token) {
          promises.push(
            (async () => {
              const profileResult = await authFetchJson("/api/user/profile", {
                method: "GET",
              });
              if (profileResult.response.ok) {
                const profileData = profileResult.data.data || null;
                setProfile(profileData);
                setResolvedUserId((prev) => prev || profileData?.id || null);
                setFullName(profileData?.fullName || "");
                setPhoneNumber(profileData?.phoneNumber || "");
              }
            })(),
          );
        }

        if (courseId) {
          promises.push(
            (async () => {
              const courseData = await cachedFetch(
                `/api/courses/${courseId}`,
                undefined,
                15_000,
              );
              if (courseData?.data) {
                setCourse(courseData.data);
              }
            })(),
          );
        }

        if (token && courseId) {
          promises.push(
            (async () => {
              const enrResult = await cachedAuthFetchJson(
                `/api/enrollments`,
                { method: "GET" },
                15_000,
              );
              type EnrollmentItem = {
                courseId?: string;
                course?: { id?: string };
                status?: string;
                payment?: {
                  status?: string;
                  paymentType?: string;
                  paymentMethod?: string;
                };
              };
              const items: EnrollmentItem[] =
                enrResult.data?.data?.data ||
                enrResult.data?.data ||
                enrResult.data ||
                [];
              const matchingEnrollment = items.find(
                (e) => (e.courseId || e.course?.id) === courseId,
              );
              const active = matchingEnrollment?.status === "active";
              const rejected = items.some(
                (e) =>
                  (e.courseId || e.course?.id) === courseId &&
                  e.status === "rejected",
              );
              const processing = items.some(
                (e) =>
                  (e.courseId || e.course?.id) === courseId &&
                  e.status === "processing",
              );
              setCourseStatus(
                active
                  ? "active"
                  : rejected
                    ? "rejected"
                    : processing
                      ? "processing"
                      : "none",
              );
              setPaymentDetails(matchingEnrollment?.payment || null);
            })(),
          );
        }

        await Promise.all(promises);
      } catch (err) {
        console.warn("Unable to resolve payment state", err);
      } finally {
        setLoadingUser(false);
      }
    };

    loadData();
  }, [token, queryUserId, courseId]);

  if (loadingUser) {
    return <AcademyLoader label="የክፍያ መረጃዎ በመጫን ላይ ነው..." />;
  }

  if (!resolvedUserId) {
    return (
      <div className="academy-light-page flex min-h-[calc(100vh-64px)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-violet-950/5">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-900/30 border border-red-700 rounded-full mb-4">
              <svg
                className="w-8 h-8 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4v2m0-6a4 4 0 00-4 4v4a4 4 0 004 4h4a4 4 0 004-4v-4a4 4 0 00-4-4m0 0V7a4 4 0 00-8 0v4m0 0a4 4 0 004 4h4a4 4 0 004-4"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-red-400 mb-2">
              Authentication Required
            </h2>
            <p className="mb-6 text-slate-600">
              Please log in to your account to access the payment page.
            </p>
            <button
              onClick={() => router.push("/auth/login")}
              className="rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-6 py-3 font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-500/30"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const courseLabel = course?.title || "የተመረጠው ኮርስ";
  const isPending = courseStatus === "processing";
  const isActive = courseStatus === "active";
  const isRejected = courseStatus === "rejected";
  const isPayPalRetry = isPending && paymentDetails?.paymentMethod === "paypal";
  const showStatusOnly =
    !success &&
    (isActive ||
      (isPending && !isPayPalRetry) ||
      (isRejected && showRejectedNotice));

  const statusLabel =
    courseStatus === "active"
      ? "መዳረሻ ክፍት ነው"
      : courseStatus === "processing"
        ? isPayPalRetry
          ? "PayPal ክፍያ አልተጠናቀቀም"
          : "በግምገማ ላይ"
        : courseStatus === "rejected"
          ? "ክፍያው ውድቅ ሆኗል"
          : "ደረሰኝ ያስፈልጋል";

  const statusColor =
    courseStatus === "active"
      ? "bg-emerald-100 text-emerald-800"
      : courseStatus === "processing"
        ? "bg-amber-100 text-amber-800"
        : courseStatus === "rejected"
          ? "bg-red-100 text-red-800"
          : "bg-slate-100 text-slate-800";

  const handleFile = (f: File | null) => {
    setError(null);
    if (!f) {
      if (revokeRef.current) {
        URL.revokeObjectURL(revokeRef.current);
        revokeRef.current = null;
      }
      setFilePreviewUrl(null);
      return setFile(null);
    }
    if (!f.type.startsWith("image/")) return setError("Only images allowed");
    if (f.size > 5 * 1024 * 1024) return setError("Max 5MB file size");
    // Revoke previous preview URL
    if (revokeRef.current) {
      URL.revokeObjectURL(revokeRef.current);
    }
    const url = URL.createObjectURL(f);
    revokeRef.current = url;
    setFilePreviewUrl(url);
    setFile(f);
  };

  const proceedToDetails = (type: "local" | "diaspora") => {
    setError(null);
    setPaymentType(type);
    setStep("details");
  };

  const proceedToReceipt = () => {
    setError(null);
    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!phoneNumber.trim()) {
      setError("Please enter your phone number.");
      return;
    }
    setStep("receipt");
  };

  const startPayPalPayment = async () => {
    if (!course) return setError("Course details are still loading.");
    setLoading(true);
    setError(null);
    try {
      const result = await authFetchJson("/api/payments", {
        method: "POST",
        body: JSON.stringify({
          paymentType: "diaspora",
          courseId: course.id,
          amount: Number((course.price * 0.012).toFixed(2)),
        }),
      });
      if (!result.response.ok) {
        setError(result.data?.error || "Unable to start PayPal payment");
        return;
      }
      const checkoutUrl =
        result.data?.data?.checkoutUrl || result.data?.checkoutUrl;
      if (!checkoutUrl) throw new Error("PayPal checkout URL was not returned");
      window.location.assign(checkoutUrl);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to start PayPal payment",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (paymentType === "diaspora") {
      void startPayPalPayment();
    } else {
      proceedToReceipt();
    }
  };

  const readFileAsDataUrl = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        if (typeof result !== "string") {
          reject(new Error("Unable to read file"));
          return;
        }
        const base64 = result.split(",")[1];
        if (!base64) {
          reject(new Error("Unable to read file"));
          return;
        }
        resolve(base64);
      };
      reader.onerror = () => reject(new Error("Unable to read file"));
      reader.readAsDataURL(file);
    });
  };

  const uploadReceipt = async () => {
    if (!file) return setError("Please select a receipt image");
    setLoading(true);
    setError(null);
    try {
      const channel = localChannel;
      const base64 = await readFileAsDataUrl(file);
      const res = await fetch(`/api/registrations/${resolvedUserId}/receipt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentMethod: paymentType,
          paymentChannel: channel,
          filename: file.name,
          fileBase64: base64,
          courseId,
          fullName: fullName.trim(),
          phoneNumber: phoneNumber.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }
      setMessage("success");
      setSuccess(true);
    } catch {
      setError("Upload failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="academy-light-page relative flex min-h-[calc(100vh-64px)] items-center justify-center overflow-hidden bg-gradient-to-br from-cyan-50 via-white to-violet-50 px-3 py-8 sm:px-6 sm:py-10 lg:py-12">
      {/* Animated gradient overlay */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-cyan-300 opacity-10 blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-pink-300 opacity-10 blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        ></div>
      </div>

      <div className="relative z-10 w-full max-w-3xl rounded-3xl border border-slate-200 bg-white p-4 text-slate-800 shadow-xl shadow-violet-950/5 sm:p-7 lg:p-9">
        {!success && !showStatusOnly && (
          <>
            {/* Header with icon */}
            <div className="mb-7 text-center sm:mb-8">
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 via-violet-600 to-pink-500 shadow-lg shadow-violet-500/20 sm:h-16 sm:w-16">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-violet-700">
                ደህንነቱ የተጠበቀ ክፍያ
              </p>
              <h1 className="mb-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                {paymentType === "diaspora"
                  ? "ዓለም አቀፍ ክፍያ"
                  : step === "type-selection"
                    ? "ክፍያውን በምን መክፈል ይፈልጋሉ"
                    : "የሀገር ውስጥ ክፍያ"}
              </h1>
              <p className="mx-auto max-w-md text-sm leading-6 text-slate-600 sm:text-base">
                {paymentType === "diaspora"
                  ? "በ PayPal ወይም በክሬዲት ካርድ በደህንነት ይክፈሉ።"
                  : step === "type-selection"
                    ? "ለእርስዎ የሚስማማውን የክፍያ አማራጭ ይምረጡ።"
                    : "በ Telebirr ወይም CBE ይክፈሉና ደረሰኙን ያስገቡ።"}
              </p>
              {paymentType === "local" && (
                <div className="mx-auto mt-6 flex max-w-md items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  <span className="flex items-center gap-2 text-violet-700">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-cyan-600 to-violet-600 text-[10px] text-white">
                      1
                    </span>{" "}
                    የክፍያ ዘዴ
                  </span>
                  <span className="h-px w-8 bg-slate-200" />
                  <span
                    className={step === "type-selection" ? "" : "text-violet-700"}
                  >
                    <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[10px]">
                      2
                    </span>
                    ዝርዝሮች
                  </span>
                  <span className="h-px w-8 bg-slate-200" />
                  <span className="hidden sm:inline">
                    <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[10px]">
                      3
                    </span>
                    ደረሰኝ
                  </span>
                </div>
              )}
            </div>

            {/* Local payment status and receipt context */}
            {paymentType === "local" && (
              <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-6">
                <div className="mb-4 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-violet-700">
                      ኮርስ
                    </p>
                    <p className="break-words text-base font-bold text-slate-900 sm:text-lg">
                      {courseLabel}
                    </p>
                  </div>
                  <span
                    className={`inline-flex rounded-full px-4 py-2 text-xs font-bold ${statusColor}`}
                  >
                    {statusLabel}
                  </span>
                </div>
                <div className="mb-4 flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    የክፍያ መጠን
                  </span>
                  <span className="text-xl font-bold text-violet-700 sm:text-2xl">
                    {(course?.currency || "ETB") === "ETB"
                      ? `${course?.price?.toLocaleString() ?? "—"} ብር`
                      : `${course?.currency} ${course?.price?.toLocaleString() ?? "—"}`}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-600">
                  {courseStatus === "active"
                    ? "ይህን ኮርስ ማግኘት ይችላሉ። ከዳሽቦርድዎ መማርዎን ይቀጥሉ።"
                    : courseStatus === "processing"
                      ? isPayPalRetry
                        ? "የ PayPal ክፍያው አልተጠናቀቀም። እንደገና ይሞክሩ።"
                        : "ደረሰኙ በግምገማ ላይ ነው።"
                      : courseStatus === "rejected"
                        ? "ደረሰኙ ውድቅ ሆኗል። ዝርዝሩን ያረጋግጡና እንደገና ይላኩ።"
                        : queryUserId
                          ? "ክፍያ ከፈጸሙ በኋላ ደረሰኙን ይላኩ።"
                          : "ክፍያውን ከፈጸሙ በኋላ ደረሰኝ ያስገቡ።"}
                </p>
                {(courseStatus === "active" ||
                  courseStatus === "processing" ||
                  courseStatus === "rejected") && (
                  <div className="mt-4 rounded-xl border border-violet-100 bg-white p-4">
                    <p className="mb-2 font-semibold text-violet-700">
                      የክፍያ ሁኔታ
                    </p>
                    <p className="text-sm text-slate-600">
                      {courseStatus === "active"
                        ? "መዳረሻ ክፍት ነው።"
                        : courseStatus === "processing"
                          ? isPayPalRetry
                            ? "የ PayPal ክፍያውን ከታች እንደገና መጀመር ይችላሉ።"
                            : "ደረሰኙ በግምገማ ላይ ነው።"
                          : "አዲስ ደረሰኝ ይላኩ።"}
                    </p>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {success ? (
          <div className="animate-fadeIn rounded-3xl border border-slate-200 bg-white p-4 text-slate-800 shadow-xl shadow-violet-950/5 sm:p-8">
            {/* Success Icon */}
            <div className="text-center mb-6">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 via-violet-600 to-pink-500 text-white shadow-lg shadow-violet-500/20 animate-bounce">
                <svg
                  className="w-10 h-10"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                </svg>
              </div>
              <h2 className="mb-1 text-2xl font-bold text-slate-900">
                ደረሰኝዎ ተልኳል
              </h2>
              <p className="text-sm text-slate-600">በግምገማ ላይ ነው</p>
            </div>

            {/* Payment Summary Card */}
            <div className="mb-6 space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
              <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-violet-700">
                የክፍያ ዝርዝር
              </p>

              <div className="flex flex-col gap-1 border-b border-slate-200 py-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-slate-500">ስም</span>
                <span className="text-right text-sm font-semibold text-slate-800">
                  {fullName || profile?.fullName || "—"}
                </span>
              </div>

              <div className="flex flex-col gap-1 border-b border-slate-200 py-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-slate-500">ኮርስ</span>
                <span className="text-right text-sm font-semibold text-slate-800">
                  {course?.title || "የተመረጠው ኮርስ"}
                </span>
              </div>

              <div className="flex flex-col gap-1 border-b border-slate-200 py-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-slate-500">የክፍያ መጠን</span>
                <span className="text-lg font-bold text-violet-700">
                  {(course?.currency || "ETB") === "ETB"
                    ? `${course?.price?.toLocaleString() ?? "—"} ብር`
                    : `${course?.currency} ${course?.price?.toLocaleString() ?? "—"}`}
                </span>
              </div>

              <div className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-slate-500">ሁኔታ</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500"></span>
                  በግምገማ ላይ
                </span>
              </div>
            </div>

            {/* Next Steps */}
            <div className="mb-6 rounded-2xl border border-violet-100 bg-violet-50/60 p-4 sm:p-6">
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-violet-800">
                <span className="text-lg">👣</span> ቀጣይ እርምጃዎች
              </p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3 text-sm text-slate-600">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-violet-200 bg-white text-xs font-bold text-violet-700">
                    1
                  </span>
                  <span>የክፍያ ደረሰኝዎ በአስተዳዳሪያችን ይመረመራል።</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-slate-600">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-violet-200 bg-white text-xs font-bold text-violet-700">
                    2
                  </span>
                  <span>ክፍያው ከጸደቀ በኋላ የኮርሱ መዳረሻ ይከፈታል።</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-slate-600">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-violet-200 bg-white text-xs font-bold text-violet-700">
                    3
                  </span>
                  <span>ከዚያ ከዳሽቦርድዎ ትምህርቱን መጀመር ይችላሉ።</span>
                </li>
              </ul>
            </div>

            {/* Waiting Message */}
            <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center sm:p-4">
              <p className="text-sm leading-relaxed text-slate-600">
                እባክዎ ክፍያው እስኪጸድቅ ይጠብቁ።
              </p>
            </div>

            <div className="flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
              <button
                onClick={() => router.push(redirectTo as string)}
                className="w-full rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-6 py-3 font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-600/20 sm:w-auto"
              >
                ወደ ዳሽቦርድ ይሂዱ
              </button>
              <button
                onClick={() => {
                  setSuccess(false);
                  setFile(null);
                  setStep("type-selection");
                  setPaymentType(null);
                  setMessage(null);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-600 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 sm:w-auto"
              >
                አዲስ ደረሰኝ ይላኩ
              </button>
            </div>
          </div>
        ) : showStatusOnly ? (
          <div className="animate-fadeIn rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6 text-center">
              <div
                className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg ${
                  isRejected
                    ? "bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/20"
                    : "bg-gradient-to-br from-cyan-500 via-violet-600 to-pink-500 shadow-violet-500/20"
                }`}
              >
                <svg
                  className="w-10 h-10"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  {isRejected ? (
                    <path d="M6.343 6.343l11.314 11.314m0-11.314L6.343 17.657" />
                  ) : (
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                  )}
                </svg>
              </div>
              <h2
                className={`mb-1 text-2xl font-bold ${isRejected ? "text-rose-700" : "text-slate-900"}`}
              >
                {isRejected
                  ? "ክፍያው አልጸደቀም"
                  : isActive
                    ? "ክፍያው ጸድቋል"
                    : "ክፍያው በግምገማ ላይ ነው"}
              </h2>
              <p
                className={`text-sm ${isRejected ? "text-rose-700" : "text-slate-600"}`}
              >
                {isRejected
                  ? "የክፍያ ማረጋገጫው አልጸደቀም። ዝርዝሩን ያረጋግጡና አዲስ ደረሰኝ ይላኩ።"
                  : isActive
                    ? "ክፍያዎ ጸድቋል፤ ኮርሱን መማር ይችላሉ።"
                    : isRejected
                      ? "እባክዎ ትክክለኛ ደረሰኝ እንደገና ይላኩ።"
                      : "ደረሰኝዎ እየተገመገመ ነው። ከጸደቀ በኋላ እናሳውቅዎታለን።"}
              </p>
            </div>

            <div className="mb-6 space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
              <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-violet-700">
                📄 የክፍያ ዝርዝር
              </p>

              <div className="flex items-center justify-between gap-3 border-b border-slate-200 py-2">
                <span className="text-sm text-slate-500">👤 ተማሪ</span>
                <span className="text-right text-sm font-semibold text-slate-800">
                  {fullName || profile?.fullName || "—"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-b border-slate-200 py-2">
                <span className="text-sm text-slate-500">📚 ኮርስ</span>
                <span className="text-right text-sm font-semibold text-slate-800">
                  {course?.title || "የተመረጠው ኮርስ"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-b border-slate-200 py-2">
                <span className="text-sm text-slate-500">💰 መጠን</span>
                <span className="text-lg font-bold text-violet-700">
                  {(course?.currency || "ETB") === "ETB"
                    ? `${course?.price?.toLocaleString() ?? "—"} ብር`
                    : `${course?.currency} ${course?.price?.toLocaleString() ?? "—"}`}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2">
                <span className="text-sm text-slate-500">📊 ሁኔታ</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                    isActive
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : isRejected
                        ? "border-rose-200 bg-rose-50 text-rose-700"
                        : "border-amber-200 bg-amber-50 text-amber-800"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isActive
                        ? "bg-emerald-500"
                        : isRejected
                          ? "bg-rose-500"
                          : "bg-amber-500"
                    }`}
                  ></span>
                  {isActive
                    ? "ጸድቋል"
                    : isRejected
                      ? "ውድቅ ሆኗል"
                      : "በግምገማ ላይ"}
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
              <button
                onClick={() => router.push(redirectTo as string)}
                className="rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-6 py-3 font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-600/20"
              >
                ← ወደ ዳሽቦርድ ተመለስ
              </button>
              {isRejected ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowRejectedNotice(false);
                    setCourseStatus("none");
                    setStep("type-selection");
                    setPaymentType(null);
                    setMessage(null);
                    setError(null);
                  }}
                  className="w-full rounded-xl border border-rose-300 bg-white px-6 py-3 font-semibold text-rose-700 transition hover:bg-rose-50 sm:w-auto"
                >
                  አዲስ ደረሰኝ ይላኩ
                </button>
              ) : isActive ? (
                <button
                  onClick={() => router.push(`/courses/${courseId}`)}
                  className="rounded-xl border border-emerald-300 bg-white px-6 py-3 font-semibold text-emerald-700 transition hover:bg-emerald-50"
                >
                  ኮርሱን ይክፈቱ
                </button>
              ) : null}
            </div>
          </div>
        ) : step === "type-selection" ? (
          <div className="space-y-5">
            {course && (
              <div className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-semibold text-slate-800">{course.title}</p>
                <p className="font-bold text-violet-700">
                  {(course.currency || "ETB") === "ETB"
                    ? `${course.price.toLocaleString()} ብር`
                    : `${course.currency} ${course.price.toLocaleString()}`}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => proceedToDetails("local")}
                className="group relative flex min-h-44 w-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-cyan-300 hover:shadow-xl hover:shadow-cyan-900/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-200"
              >
                <div className="flex items-start gap-4">
                  <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-600 text-white shadow-md shadow-cyan-700/15 transition-transform duration-200 group-hover:scale-105">
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M3 7h18M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2zm1 12h5"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      የሀገር ውስጥ ክፍያ
                    </h2>
                    <p className="mt-1 text-sm font-medium text-slate-600">
                      Telebirr ወይም CBE Birr
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      ከከፈሉ በኋላ የክፍያ ደረሰኝ ይላኩ።
                    </p>
                  </div>
                </div>

                <span className="mt-5 inline-flex w-full items-center justify-between border-t border-slate-100 pt-4 text-sm font-bold text-cyan-700">
                  የሀገር ውስጥ ክፍያ ይምረጡ
                  <span className="text-lg transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => proceedToDetails("diaspora")}
                className="group relative flex min-h-44 w-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-pink-300 hover:shadow-xl hover:shadow-pink-900/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-pink-200"
              >
                <div className="flex items-start gap-4">
                  <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 text-white shadow-md shadow-pink-700/15 transition-transform duration-200 group-hover:scale-105">
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M3 8h18M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2zm3 9h4"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      ዓለም አቀፍ ክፍያ
                    </h2>
                    <p className="mt-1 text-sm font-medium text-slate-600">
                      PayPal
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      በ PayPal ወይም በክሬዲት ካርድ በደህንነት ይክፈሉ።
                    </p>
                  </div>
                </div>

                <span className="mt-5 inline-flex w-full items-center justify-between border-t border-slate-100 pt-4 text-sm font-bold text-pink-700">
                  PayPal ይምረጡ
                  <span className="text-lg transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => router.push(redirectTo as string)}
                className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-500 transition hover:text-violet-700"
              >
                ← ወደ ኮርሱ ተመለስ
              </button>
            </div>
          </div>
        ) : step === "details" ? (
          <div className="space-y-6">
            {/* Payment Methods for Local */}
            {paymentType === "local" && (
              <div className="space-y-5">
                <p className="text-sm font-semibold text-slate-700">
                  በየትኛው የሀገር ውስጥ ዘዴ መክፈል ይፈልጋሉ?
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setLocalChannel("telebirr")}
                    className={`rounded-2xl border p-4 text-left transition ${
                      localChannel === "telebirr"
                        ? "border-violet-400 bg-violet-50 ring-2 ring-violet-100"
                        : "border-slate-200 bg-white hover:border-violet-200"
                    }`}
                  >
                    <p className="flex items-center gap-2 font-bold text-slate-900">
                      <span className="text-lg">📱</span> Telebirr
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      ወደ Telebirr ቁጥር ይላኩ
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocalChannel("cbbirr")}
                    className={`rounded-2xl border p-4 text-left transition ${
                      localChannel === "cbbirr"
                        ? "border-violet-400 bg-violet-50 ring-2 ring-violet-100"
                        : "border-slate-200 bg-white hover:border-violet-200"
                    }`}
                  >
                    <p className="flex items-center gap-2 font-bold text-slate-900">
                      <span className="text-lg">🏦</span> CBE Birr
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      በንግድ ባንክ ይክፈሉ
                    </p>
                  </button>
                </div>

                {/* Display Selected Local Payment Method */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
                  {localChannel === "telebirr" ? (
                    <div key="telebirr-details">
                      <p className="mb-2 flex items-center gap-2 font-bold text-slate-900">
                        <span className="text-2xl">💰</span> በ Telebirr ይክፈሉ
                      </p>
                      <p className="mt-2 text-sm text-slate-600">
                        የሚከፈለውን ትክክለኛ መጠን ወደዚህ ቁጥር ይላኩ፦{" "}
                        <span className="font-mono font-bold text-violet-700">
                          09009090
                        </span>
                      </p>
                      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-sm">
                        <p className="text-slate-600">
                          የመለያ ስም:{" "}
                          <span className="font-semibold text-slate-900">
                            Adonay TikTok Academy
                          </span>
                        </p>
                        <p className="mt-2 text-slate-600">
                          የክፍያ መጠን:{" "}
                          <span className="text-lg font-bold text-violet-700">
                            {(course?.currency || "ETB") === "ETB"
                              ? `${course?.price?.toLocaleString()} ብር`
                              : `${course?.currency} ${course?.price?.toLocaleString()}`}
                          </span>
                        </p>
                      </div>
                      <div className="mt-4 inline-block rounded-xl border border-slate-200 bg-white p-3">
                        <Image
                          src="/telebirr qrcode.jpeg"
                          alt="Telebirr payment QR code"
                          width={192}
                          height={192}
                          className="object-contain"
                          unoptimized
                        />
                      </div>
                    </div>
                  ) : (
                    <div key="cbbirr-details">
                      <p className="mb-2 flex items-center gap-2 font-bold text-slate-900">
                        <span className="text-2xl">🏦</span> በ CBE Birr ይክፈሉ
                      </p>
                      <p className="mt-2 text-sm text-slate-600">
                        የሚከፈለውን ትክክለኛ መጠን ወደዚህ የባንክ ሂሳብ ይላኩ።
                      </p>
                      <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
                        <p className="text-slate-600">
                          የሂሳብ ስም:{" "}
                          <span className="font-semibold text-slate-900">
                            Adonay TikTok Academy
                          </span>
                        </p>
                        <p className="text-slate-600">
                          የሂሳብ ቁጥር:{" "}
                          <span className="font-mono font-bold text-violet-700">
                            100078787878
                          </span>
                        </p>
                        <p className="text-slate-600">
                          ባንክ:{" "}
                          <span className="font-medium text-slate-900">
                            Commercial Bank of Ethiopia
                          </span>
                        </p>
                        <p className="border-t border-slate-100 pt-3 text-slate-600">
                          የክፍያ መጠን:{" "}
                          <span className="text-lg font-bold text-violet-700">
                            {(course?.currency || "ETB") === "ETB"
                              ? `${course?.price?.toLocaleString()} ብር`
                              : `${course?.currency} ${course?.price?.toLocaleString()}`}
                          </span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Global users go directly to the PayPal checkout page. */}
            {paymentType === "diaspora" && (
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5">
                <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0070ba] text-xl font-black italic text-white shadow-lg shadow-blue-950/40">
                        P
                      </div>
                      <div>
                        <p className="text-lg font-bold text-slate-900">PayPal</p>
                        <p className="text-xs text-slate-500">
                          ዓለም አቀፍ ክፍያ
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      ደህንነቱ የተጠበቀ
                    </span>
                  </div>
                </div>

                <div className="space-y-6 px-5 py-6 sm:px-7 sm:py-8">
                  <div>
                    <p className="text-sm text-slate-500">የኮርሱ ስም</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">
                      {course?.title || "Selected course"}
                    </p>
                  </div>

                  <div className="flex items-end justify-between gap-4 rounded-2xl border border-violet-100 bg-gradient-to-r from-cyan-50 to-violet-50 p-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
                        ዛሬ የሚከፈለው
                      </p>
                      <p className="mt-2 text-sm text-slate-500">
                        ከብር ወደ ዶላር ተቀይሯል
                      </p>
                    </div>
                    <p className="text-2xl font-bold tracking-tight text-violet-700 sm:text-3xl">
                      USD{" "}
                      {course?.price
                        ? (course.price * 0.012).toFixed(2)
                        : "0.00"}
                    </p>
                  </div>

                  <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600">✓</span> ደረሰኝ አያስፈልግም
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600">✓</span> PayPal ወይም ካርድ
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600">✓</span> ደህንነቱ የተጠበቀ
                    </div>
                  </div>

                  {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                      {error}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={startPayPalPayment}
                    disabled={loading || courseStatus !== "none"}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#ffc439] px-5 py-4 text-base font-bold text-[#142c48] shadow-md shadow-amber-900/10 transition hover:-translate-y-0.5 hover:bg-[#ffcf55] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#142c48] border-t-transparent" />
                        PayPal በመክፈት ላይ...
                      </>
                    ) : (
                      <span className="leading-5">
                        ወደ PayPal ይቀጥሉ
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentType(null);
                      setStep("type-selection");
                      setError(null);
                    }}
                    className="w-full text-center text-sm font-semibold text-slate-500 transition hover:text-violet-700"
                  >
                    ወደ ክፍያ ዘዴዎች ተመለስ
                  </button>
                </div>
              </div>
            )}

            {/* Contact details are needed only for local receipt payments. */}
            {paymentType === "local" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <span className="text-lg">📋</span> የክፍያ መረጃዎን ያረጋግጡ
                </p>
                <div className="grid gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      ሙሉ ስም
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-4 focus:ring-violet-100"
                      placeholder="ሙሉ ስምዎን ያስገቡ"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      ስልክ ቁጥር
                    </label>
                    <input
                      type="text"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-4 focus:ring-violet-100"
                      placeholder="ስልክ ቁጥርዎን ያስገቡ"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentType === "local" && error && (
              <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <svg
                  className="w-5 h-5 flex-shrink-0 mt-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {paymentType === "local" && (
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={handleContinue}
                  disabled={loading || courseStatus !== "none"}
                  className="min-h-12 flex-1 rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-5 py-3 font-bold text-white shadow-md shadow-violet-700/15 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                >
                  ወደ ደረሰኝ መጫን ይቀጥሉ
                </button>
                <button
                  onClick={() => {
                    setPaymentType(null);
                    setStep("type-selection");
                    setError(null);
                  }}
                  className="min-h-12 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-600 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                >
                  የክፍያ ዘዴ ቀይር
                </button>
              </div>
            )}
          </div>
        ) : step === "receipt" ? (
          <div className="space-y-5 animate-fadeIn">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-700">
                    ደረጃ 3 • ደረሰኝ
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
                    የክፍያ ደረሰኝዎን ያስገቡ
                  </h3>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 sm:px-4">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  ደህንነቱ የተጠበቀ ማስገቢያ
                </div>
              </div>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                ግልጽ የክፍያ ማረጋገጫ ምስል ይምረጡ። ከ5MB በታች መሆን አለበት።
              </p>

              <div className="mt-6">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
                  className="hidden"
                  id="file-input"
                />
                <label
                  htmlFor="file-input"
                  className="group block cursor-pointer rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-violet-400 hover:bg-violet-50 sm:px-5 sm:py-10"
                >
                  <svg
                    className="mx-auto mb-4 h-12 w-12 text-violet-500 transition duration-200 group-hover:text-pink-600 sm:h-14 sm:w-14"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  <p className="text-base font-semibold text-slate-800 sm:text-lg">
                    የደረሰኝ ምስል ይምረጡ
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    PNG, JPG, GIF • እስከ 5MB
                  </p>
                </label>
              </div>

              {file && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="truncate font-semibold text-slate-800">
                        {file.name}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      ዝግጁ
                    </div>
                  </div>
                  <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <Image
                      src={filePreviewUrl ?? ""}
                      alt="Receipt preview"
                      width={720}
                      height={360}
                      className="w-full max-h-[280px] object-contain"
                      unoptimized
                    />
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                    !
                  </span>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {message && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    ✓
                  </span>
                  <p>{message}</p>
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={uploadReceipt}
                disabled={loading || courseStatus !== "none"}
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-violet-700/15 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="inline-flex h-5 w-5 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
                    በመላክ ላይ...
                  </>
                ) : (
                  <>
                    <span className="text-lg">🚀</span>
                    ደረሰኙን ይላኩ
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setStep("details")}
                className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
              >
                ተመለስ
              </button>
            </div>
          </div>
        ) : (
          <div>No valid step selected</div>
        )}
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <AcademyLoader label="የክፍያ ገጹ በመጫን ላይ ነው..." />
      }
    >
      <PaymentForm />
    </Suspense>
  );
}
