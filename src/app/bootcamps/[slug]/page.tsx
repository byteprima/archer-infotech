import { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageEvent } from "@/components/analytics/page-event";
import { BootcampDetailPage } from "@/components/bootcamps/bootcamp-detail-page";
import { CodeLeap2027Page } from "@/components/bootcamps/codeleap-2027-page";
import { CareerCodePage } from "@/components/bootcamps/careercode/careercode-page";
import { codeleap2027 } from "@/data/codeleap-2027";
import {
  BreadcrumbJsonLd,
  CourseJsonLd,
  FAQJsonLd,
} from "@/components/seo/json-ld";
import { bootcamps, getBootcamp } from "@/data/bootcamps";
import { buildPageMetadata } from "@/lib/seo";
import { getNextBatchForCourse } from "@/lib/actions/public-batches";
import { BOOTCAMP_LAST_REVIEWED } from "@/lib/seo/content-dates";

interface BootcampPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return bootcamps.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: BootcampPageProps): Promise<Metadata> {
  const { slug } = await params;
  const bootcamp = getBootcamp(slug);

  if (!bootcamp) {
    return { title: "Bootcamp Not Found" };
  }

  // CodeLeap runs a year-specific edition with its own copy (see
  // src/data/codeleap-2027.ts); the other bootcamps use the shared template.
  if (slug === "codeleap") {
    return buildPageMetadata({
      title: "CodeLeap 2027 | After 12th Coding & AI Foundation in Pune",
      description:
        "Explore programming, AI, communication and pre-engineering foundation training after HSC, CET or JEE with Archer Infotech Pune. Register your interest.",
      path: `/bootcamps/${slug}`,
      lastModified: BOOTCAMP_LAST_REVIEWED,
    });
  }

  return buildPageMetadata({
    title: bootcamp.seo.title,
    description: bootcamp.seo.description,
    path: `/bootcamps/${slug}`,
    lastModified: BOOTCAMP_LAST_REVIEWED,
  });
}

export default async function BootcampPage({ params }: BootcampPageProps) {
  const { slug } = await params;
  const bootcamp = getBootcamp(slug);

  if (!bootcamp) {
    notFound();
  }

  const durationLabel =
    bootcamp.details.find((detail) => detail.label === "Duration")?.value ?? "";

  // Look up next upcoming batch by bootcamp slug. Same helper as course pages —
  // it accepts any slug and falls back to a slug-suffix-stripped lookup, so
  // works for "codeleap", "careercode", "techready" without code changes.
  // Pillar 3 P3-11.
  const nextBatch = await getNextBatchForCourse(slug);
  const isCodeLeap = slug === "codeleap";

  return (
    <>
      {isCodeLeap && (
        <PageEvent event="codeleap_view" properties={{ bootcamp_slug: slug, edition: String(codeleap2027.year) }} />
      )}
      <PageEvent
        event="bootcamp_page_viewed"
        properties={{
          bootcamp_slug: slug,
          bootcamp_name: bootcamp.name,
        }}
      />

      <CourseJsonLd
        name={isCodeLeap ? `CodeLeap ${codeleap2027.year}` : `${bootcamp.name} Bootcamp`}
        description={isCodeLeap ? codeleap2027.positioning.intro : bootcamp.description}
        duration={isCodeLeap ? `${codeleap2027.totals.hours} hours over about ${codeleap2027.totals.days} days` : durationLabel}
        url={`/bootcamps/${slug}`}
        category="Bootcamps"
        nextBatchStartDate={nextBatch ? new Date(nextBatch.startDate).toISOString() : undefined}
        nextBatchMode={nextBatch?.mode === "online" ? "online" : nextBatch ? "offline" : undefined}
        dateModified={BOOTCAMP_LAST_REVIEWED}
      />
      <FAQJsonLd faqs={isCodeLeap ? codeleap2027.faqs : bootcamp.faqs} />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Bootcamps", url: "/bootcamps" },
          { name: bootcamp.name, url: `/bootcamps/${slug}` },
        ]}
      />

      {isCodeLeap ? (
        <CodeLeap2027Page lastReviewed={BOOTCAMP_LAST_REVIEWED} />
      ) : slug === "careercode" ? (
        <CareerCodePage bootcamp={bootcamp} nextBatch={nextBatch} lastReviewed={BOOTCAMP_LAST_REVIEWED} />
      ) : (
        <BootcampDetailPage bootcamp={bootcamp} slug={slug} nextBatch={nextBatch} />
      )}
    </>
  );
}
