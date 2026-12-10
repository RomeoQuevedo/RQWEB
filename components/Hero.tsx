import Link from "next/link";
import { site } from "@/lib/site";
import { HavanaArt, MiamiRingArt, MiamiSunsetArt } from "./art/HeroArt";
import { ThemePlayer } from "./ThemePlayer";

/** Poster collage: one large Miami sunset panel with the name, plus "La Habana" and "Miami" panels. */
export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-name">
      <div className="hero__grid">
        <div className="hero__panel hero__panel--main">
          <MiamiSunsetArt />
          <div className="hero__copy">
            <p className="hero__tagline script neon-pink" lang="es">
              {site.tagline}
            </p>
            <h1 id="hero-name" className="hero__name">
              <span className="hero__line">{site.firstName}</span>
              <span className="hero__line">{site.lastName}</span>
            </h1>
            <p className="hero__nickname" lang="es">
              {site.nickname}
            </p>
            <p className="hero__lede">{site.heroLede}</p>
            <div className="btn-row">
              <Link href="/store" className="btn btn--pink">
                Shop merch
              </Link>
              <Link href="/events" className="btn btn--sand">
                See next match
              </Link>
            </div>
            <ThemePlayer />
          </div>
        </div>

        <div className="hero__panel hero__panel--havana">
          <HavanaArt />
          <span className="hero__city script neon-pink" lang="es">
            La Habana
          </span>
        </div>

        <div className="hero__panel hero__panel--miami">
          <MiamiRingArt />
          <span className="hero__city script neon-teal">Miami</span>
        </div>
      </div>
    </section>
  );
}
