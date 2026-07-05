import { renderOgImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Best local AI hardware for your budget";

export default function Image() {
  return renderOgImage(
    "What Should I Buy?",
    "Set a budget and get the best hardware to run local AI, ranked by real performance."
  );
}
