import { ImageResponse } from "next/og";
import { ogImageTemplate, OG_IMAGE_SIZE, OG_IMAGE_CONTENT_TYPE } from "@/components/seo/og-image-template";
import { FYI_BATCH_YEAR, FYI_MODES, FYI_PROGRAM, formatInr } from "@/data/final-year-internship";

export const alt = `Final Year Internship ${FYI_BATCH_YEAR}: Java & Python Full Stack at Archer Infotech, Pune`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function Image() {
  return new ImageResponse(
    ogImageTemplate({
      kind: "Internship",
      title: `Final Year Internship ${FYI_BATCH_YEAR}`,
      subtitle: "AI-Assisted Java & Python Full Stack",
      detail: `${FYI_PROGRAM.duration} · Online ${formatInr(FYI_MODES.online.fee)} · Classroom ${formatInr(FYI_MODES.classroom.fee)} · Pune`,
    }),
    { ...size },
  );
}
