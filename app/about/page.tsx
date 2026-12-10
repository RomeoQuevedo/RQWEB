import type { Metadata } from "next";
import Link from "next/link";
import { AdminShortcut } from "@/components/admin/AdminShortcut";
import { PageHeader } from "@/components/PageHeader";
import { Portrait } from "@/components/Portrait";
import { SectionTitle } from "@/components/SectionTitle";
import { bio, championships, ringStats, site, timeline } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `Biography, ring stats, career timeline and championships of ${site.name}, professional wrestler from ${site.hometown}.`,
  alternates: { canonical: "/about" },
  openGraph: { title: `About ${site.name}`, url: "/about" },
};

export default function AboutPage() {
  return (
    <>
      {/* Hidden admin entrance (Ctrl+Alt+A). Only included by `npm run dev`, never in the deployed site. */}
      {process.env.NODE_ENV === "development" && <AdminShortcut />}
      <PageHeader title="About Romeo" script="De La Habana al ring">
        <p>
          {site.nickname} · Professional wrestler from {site.hometown}.
        </p>
      </PageHeader>

      <section className="section" aria-labelledby="bio-title">
        <div className="container split">
          <Portrait photo="studio" priority />
          <div>
            <SectionTitle id="bio-title" title={bio.sections[0].title} />
            <div className="prose">
              <p>{bio.sections[0].text}</p>
            </div>
            {bio.sections.slice(1).map((s) => (
              <div key={s.title} className="bio-section">
                <h3 className="bio-section__title">{s.title}</h3>
                <div className="prose">
                  <p>{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--panel" aria-labelledby="stats-title">
        <div className="container">
          <SectionTitle id="stats-title" title="Ring stats" />
          <dl className="ring-stats">
            {ringStats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section" aria-labelledby="timeline-title">
        <div className="container">
          <SectionTitle id="timeline-title" title="Career timeline" />
          <ol className="timeline">
            {timeline.map((t, i) => (
              <li key={i}>
                <span className="timeline__year">{t.year}</span>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {championships.length > 0 && (
        <section className="section section--panel" aria-labelledby="titles-title">
          <div className="container">
            <SectionTitle id="titles-title" title="Championships" />
            <ul className="titles">
              {championships.map((c, i) => (
                <li key={i} className="title-card">
                  <span className="accent">{c.promotion}</span>
                  <h3>{c.title}</h3>
                  <p>{c.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container center-page" style={{ paddingBlock: 0 }}>
          <h2 style={{ fontSize: "clamp(2.5rem, 6vw, 3.75rem)", textTransform: "uppercase", textShadow: "4px 4px 0 var(--ink)" }}>
            Book Romeo for your event
          </h2>
          <p>Promoters, press and sponsors — get in touch through the bookings form.</p>
          <Link href="/contact" className="btn btn--pink">
            Bookings &amp; press
          </Link>
        </div>
      </section>
    </>
  );
}
