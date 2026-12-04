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
        className="absolute inset-0 flex items-center justify-center bg-slate-950/80"
      >
        <p className="text-sm text-white/70">የመግቢያ ቪዲዮው በመጫን ላይ ነው...</p>
      </div>
    );
  }

  if (hasError || !heroVideo?.embedUrl) {
    return (
      <div
        className="absolute inset-0 flex items-center justify-center bg-slate-950/80"
      >
        <p className="text-sm text-white/70">የመግቢያ ቪዲዮው አልተገኘም።</p>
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
      title="የአዶናይ ቲክቶክ አካዳሚ የመግቢያ ቪዲዮ"
      sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
    />
  );
}

export default function Home() {
  return (
    <div className="relative min-h-[calc(100dvh-4rem)] overflow-hidden bg-gradient-to-br from-slate-50 via-white to-cyan-50/50 text-slate-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(34,211,238,0.12),transparent_42%)]"
      />
      <main
        lang="am"
        className="relative mx-auto flex w-full max-w-4xl flex-col items-center px-5 pb-10 pt-9 text-center sm:px-8 sm:pb-14 sm:pt-14 lg:pt-16"
      >
        <h1 className="max-w-3xl text-[24px] font-black leading-[1.5] tracking-tight sm:text-3xl sm:leading-[1.55] md:text-4xl">
          <span className="block">📱 ስክሮል ማድረግ ይብቃህ!</span>
          <span className="block bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 bg-clip-text text-transparent">
            🚀 ተማር፣ ፍጠር፣ እደግ!
          </span>
          <span className="mt-1 block">
            ከተመልካችነት ወደ ተፅዕኖ ፈጣሪነት ተሸጋገር!
          </span>
        </h1>

        <div className="mt-7 w-full max-w-3xl sm:mt-9">
          <div className="relative overflow-hidden rounded-2xl bg-black shadow-[0_18px_50px_rgba(15,23,42,0.16)] ring-1 ring-slate-900/10 sm:rounded-[22px]">
            <div className="relative aspect-video w-full">
              <TrailerVideoPlayer />
            </div>
          </div>
        </div>

        <Link
          href="/courses"
          className="group mt-6 inline-flex min-h-14 w-full max-w-md items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-cyan-500 via-violet-600 to-pink-500 px-7 py-4 text-base font-extrabold text-white shadow-[0_12px_30px_rgba(124,58,237,0.2)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgba(124,58,237,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-600 sm:mt-7 sm:min-h-16 sm:text-lg"
        >
          የትምህርት ኮርሶችን ይመልከቱ
          <svg
            aria-hidden="true"
            className="h-5 w-5 transition-transform group-hover:translate-x-1"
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
      </main>
    </div>
  );
}
