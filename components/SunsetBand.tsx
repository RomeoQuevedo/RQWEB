import { PalmSilhouette } from "./art/Decor";

/** Full-width sunset band with a script line between two palms. */
export function SunsetBand({ text, lang = "es" }: { text: string; lang?: string }) {
  return (
    <div className="band">
      <PalmSilhouette className="band__palm band__palm--left" />
      <p className="band__text script" lang={lang}>
        {text}
      </p>
      <PalmSilhouette className="band__palm band__palm--right" />
    </div>
  );
}
