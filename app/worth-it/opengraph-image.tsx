import { renderOgImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Is local AI worth it? Cost calculator";

export default function Image() {
  return renderOgImage(
    "Is Local AI Worth It?",
    "The honest break-even math on buying hardware vs. paying for the cloud."
  );
}
