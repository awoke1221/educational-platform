"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface HeroVideoData {
  embedUrl?: string;
  hlsUrl?: string;
  poster?: string;
  thumbnailUrl?: string;
}

function TrailerVideoPlayer() {
  const [heroVideo, setHeroVideo] = useState<HeroVideoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadHeroVideo() {
      try {
        const response = await fetch("/api/bunny/hero-video");
        if (!response.ok) {
          throw new Error(`Hero video API returned ${response.status}`);
        }

        const json = await response.json();
        if (!json.success || !json.data || !json.data.embedUrl) {
          throw new Error(json.message || "No hero video available");
        }

        if (!cancelled) {
          setHeroVideo(json.data);
        }
      } catch (error) {
        console.warn("Hero video loading failed:", error);
        if (!cancelled) {
          setHasError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadHeroVideo();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div
        className="
          absolute
          inset-0
          flex
          items-center
          justify-center
          bg-black/80
        "
      >
        <p className="text-white/60 text-sm">Loading intro video...</p>
      </div>
    );
  }

  if (hasError || !heroVideo?.embedUrl) {
    return (
      <div
        className="
          absolute
          inset-0
          flex
          items-center
          justify-center
          bg-black/80
        "
      >
        <p className="text-white/60 text-sm">Intro video unavailable</p>
      </div>
    );
  }

  return (
    <iframe
      src={`${heroVideo.embedUrl}?autoplay=true&loop=true&muted=true`}
      className="absolute inset-0 w-full h-full"
      loading="lazy"
      allow="autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
      title="Adonay Documentary"
      sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
    />
  );
}

export default function Home() {
  return (
    <div
      className="relative min-h-screen overflow-hidden bg-[#08090d] text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_10%,rgba(220,38,38,0.16),transparent_35%),radial-gradient(ellipse_at_88%_44%,rgba(220,38,38,0.10),transparent_32%)]"
      />
      <main className="relative mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14 lg:px-10 lg:pb-24 lg:pt-20">
        <section className="grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
          <div className="max-w-2xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-400/[0.07] px-3.5 py-2 text-xs font-semibold tracking-[0.12em] text-red-200 sm:text-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                PERSONAL &amp; BUSINESS TIKTOK TRAINING
              </div>
              <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                Turn your ideas into
                <span className="mt-1 block bg-gradient-to-r from-red-300 via-rose-400 to-orange-200 bg-clip-text pb-2 text-transparent">
                  meaningful growth.
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-white/65 sm:text-lg sm:leading-8">
                Learn to create content, grow your TikTok presence, and build
                with confidence—whether you are growing a personal brand or a
                business.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/courses"
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-red-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/40 transition hover:-translate-y-0.5 hover:bg-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
                >
                  Explore courses
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 12h14m-6-6 6 6-6 6"
                    />
                  </svg>
                </Link>
                <Link
                  href="/in-person-training"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white/85 transition hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
                >
                  In-person training
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-5 text-sm text-white/55">
                <span className="inline-flex items-center gap-2">
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 text-red-300"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      d="M12 6.5v11m-5.5-5.5h11M4.75 4.75h14.5v14.5H4.75z"
                    />
                  </svg>
                  Practical lessons
                </span>
                <span className="inline-flex items-center gap-2">
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 text-red-300"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      d="M12 3.75 19 7v5c0 4.1-2.8 7.3-7 8.25C7.8 19.3 5 16.1 5 12V7l7-3.25Z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      d="m9 12 2 2 4-4"
                    />
                  </svg>
                  Learn at your pace
                </span>
              </div>
          </div>

          <div className="relative mx-auto w-full max-w-2xl">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-red-500/20 via-transparent to-orange-300/10 blur-2xl"
              />
              <div className="relative rounded-3xl border border-white/10 bg-[#111217] p-2 shadow-2xl shadow-black/50 sm:p-3">
                <div className="flex items-center justify-between gap-4 px-3 pb-3 pt-1 sm:px-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40">
                      Welcome to
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white/90 sm:text-base">
                      Adonay TikTok Academy
                    </p>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/55">
                    Watch intro
                  </span>
                </div>
                <div className="relative aspect-video overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
                  <TrailerVideoPlayer />
                </div>
              </div>
          </div>
        </section>

        <section
          aria-label="What you can learn"
          className="mt-16 grid gap-3 border-t border-white/10 pt-8 sm:mt-20 sm:grid-cols-3 sm:gap-5 lg:mt-24"
        >
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-red-300">
                01
              </span>
              <h2 className="mt-3 text-base font-semibold text-white">
                Create with purpose
              </h2>
              <p className="mt-2 text-sm leading-6 text-white/55">
                Shape clear ideas into content people want to watch.
              </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-red-300">
                02
              </span>
              <h2 className="mt-3 text-base font-semibold text-white">
                Build your presence
              </h2>
              <p className="mt-2 text-sm leading-6 text-white/55">
                Develop a consistent voice and a stronger personal brand.
              </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-red-300">
                03
              </span>
              <h2 className="mt-3 text-base font-semibold text-white">
                Grow your business
              </h2>
              <p className="mt-2 text-sm leading-6 text-white/55">
                Use short-form video to connect with more potential customers.
              </p>
          </div>
        </section>
      </main>
    </div>
  );
}
