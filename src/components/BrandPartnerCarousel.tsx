import Image from "next/image";
import styles from "./BrandPartnerCarousel.module.css";

export const brandPartners = [
  {
    name: "Afalagi Trading PLC",
    image: "/afalagi.jpg",
    agreement: "/afalagi agraement.jpg",
  },
  {
    name: "AXOVA",
    image: "/axova.jpg",
    agreement: "/axova agreament.jpg",
  },
  {
    name: "2F Properties",
    image: "/2f properties.jpg",
    agreement: "/2f properties agreament.jpg",
  },
  {
    name: "Popular Electronics",
    image: "/popular electronics.jpg",
    agreement: "/popular electronics agreament.jpg",
  },
  {
    name: "Royal Higher Specialized Dental Clinic",
    image: "/royal higher specialized dental clinic.jpg",
    agreement: "/royal higher specialized dental clinic agreament.jpg",
  },
  {
    name: "Solina Home Shopping",
    image: "/solina home shopping.jpg",
    agreement: "/solina home shoping agreament.jpg",
  },
  {
    name: "Teklehaimanot General Hospital",
    image: "/teklehaimanot general hospital.jpg",
    agreement: "/teklehaimanot general hospital agreament.jpg",
  },
  {
    name: "አደይ Expo and Festival",
    image: "/አደይ expo and festival.jpg",
    agreement: "/adey expo and festival agreament.jpg",
  },
];

function PartnerCards({ decorative = false }: { decorative?: boolean }) {
  return brandPartners.map((partner) => (
    <article
      key={partner.name}
      className={styles.card}
      aria-hidden={decorative || undefined}
    >
      <div className={styles.logoFrame}>
        <Image
          src={partner.image}
          alt={decorative ? "" : `${partner.name} logo`}
          fill
          sizes="(max-width: 640px) 210px, 250px"
          className={styles.logo}
        />
      </div>
      <p className={styles.partnerName}>{partner.name}</p>
    </article>
  ));
}

export default function BrandPartnerCarousel() {
  return (
    <section
      aria-label="የአዶናይ የብራንድ አምባሳደር ስምምነቶች"
      className={styles.section}
    >
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>የንግድ አጋርነት</p>
          <h2 className={styles.title}>
            የአዶናይ የብራንድ አምባሳደር ስምምነቶች
          </h2>
          <p className={styles.description}>
            ከ12 የንግድ አጋሮች ጋር የተመሰረቱ የእምነትና የተፅዕኖ ግንኙነቶች።
          </p>
        </div>
        <div className={styles.count} aria-label="ከ12 አጋሮች 8 ሎጎዎች">
          <span>08</span>
          <span className={styles.countDivider}>/</span>
          <span className={styles.countTotal}>12</span>
        </div>
      </div>

      <div className={styles.viewport}>
        <div className={styles.track}>
          <div className={styles.group}>
            <PartnerCards />
          </div>
          <div className={styles.group} aria-hidden="true">
            <PartnerCards decorative />
          </div>
        </div>
      </div>

      <p className={styles.note}>
        የሎጎዎቹ ማሳያ በራስ-ሰር ይንቀሳቀሳል · መዳፊት ሲያርፍበት ይቆማል
      </p>
    </section>
  );
}
