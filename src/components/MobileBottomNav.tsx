"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

interface UserInfo {
  profileImage?: string;
}

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [token, setToken] = useState<string>("");
  const [user, setUser] = useState<UserInfo | null>(null);
  const [userImageFailed, setUserImageFailed] = useState(false);

  useEffect(() => {
    const syncAuthState = () => {
      const storedToken = localStorage.getItem("token") || "";
      const storedUser = localStorage.getItem("user");
      setToken(storedToken);

      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          setUserImageFailed(false);
        } catch {
          localStorage.removeItem("user");
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    syncAuthState();

    const handleStorage = () => {
      syncAuthState();
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [pathname]);

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  const profilePath = token ? "/dashboard" : "/auth/login";

  const navItems = [
    {
      path: "/",
      label: "Home",
      icon: (active: boolean) => (
        <svg
          className={`w-6 h-6 ${active ? "text-cyan-600" : "text-slate-500"}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 12l2-3m0 0l7-4 7 4M5 9v10a1 1 0 001 1h3m10-11l2 3m-2-3v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
          />
        </svg>
      ),
    },
    {
      path: "/courses",
      label: "Courses",
      icon: (active: boolean) => (
        <svg
          className={`w-6 h-6 ${active ? "text-violet-600" : "text-slate-500"}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
      ),
    },
    {
      path: profilePath,
      label: token ? "Profile" : "Sign In",
      icon: (active: boolean) => {
        if (user?.profileImage && !userImageFailed) {
          return (
            <img
              src={user.profileImage}
              alt="Profile"
              onError={() => setUserImageFailed(true)}
              className={`w-6 h-6 rounded-full ${active ? "ring-2 ring-violet-500 ring-offset-2" : ""}`}
            />
          );
        }

        return (
          <svg
            className={`w-6 h-6 ${active ? "text-violet-600" : "text-slate-500"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        );
      },
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-cyan-100 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] z-50 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex-1 flex flex-col items-center justify-center py-3 px-2 transition-colors ${
                active
                  ? "bg-gradient-to-b from-cyan-50 via-violet-50 to-white text-violet-700"
                  : "text-slate-600 hover:bg-cyan-50/60 hover:text-cyan-700"
              }`}
            >
              {item.icon(active)}
              <span
                className={`text-xs mt-1 text-center ${active ? "bg-gradient-to-r from-cyan-700 via-violet-700 to-pink-600 bg-clip-text text-transparent font-bold" : "text-slate-600"}`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
