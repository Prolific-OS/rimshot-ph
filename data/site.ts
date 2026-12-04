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
    name: "TikTok Shop",
    href: "https://www.tiktok.com/@rimshotph",
    handle: "@rimshotph",
    icon: "/brand/tiktok.svg",
  },
  {
    name: "Lazada",
    href: "https://www.lazada.com.ph/Rimshot-Drumsticks-225166/?type=brand",
    icon: "/brand/lazada.svg",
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
      { name: "Rimshot Flagship Store", area: "Joint Venture, Sct. Rallos, Diliman, Quezon City" },
      { name: "Guitar Player", area: "SM North EDSA, Quezon City" },
      { name: "GTRS Music Store", area: "LRT Caloocan Mall, Caloocan" },
      { name: "Guitar Player", area: "Century Mall, Makati" },
      { name: "Guitar Player", area: "Greenhills Mall, San Juan" },
      { name: "AA Music Studio", area: "Bodoni St, 4th Estate, Parañaque" },
      { name: "Balarak Music Shop", area: "San Jose, Daniel Fajardo, Las Piñas" },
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
    stores: [{ name: "CJ Musical Instruments", area: "Salazar cor. P. Burgos, Tacloban" }],
  },
  {
    region: "Mindanao",
    stores: [{ name: "Techno Core Davao", area: "General Luna, Poblacion, Davao City" }],
  },
];

export const storeCount = storeRegions.reduce((n, r) => n + r.stores.length, 0);

export interface Artist {
  name: string;
  band: string;
  photo: string;
  signature?: string;
}

export const artists: Artist[] = [
  { name: "Chi Evora", band: "Formerly of Slapshock", photo: "artist-chi-evora", signature: "chi-evora-signature-rimshot-drumsticks-hickory" },
  { name: "Genson Viloria", band: "Sunkissed Lola", photo: "artist-genson-viloria", signature: "genson-viloria-signature-sticks" },
  { name: "Jeff Cuculo", band: "Rocksteddy", photo: "artist-jeff-cuculo" },
  { name: "Pat Sarabia", band: "Oh, Flamingo!, Syd Hartha, Apartel, Ely Buendia", photo: "artist-pat-sarabia" },
  { name: "Jesso Montejo", band: "Rimshot artist", photo: "artist-jesso-montejo" },
  { name: "Aldreen Alcantara", band: "Founder, Rimshot PH", photo: "artist-aldreen-alcantara" },
];

export const process = [
  {
    n: "01",
    title: "Lumber",
    line: "Every pair starts as lumber at the yard, loaded onto the Rimshot truck.",
    video: "lumber",
  },
  {
    n: "02",
    title: "Square blanks",
    line: "Boards are ripped on the table saw into square blanks, one per stick.",
    video: "saw",
  },
  {
    n: "03",
    title: "The lathe",
    line: "Each blank is turned to its size's profile: shaft, taper, neck and tip.",
    video: "lathe",
  },
  {
    n: "04",
    title: "Laser engraving",
    line: "The Rimshot logo and the size are burned in by laser, a full tray at a time.",
    video: "laser",
  },
  {
    n: "05",
    title: "Lacquer and racks",
    line: "Sticks are dipped in lacquer and dried on racks, or left natural if you pick no lacquer.",
    video: "lacquer",
  },
];

export const nav = [
  { label: "Drumsticks", href: "/shop" },
  { label: "Sizes", href: "/#sizes" },
  { label: "How they're made", href: "/#made" },
  { label: "3D Experience", href: "/3d" },
  { label: "Artists", href: "/#artists" },
  { label: "Stores", href: "/#stores" },
];
