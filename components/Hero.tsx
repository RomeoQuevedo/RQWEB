import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { MiamiSunsetArt } from "./art/HeroArt";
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
          <Image
            src="/images/romeo-habana.jpg"
            alt="Romeo Quevedo in a white suit on a cobblestone street in La Habana at sunset, with a classic car and the Malecón behind him"
            fill
            priority
            sizes="(min-width: 900px) 35vw, 50vw"
            className="hero__photo"
          />
          <span className="hero__city script neon-pink" lang="es">
            La Habana
          </span>
        </div>

        <div className="hero__panel hero__panel--miami">
          <Image
            src="/images/romeo-miami.jpg"
            alt="Romeo Quevedo on the Miami waterfront at sunset, next to a classic car and palm trees"
            fill
            priority
            sizes="(min-width: 900px) 35vw, 50vw"
            className="hero__photo"
          />
          <span className="hero__city script neon-teal">Miami</span>
        </div>
      </div>
    </section>
  );
}
