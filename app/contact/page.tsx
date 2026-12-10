import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { SocialIcon } from "@/components/Icons";
import { PageHeader } from "@/components/PageHeader";
import { site, socials } from "@/lib/site";

export const metadata: Metadata = {
  title: "Bookings & press",
  description: `Book ${site.name} for your event, or reach out for press and sponsorship.`,
  alternates: { canonical: "/contact" },
  openGraph: { title: `Bookings & press · ${site.name}`, url: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Bookings & press" script="Hablemos">
        <p>Promoters, media and brands — tell us about your event or project and we&apos;ll be in touch.</p>
      </PageHeader>
      <section className="section">
        <div className="container contact-layout">
          <ContactForm />
          <aside className="contact-aside" aria-label="Other ways to reach us">
            <div>
              <h2>Bookings</h2>
              <p>Include the event date, city, promotion and the type of match you have in mind.</p>
            </div>
            <div>
              <h2>Press</h2>
              <p>Interview requests, photo assets and media credentials.</p>
            </div>
            <div>
              <h2>Sponsorship</h2>
              <p>Brand partnerships, gear and appearances.</p>
            </div>
            <div>
              <h2>Email</h2>
              <p>
                <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
              </p>
            </div>
            <div>
              <h2>Follow</h2>
              <ul className="contact-socials">
                {socials.map((s) => (
                  <li key={s.platform}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      <SocialIcon platform={s.platform} size={18} />
                      {s.label}
                      <span className="visually-hidden"> (opens in new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
