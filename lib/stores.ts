import { storeRegions, type Store } from "@/data/site";

/** a store with the region it is listed under */
export type PlacedStore = Store & { region: string };

const FLAGSHIP = "Rimshot Flagship Store";

export function allStores(): PlacedStore[] {
  return storeRegions.flatMap((r) => r.stores.map((s) => ({ ...s, region: r.region })));
}

/** the Rimshot flagship in Diliman */
export function flagship(): PlacedStore {
  const f = allStores().find((s) => s.name === FLAGSHIP);
  if (!f) throw new Error("the flagship store is missing from storeRegions");
  return f;
}

/** every other store, in listing order */
export function partners(): PlacedStore[] {
  return allStores().filter((s) => s.name !== FLAGSHIP);
}

/** a Google Maps search for the store, so "Directions" opens it on the phone's map */
export function directionsUrl(s: Store): string {
  const q = new URLSearchParams({ api: "1", query: `${s.name}, ${s.area}` });
  return `https://www.google.com/maps/search/?${q.toString()}`;
}
