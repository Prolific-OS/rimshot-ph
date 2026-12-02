"use client";

import { useState } from "react";
import type { Store } from "@/data/site";

type Region = { region: string; stores: Store[] };

function Stores({ stores }: { stores: Store[] }) {
  return (
    <ul>
      {stores.map((s) => (
        <li key={s.name + s.area} className="border-t border-[var(--line)] py-3">
          <p className="font-medium">{s.name}</p>
          <p className="text-[15px] text-[var(--muted)]">{s.area}</p>
        </li>
      ))}
    </ul>
  );
}

/** Every store by region: all at once on wide screens, one region at a time on phones. */
export function StoreList({ regions }: { regions: Region[] }) {
  const [pick, setPick] = useState(regions[0].region);
  const current = regions.find((r) => r.region === pick) ?? regions[0];

  return (
    <>
      <div className="hidden gap-x-10 gap-y-8 sm:grid sm:grid-cols-2">
        {regions.map((r) => (
          <div key={r.region} className={r.region === "Metro Manila" ? "sm:row-span-3" : ""}>
            <p className="label mb-3">{r.region}</p>
            <Stores stores={r.stores} />
          </div>
        ))}
      </div>

      <div className="sm:hidden">
        <div role="tablist" aria-label="Region" className="snap-rail -mx-[var(--gutter)] gap-2 px-[var(--gutter)]">
          {regions.map((r) => (
            <button
              key={r.region}
              role="tab"
              type="button"
              aria-selected={r.region === pick}
              onClick={() => setPick(r.region)}
              className="chip gap-2"
            >
              {r.region}
              <span className="num text-[12px] opacity-60">{r.stores.length}</span>
            </button>
          ))}
        </div>
        <div role="tabpanel" aria-label={current.region} className="mt-5">
          <Stores stores={current.stores} />
        </div>
      </div>
    </>
  );
}
