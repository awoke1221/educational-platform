import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BrandPartnerCarousel from "@/components/BrandPartnerCarousel";
import BrandAgreementCarousel from "@/components/BrandAgreementCarousel";

export const metadata: Metadata = {
  title: "ስለ አዶናይ | Adonay TikTok Academy",
  description:
    "አዶናይን፣ የዲጂታል ሚዲያ ስትራቴጂውን እና የAdonay TikTok Academy ተልዕኮን ይወቁ።",
};

const careerMetrics = [
  { value: "6.5M+", label: "ተከታዮች" },
  { value: "554.6M+", label: "ጠቅላላ ላይኮች" },
  { value: "1.3B+", label: "እይታዎች በሁለት ወራት" },
  { value: "728M+", label: "እይታዎች በአንድ ወር" },
  {
    value: "",
    label: "ከ 12 ትላልቅ ካምፓኒዎች ጋር የብራንድ አምባሳደር ስምምነቶች",
  },
];

const expertiseAreas = [
  "በተከታታይ ቫይራል የሚሆን ይዘት መፍጠር",
  "የግል ብራንድ ግንባታ",
  "የታዳሚዎች ዕድገት",
  "የTikTok ዕድገት ስትራቴጂ",
  "የይዘት ሳይኮሎጂ",
  "የታሪክ አቀራረብ ጥበብ",
  "በካሜራ ፊት በራስ መተማመን",
  "የይዘት ገቢ ማስገኛ ስልቶች",
  "የዲጂታል ተፅዕኖ ግንባታ",
];

