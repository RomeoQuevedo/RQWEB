// Site-wide editable content: identity, bio, stats, socials and navigation.
// Everything marked TODO is placeholder copy — replace with real, verified data.

export const site = {
  name: "Romeo Quevedo",
  firstName: "Romeo",
  lastName: "Quevedo",
  nickname: "“El Cubano”",
  hometown: "La Habana, Cuba",
  // Brand line shown in neon script on the hero
  tagline: "De La Habana a Miami",
  description:
    "Official website and merch store of Romeo Quevedo, professional wrestler from La Habana, Cuba. De La Habana a Miami: events, bookings and official merchandise.",
  // Short intro under the name on the home hero
  heroLede:
    "6'1\", 280 lbs of explosive energy from the island of Cuba, with championships across the US and Puerto Rico.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  // Bookings / press inbox, shown on the Contact page
  contactEmail: "elcubanorq@gmail.com",
};

// Songs played from the home hero (files live in /public/audio). Each gets its own button, shown
// in capitals ("PLAY CUBA LIBRE"). The first song plays once on its own when the site is opened.
export const themeSongs = [
  { id: "cuba-libre", src: "/audio/cuba-libre.m4a", title: "Cuba Libre" },
  { id: "la-presion", src: "/audio/la-presion.m4a", title: "La Presión" },
  { id: "asere-asere", src: "/audio/asere-asere.m4a", title: "Asere Asere" },
];

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/events", label: "Events" },
  { href: "/store", label: "Store" },
  { href: "/contact", label: "Contact" },
] as const;

export type SocialPlatform = "instagram" | "x" | "youtube" | "tiktok" | "facebook";

// Romeo's official profiles, shown in the footer and on the Contact page
export const socials: { platform: SocialPlatform; label: string; url: string }[] = [
  { platform: "facebook", label: "Facebook", url: "https://www.facebook.com/TheOfficialCubanoRQ" },
  { platform: "youtube", label: "YouTube", url: "https://www.youtube.com/@ELCUBANORQ" },
  { platform: "instagram", label: "Instagram", url: "https://www.instagram.com/theofficialcubanorq" },
];

// TODO: replace with real numbers — "00" values are obvious placeholders
export const stats = [
  { value: "00", label: "Victorias" },
  { value: "00", label: "Titles" },
  { value: "00", label: "Years active" },
  { value: "00", label: "Countries" },
];

// Romeo's biography (About page) and the short version on the home page
export const bio = {
  teaserQuote: "“De La Habana para el mundo.”",
  teaser:
    "From the mean streets of Cuba, Romeo Quevedo knew he wanted to wrestle, and to be the BAD GUY, for as long as he can remember. Today El Cubano brings the energy, the presence and the legitimacy that have earned him championships across the US and Puerto Rico.",
  sections: [
    {
      title: "Meet Romeo Quevedo",
      text: "From the mean streets of the island of Cuba, standing at 6'1\", Romeo Quevedo discovered his passion for WRESTLING, and for becoming the BAD GUY, as far back as he can remember. What started as a passion became a REALITY, evolving into a legendary career that has captivated millions worldwide.",
    },
    {
      title: "El Cubano",
      text: "Known for his explosive energy, technical precision and unwavering determination, El Cubano weighs in at 280 lbs yet performs like athletes HALF his size, moving like cheat codes have been enabled. This man brings the ENERGY, the presence and the legitimacy that have earned him championships across multiple promotions in the US and Puerto Rico.",
    },
  ],
};

// Ring stats (TODO: fill in the remaining TBD values)
export const ringStats = [
  { label: "Height", value: "6'1\"" },
  { label: "Weight", value: "280 lbs" },
  { label: "Hometown", value: "La Habana, Cuba" },
  { label: "Finisher", value: "Finisher name TBD" },
  { label: "Signature moves", value: "Move one · Move two · Move three" },
  { label: "Trained by", value: "TBD" },
];

// TODO: replace with real career milestones (newest last)
export const timeline = [
  { year: "20XX", title: "Placeholder: first training", text: "Where and with whom Romeo began training." },
  { year: "20XX", title: "Placeholder: debut match", text: "Date, promotion and opponent of the professional debut." },
  { year: "20XX", title: "Placeholder: first tour abroad", text: "The first international bookings outside Cuba." },
  { year: "20XX", title: "Placeholder: breakthrough moment", text: "A defining match, storyline or championship run." },
];

// TODO: replace with real championships — leave empty to hide the section
export const championships: { title: string; promotion: string; detail: string }[] = [
  { title: "Championship title (placeholder)", promotion: "Promotion TBA", detail: "Year won · reign length" },
  { title: "Championship title (placeholder)", promotion: "Promotion TBA", detail: "Year won · reign length" },
];
