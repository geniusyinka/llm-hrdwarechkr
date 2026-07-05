import { renderOgImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Can I run this model locally?";

export default function Image() {
  return renderOgImage(
    "Can I Run It?",
    "Pick a model and see the cheapest, recommended, and fastest hardware to run it."
  );
}
