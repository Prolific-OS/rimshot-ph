/** Brand facts taken from rimshot.ph, the owner's Drive, Shopee and TikTok (2026-12-02). */

export const contact = {
  email: "rimshot.ph@gmail.com",
  phone: "0995 436 4923",
  phoneHref: "tel:+639954364923",
};

export const socials = [
  { label: "Facebook", href: "https://www.facebook.com/RimshotPH" },
  { label: "Instagram", href: "https://www.instagram.com/rimshotph" },
  { label: "TikTok", href: "https://www.tiktok.com/@rimshotph" },
  { label: "YouTube", href: "https://www.youtube.com/@rimshotdrumsticks4930" },
];

/** Rimshot's own shops on other marketplaces. Shopee is the published shop.
 *  TikTok Shop opens the official @rimshotph account. Lazada is the brand
 *  catalog Lazada lists for Rimshot Drumsticks (brand id 225166). */
export interface Marketplace {
  name: string;
  href: string;
  handle?: string;
  fact?: string;
  icon: string;
}

export const marketplaces: Marketplace[] = [
  {
    name: "Shopee",
    href: "https://shopee.ph/rimshotph",
    handle: "rimshotph",
    fact: "4.9 rating from 5.1K ratings",
    icon: "/brand/shopee.svg",
  },
  {
    name: "Lazada",
    href: "https://www.lazada.com.ph/Rimshot-Drumsticks-225166/?type=brand",
    handle: "Rimshot Drumsticks",
    icon: "/brand/lazada.svg",
  },
  {
    name: "TikTok Shop",
    href: "https://www.tiktok.com/@rimshotph",
    handle: "@rimshotph",
    icon: "/brand/tiktok.svg",
  },
];

export interface Store {
  name: string;
  area: string;
}

export const storeRegions: Array<{ region: string; stores: Store[] }> = [
  {
    region: "Metro Manila",
    stores: [
      { name: "Rimshot Flagship Store", area: "Joint Venture, 2 Sct. Rallos, Diliman, Quezon City" },
      { name: "Guitar Player", area: "SM North EDSA, Quezon City" },
      { name: "GTRS Music Store", area: "LRT Caloocan Mall, Caloocan" },
      { name: "Guitar Player", area: "Century Mall, Makati" },
      { name: "Guitar Player", area: "Greenhills Mall, San Juan" },
      { name: "AA Music Studio", area: "50 Bodoni St, Area 3, 4th Estate, Parañaque" },
      { name: "Balarak Music Shop", area: "852 San Jose, Daniel Fajardo, Las Piñas" },
    ],
  },
  {
    region: "Luzon",
    stores: [
      { name: "Selah Music Malolos", area: "A&P Bldg, Guinhawa, Malolos, Bulacan" },
      { name: "Guitarline", area: "SM Telabastagan, Pampanga" },
      { name: "Guitarline", area: "SM City Bataan, Balanga" },
    ],
  },
  {
    region: "Visayas",
    stores: [{ name: "CJ Musical Instruments", area: "Brgy 22, Salazar Corner P. Burgos, Tacloban" }],
  },
  {
    region: "Mindanao",
    stores: [{ name: "Techno Core Davao", area: "479 General Luna, Poblacion, Davao City" }],
  },
];

export const storeCount = storeRegions.reduce((n, r) => n + r.stores.length, 0);

export interface Artist {
  name: string;
  /** Band, role, or the stick printed on their poster. */
  band: string;
  photo: string;
  /** CSS object-position so the card crop keeps the person. */
  focus?: string;
  /** Shop slug when the card opens a stick. */
  product?: string;
}

const fiveA = "5a-5ax-rimshot-drumsticks-hickory";
const fiveB = "5b-rimshot-drumsticks-hickory";
const threeA = "3a-rimshot-drumsticks-hickory";

