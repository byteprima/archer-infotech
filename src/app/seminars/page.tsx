import { permanentRedirect } from "next/navigation";

/**
 * Sessions delivered now live on /corporate-training, together with attendee
 * reviews. Kept as a permanent redirect so old links and search results land
 * on the right section.
 */
export default function SeminarsPage() {
  permanentRedirect("/corporate-training#sessions");
}