const awards = [
  "በአንድ ምሽት አራት ሽልማቶችን የማግኘት ስኬት",
  "በዲጂታል ይዘት ፈጠራና በማህበራዊ ሚዲያ ተፅዕኖ ያገኘው እውቅና",
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-bold tracking-[0.18em] text-violet-700">
      {children}
    </p>
  );
}

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-slate-50 text-slate-900">
      <BrandPartnerCarousel />

      <section className="relative isolate overflow-hidden bg-gradient-to-br from-cyan-50 via-white to-violet-50">
        <div
          aria-hidden="true"
          className="absolute -left-32 top-12 h-72 w-72 rounded-full bg-cyan-200/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-pink-200/35 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.05fr_.95fr] lg:gap-14 lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-xs font-bold tracking-[0.16em] text-violet-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-gradient-to-r from-cyan-500 to-pink-500" />
              ADONAY TIKTOK ACADEMY
            </p>
            <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl">
              አዶናይ ብርሃኔ
            </h1>
            <p className="mt-2 text-sm font-bold leading-7 text-violet-700 sm:text-base">
              የተፅዕኖ ግንባታ ባለሙያ
              <span className="mx-2 text-slate-300">·</span>
              የዲጂታል ሚዲያ ስትራቴጂስት
              <span className="mx-2 text-slate-300">·</span>
              የግል ብራንድ መሪ
            </p>
            <p className="mt-2 text-xs font-semibold tracking-wide text-slate-500 sm:text-sm">
              የAdonay TikTok Academy መስራችና ዋና ሥራ አስፈጻሚ
            </p>
            <p className="mt-6 max-w-xl text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl">
              ትኩረትን ወደ ተፅዕኖ፣ ተፅዕኖን ወደ ዕድል፣ ዕድልን ወደ ትልቅ ስኬት!
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-cyan-300/50 via-violet-300/40 to-pink-300/50 blur-2xl"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-white/80 bg-white shadow-2xl shadow-violet-900/10">
              <Image
                src="/adonay.jpg"
                alt="የአዶናይ ብርሃኔ ፎቶ"
                fill
                priority
                sizes="(max-width: 768px) 90vw, 440px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <p className="text-xl font-bold text-white">አዶናይ ብርሃኔ</p>
                <p className="mt-1 text-sm text-white/80">
                  የAdonay TikTok Academy መስራችና ዋና ሥራ አስፈጻሚ
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="የአዶናይ ስኬቶች"
        className="relative z-10 mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-8 sm:px-6 md:grid-cols-5 lg:px-8"
      >
        {careerMetrics.map((metric, index) => (
          <div
            key={metric.label}
            className={`rounded-2xl border border-slate-200/80 bg-white px-4 py-4 shadow-lg shadow-slate-900/5 ${
              index === careerMetrics.length - 1
                ? "col-span-2 flex items-center justify-center text-center md:col-span-1"
                : "text-center"
            }`}
          >
            {metric.value && (
              <p className="bg-gradient-to-r from-cyan-700 via-violet-700 to-pink-600 bg-clip-text text-2xl font-black text-transparent sm:text-3xl">
                {metric.value}
              </p>
            )}
            <p
              className={`text-xs leading-5 text-slate-500 sm:text-sm ${
                metric.value
                  ? "mt-2 max-w-36 font-medium"
                  : "max-w-48 font-semibold"
              }`}
            >
              {metric.label}
            </p>
          </div>
        ))}
      </section>

      <BrandAgreementCarousel />

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 sm:py-14 lg:grid-cols-[.8fr_1.2fr] lg:gap-14 lg:px-8">
        <div>
          <SectionLabel>ማን ነው አዶናይ?</SectionLabel>
          <h2 className="mt-3 text-3xl font-black leading-tight text-slate-900 sm:text-4xl">
            ተፅዕኖን ከተግባር ጋር የሚያገናኝ
          </h2>
          <div className="mt-6 rounded-2xl border border-violet-100 bg-gradient-to-br from-white to-violet-50 p-5 shadow-sm sm:p-6">
            <p className="text-lg font-bold leading-8 text-slate-800">
              “ሰዎች ይዘትን ብቻ አይከተሉም፤ ከይዘቱ ጀርባ ያለውን ሰው ይከተላሉ።”
            </p>
            <p className="mt-3 text-sm font-semibold text-violet-700">
              — የአዶናይ ፍልስፍና
            </p>
          </div>
        </div>
        <div>
          <p className="text-sm leading-7 text-slate-600 sm:text-base">
            አዶናይ በኢትዮጵያ የዲጂታል ሚዲያ ዘርፍ ከፍተኛ ተፅዕኖ ካላቸው የይዘት
            ፈጣሪዎች፣ የግል ብራንድ ገንቢዎች እና የዲጂታል ተፅዕኖ ፈጣሪዎች አንዱ ነው።
          </p>
          <details className="group mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm open:border-violet-200">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-bold text-violet-700 transition hover:bg-violet-50/70 sm:px-6">
              <span>ሙሉ ታሪኩን ያንብቡ</span>
              <svg
                aria-hidden="true"
                className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="m19 9-7 7-7-7"
                />
              </svg>
            </summary>
            <div className="space-y-4 border-t border-slate-100 px-5 py-5 text-sm leading-7 text-slate-600 sm:px-6">
              <p>
                በሰዎች ትኩረት፣ ስሜት፣ ታሪክ አቀራረብ እና የግንኙነት ጥበብ ላይ ለዓመታት
                በማተኮር፣ ሚሊዮኖችን የሚያዝናኑ፣ የሚያነሳሱ እና የሚያስተሳስሩ ይዘቶችን
                በመፍጠር ልዩ ስኬት አስመዝግቧል።
              </p>
              <p>
                እሱ ስኬትን በተከታዮች ቁጥር ብቻ አይለካም። በሰዎች ልብ ውስጥ
                በሚፈጥረው ተፅዕኖ፣ በሚገነባው እምነት እና በሚፈጥረው እውነተኛ ግንኙነት
                ይለካዋል።
              </p>
              <p>
                የአዶናይ የስኬት ምስጢር ቪዲዮ መለጠፍ ብቻ አይደለም። ሰዎች ምን
                እንደሚስባቸው፣ ምን እንደሚያስቆማቸው፣ ምን እንደሚያስለቅሳቸው፣ ምን
                እንደሚያስቃቸው እና ምን እንደሚያጋሩ በተግባር በመረዳት ላይ የተመሰረተ ነው።
              </p>
              <p>
                በዓመታት የራሱ ልምድና ሙከራ ያገኘውን እውቀት በመጠቀም፣ አዳዲስ የይዘት
                ፈጣሪዎች ከዜሮ ተነስተው ታዳሚ እንዲገነቡ፣ ሚሊዮኖች የሚደርስ እይታ
                እንዲያገኙ እና የራሳቸውን የግል ብራንድ እንዲገነቡ ይረዳል።
              </p>
            </div>
          </details>
        </div>
      </section>

      <section className="bg-gradient-to-br from-cyan-50 via-white to-violet-50 py-10 sm:py-12">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:px-8">
          <div>
            <SectionLabel>ሙያዊ ልዩ ብቃቶች</SectionLabel>
            <h2 className="mt-3 text-2xl font-black text-slate-900 sm:text-3xl">
              ከሀሳብ ወደ ተፅዕኖ
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              በተግባር የተፈተኑ የይዘትና የዲጂታል ዕድገት ችሎታዎች።
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {expertiseAreas.map((area) => (
              <span
                key={area}
                className="rounded-full border border-violet-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm sm:text-sm"
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div>
            <SectionLabel>ሽልማቶችና እውቅናዎች</SectionLabel>
            <h2 className="mt-3 text-2xl font-black text-slate-900 sm:text-3xl">
              የሥራ ውጤት የታየበት ጉዞ
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <article className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <div className="relative aspect-[4/5]">
                <Image
                  src="/2025 tiktok creative award.jpg"
                  alt="አዶናይ ብርሃኔ የ2025 TikTok Creative Award ሽልማት ሲቀበል"
                  fill
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 360px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <p className="absolute inset-x-0 bottom-0 p-4 text-sm font-bold leading-6 text-white">
                  የ2025 TikTok Creative Award ሽልማት
                </p>
              </div>
            </article>
            <div className="grid gap-3">
            {awards.map((award) => (
              <article
                key={award}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
              >
                <span className="text-xl" aria-hidden="true">
                  🏆
                </span>
                <p className="mt-3 text-sm font-semibold leading-6 text-slate-700">
                  {award}
                </p>
              </article>
            ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-cyan-50 to-violet-50 p-6 shadow-lg shadow-violet-900/5 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:p-10">
          <div className="max-w-3xl">
            <SectionLabel>የተማሪዎች የስኬት ታሪኮች</SectionLabel>
            <h2 className="mt-3 text-2xl font-black text-slate-900 sm:text-3xl">
              ከትምህርት ወደ እውነተኛ ውጤት
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
              ተማሪዎች የተማሩትን በተግባር በመተግበር በይዘት ፈጠራ፣ በታዳሚ ዕድገት እና
              በግል ብራንድ ግንባታ አስደናቂ ውጤቶችን እያስመዘገቡ ነው።
            </p>
          </div>
          <Link
            href="/testimonials"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-pink-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-900/15 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
          >
            የተማሪዎችን ስኬት ይመልከቱ
            <span aria-hidden="true">←</span>
          </Link>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-3xl bg-slate-900 px-6 py-8 text-center text-white shadow-2xl shadow-slate-900/10 sm:px-12 sm:py-10">
          <SectionLabel>የወደፊት ተልዕኮ</SectionLabel>
          <p className="mx-auto mt-4 max-w-3xl text-lg font-bold leading-relaxed sm:text-xl">
            ሰዎች ማንነታቸውን እንዲያውቁ፣ ድምፃቸውን እንዲያሰሙ፣ ተፅዕኖ እንዲፈጥሩ እና
            ዘላቂ የግል ብራንድ እንዲገነቡ ማገዝ።
          </p>
          <p className="mt-5 text-xs font-black tracking-[0.13em] text-cyan-200 sm:text-sm">
            BUILD INFLUENCE. BECOME UNFORGETTABLE.
          </p>
          <p className="mt-2 text-sm text-white/70">
            አዶናይ። ትኩረትን ይስባል። ተፅዕኖን ይፈጥራል። ታሪክን ይተዋል።
          </p>
        </div>
      </section>
    </main>
  );
}