export const artists: Artist[] = [
  { name: "Chi Evora", band: "Formerly of Slapshock", photo: "artist-chi-poster", focus: "68% 42%", product: "chi-evora-signature-rimshot-drumsticks-hickory" },
  { name: "Genson Viloria", band: "Sunkissed Lola", photo: "artist-genson-poster", focus: "76% 40%", product: "genson-viloria-signature-sticks" },
  { name: "Mar Dizon", band: "Signature stick", photo: "artist-mar-dizon", focus: "72% 24%", product: "mar-dizon-signature-sticks" },
  { name: "Aldreen Alcantara", band: "Founder, Rimshot PH", photo: "artist-aldreen-alcantara", focus: "22% center" },
  { name: "Pat Sarabia", band: "Oh, Flamingo!, Syd Hartha, Apartel, Ely Buendia", photo: "artist-pat-sarabia", focus: "center 40%" },
  { name: "Jeff Cuculo", band: "Rocksteddy", photo: "artist-jeff-cuculo", focus: "center 28%" },
  { name: "Jesso Montejo", band: "Rimshot artist", photo: "artist-jesso-montejo", focus: "62% 36%" },
  { name: "Tobi", band: "Dilaw", photo: "artist-tobi", focus: "24% 42%" },
  { name: "Allen Calixto", band: "Silent Sanctuary", photo: "artist-allen-calixto", focus: "30% 40%" },
  { name: "Bobby Padilla", band: "Hilera", photo: "artist-bobby-padilla", focus: "64% 42%" },
  { name: "Marc Lester Faraon", band: "Badwave", photo: "artist-marc-lester-faraon", focus: "center 34%" },
  { name: "Tubero", band: "Banal na Tae", photo: "artist-tubero", focus: "center 46%" },
  { name: "Karmi Santiago", band: "5AX hickory", photo: "artist-karmi-santiago", focus: "center 40%", product: fiveA },
  { name: "Tim Dadivas", band: "3A hickory", photo: "artist-tim-dadivas", focus: "center 32%", product: threeA },
  { name: "Bea Lao", band: "5BX hickory", photo: "artist-bea-lao", focus: "center 32%", product: fiveB },
  { name: "Patrick Anchinges", band: "5AX hickory", photo: "artist-patrick-anchinges", focus: "72% 30%", product: fiveA },
  { name: "Franklin Benitez", band: "5A hickory", photo: "artist-franklin-benitez", focus: "60% 32%", product: fiveA },
  { name: "Hannah Jabla", band: "Rimshot artist", photo: "artist-hannah-jabla", focus: "34% 30%" },
  { name: "Otep Concepcion", band: "Rimshot artist", photo: "artist-otep-concepcion", focus: "center 36%" },
  { name: "Reyrey Perez Jr", band: "Rimshot artist", photo: "artist-reyrey-perez-jr", focus: "76% 40%" },
  // Poster has no printed name. Shown so the photo is not dropped; replace the credit when staff names them.
  { name: "Rimshot artist", band: "Live", photo: "artist-live-green", focus: "center 42%" },
];

/** First three factory clips only. Laser, lacquer and the other shop clips stay on disk for the 3D page. */
export const process = [
  {
    n: "01",
    caption: "High grade wood only",
    video: "lumber",
  },
  {
    n: "02",
    caption: "We just love what we do",
    video: "saw",
  },
  {
    n: "03",
    caption: "Our goal is to provide drumsticks that feel good, and that can take a lot of rimshots",
    video: "lathe",
  },
];

/**
 * Closer under the factory clips. The first sentence stays clear of the size
 * guide: short taper and an oval tip are not true of every model.
 */
export const madeCloser = {
  title: "What makes our sticks special?",
  line: "The taper and the tip are what change the feel. This is why our Rimshot sticks feel different compared to other brands. It just feels so good to throw while adding superior durability.",
  /** the real 5A photo, relit in studio light with Higgsfield (2026-12-05); print and tips unchanged */
  image: "/media/img/5a-tips-studio.webp",
  alt: "A pair of Rimshot 5A hickory drumsticks with the RIMSHOT print, their oval wood tips lit in warm studio light",
};

export const nav = [
  { label: "Drumsticks", href: "/shop" },
  { label: "Sizes", href: "/lines/rimshot" },
  { label: "How they're made", href: "/#made" },
  { label: "3D Experience", href: "/3d" },
  { label: "Artists", href: "/#artists" },
  { label: "Stores", href: "/#stores" },
];
