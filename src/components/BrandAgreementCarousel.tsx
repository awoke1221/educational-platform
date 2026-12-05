import Image from "next/image";
import { brandPartners } from "./BrandPartnerCarousel";
import styles from "./BrandAgreementCarousel.module.css";

function AgreementCards({ decorative = false }: { decorative?: boolean }) {
  return brandPartners.map((partner) => (
    <article
      key={partner.name}
      className={styles.card}
      aria-hidden={decorative || undefined}
    >
      <div className={styles.photoFrame}>
        <Image
          src={partner.agreement}
          alt={
            decorative
              ? ""
              : `ከ${partner.name} ጋር የተደረገው የትብብር ስነ-ስርዓት`
          }
          fill
          sizes="(max-width: 640px) 78vw, (max-width: 1024px) 42vw, 320px"
          className={styles.photo}
        />
      </div>
      <div className={styles.caption}>
        <span className={styles.captionDot} aria-hidden="true" />
        <p>{partner.name}</p>
      </div>
    </article>
  ));
}

export default function BrandAgreementCarousel() {
  return (
    <section
      aria-label="የንግድ ትብብር ስነ-ስርዓቶች"
      className={styles.section}
    >
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>የስምምነት ፕሮግራም</p>
          <h2 className={styles.title}>የትብብር ስነ-ስርዓቶች</h2>
          <p className={styles.description}>
            ከአጋር ድርጅቶች ጋር የተደረጉ የብራንድ አምባሳደር ስምምነቶች።
          </p>
        </div>
        <p className={styles.total}>08 ቅጽበቶች</p>
      </div>

      <div className={styles.viewport}>
        <div className={styles.track}>
          <div className={styles.group}>
            <AgreementCards />
          </div>
          <div className={styles.group} aria-hidden="true">
            <AgreementCards decorative />
          </div>
        </div>
      </div>

      <p className={styles.note}>
        የስምምነት ፕሮግራሙ ፎቶዎች በራስ-ሰር ይቀያየራሉ · መዳፊት ሲያርፍባቸው ይቆማሉ
      </p>
    </section>
  );
}
