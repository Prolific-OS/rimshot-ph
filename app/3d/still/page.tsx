import { notFound } from "next/navigation";
import { Experience } from "@/components/three/Experience";

/** Dev only: one frame of the 3D timeline, no text, for teaser images. /3d/still?p=5 */
export default async function Still({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { p } = await searchParams;
  return <Experience still={Math.min(6, Math.max(0, Number(p ?? 0) || 0))} />;
}
