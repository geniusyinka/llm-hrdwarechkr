import { renderOgImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "LLM Hardware Checker — what local AI models can you run?";

export default function Image() {
  return renderOgImage(
    "What Local AI Can You Run?",
    "Check which LLMs run on your hardware — with real tokens-per-second."
  );
}
