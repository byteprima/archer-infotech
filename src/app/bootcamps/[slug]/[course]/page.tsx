import { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageEvent } from "@/components/analytics/page-event";
import { CareerCodeCoursePage } from "@/components/bootcamps/careercode/careercode-course-page";
import { BreadcrumbJsonLd, CourseJsonLd } from "@/components/seo/json-ld";
import {
  FOUNDATION_FEE_INR,
  getFoundationCourse,
  getFoundationSyllabus,
  publishedFoundationCourses,
} from "@/data/careercode-foundations";
import { buildPageMetadata } from "@/lib/seo";
import { CAREERCODE_FOUNDATIONS_LAST_REVIEWED } from "@/lib/seo/content-dates";

/**
 * /bootcamps/careercode/<course> — a CareerCode Foundational Track course.
 *
 * Only CareerCode has sub-pages, and only courses marked `published` in
 * src/data/careercode-foundations.ts are built. Anything else 404s rather
 * than rendering on demand.
 */

interface Props {
  params: Promise<{ slug: string; course: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedFoundationCourses.map((c) => ({ slug: "careercode", course: c.slug }));
}

function resolve(slug: string, courseSlug: string) {
  if (slug !== "careercode") return null;
  const course = getFoundationCourse(courseSlug);
  const syllabus = getFoundationSyllabus(courseSlug);
  if (!course?.published || !course.detail || !syllabus) return null;
  return { course, detail: course.detail, syllabus };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, course: courseSlug } = await params;
  const found = resolve(slug, courseSlug);
  if (!found) return { title: "Course Not Found" };
  const { course } = found;
  return buildPageMetadata({
    title: found.detail.seo.title,
    description: found.detail.seo.description,
    path: `/bootcamps/careercode/${course.slug}`,
    lastModified: CAREERCODE_FOUNDATIONS_LAST_REVIEWED,
  });
}

export default async function CareerCodeFoundationPage({ params }: Props) {
  const { slug, course: courseSlug } = await params;
  const found = resolve(slug, courseSlug);
  if (!found) notFound();
  const { course, detail, syllabus } = found;
  const url = `/bootcamps/careercode/${course.slug}`;

  return (
    <>
      <PageEvent
        event="bootcamp_page_viewed"
        properties={{ bootcamp_slug: "careercode", bootcamp_name: "CareerCode", course_slug: course.slug }}
      />
      <CourseJsonLd
        name={course.name}
        description={`${course.subtitle}. ${detail.about[0]}`}
        duration={course.duration}
        url={url}
        category="Bootcamps"
        dateModified={CAREERCODE_FOUNDATIONS_LAST_REVIEWED}
        price={FOUNDATION_FEE_INR}
        teaches={detail.outcomes}
        educationalLevel={course.level}
        coursePrerequisites={detail.prerequisites}
        educationalCredentialAwarded={[detail.certificate.title]}
        syllabusSections={syllabus.units.map((u) => ({
          title: u.title,
          topics: u.modules.map((m) => m.title),
        }))}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Bootcamps", url: "/bootcamps" },
          { name: "CareerCode", url: "/bootcamps/careercode" },
          { name: course.shortName, url },
        ]}
      />
      <CareerCodeCoursePage
        course={course}
        detail={detail}
        syllabus={syllabus}
        lastReviewed={CAREERCODE_FOUNDATIONS_LAST_REVIEWED}
      />
    </>
  );
}
