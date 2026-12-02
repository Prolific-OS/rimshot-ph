import type { Metadata } from "next";
import { Experience } from "@/components/three/Experience";

export const metadata: Metadata = {
  title: "The Rimshot 5A in 3D",
  description:
    "Scroll through a Rimshot 5A in 3D: a hickory blank turned on the lathe, laser engraved, lacquered and played as a rimshot on a snare.",
};

export default function ThreeD() {
  return <Experience />;
}
