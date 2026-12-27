import { Metadata } from "next";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Trophy,
  GraduationCap,
  ArrowRight,
  Star,
  Navigation,
  CalendarCheck,
} from "lucide-react";
import { PageEvent } from "@/components/analytics/page-event";
import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { siteConfig, googleReviews } from "@/data/site-config";
import { ContactForm } from "@/components/forms/contact-form";
import { buildPageMetadata } from "@/lib/seo";
import { DefinitiveAnswer } from "@/components/seo/definitive-answer";
import { FaqSection } from "@/components/seo/faq-section";
import { LocalBusinessJsonLd, BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { contactFaqs } from "@/data/faqs";
import { EVERGREEN_LAST_REVIEWED } from "@/lib/seo/content-dates";
import { PageHero, heroPrimaryButton, heroSecondaryButton } from "@/components/page/page-hero";
import { SectionHeading } from "@/components/page/section-heading";
import { HeroBackdrop } from "@/components/page/hero-backdrop";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Archer Infotech — IT Training Institute in Kothrud, Pune",
  description:
    "Get in touch with Archer Infotech for course inquiries, batch schedules, and career counselling. Visit our Kothrud, Pune centre or reach us by phone, WhatsApp, or email.",
  path: "/contact",
});

const { contact, googleMaps } = siteConfig;
const sangli = siteConfig.branches.find((b) => b.id === "sangli");

const phoneHref = `tel:${contact.phone.replace(/\s+/g, "")}`;
const whatsappHref = `https://wa.me/${contact.whatsapp.replace("+", "")}?text=Hi,%20I'm%20interested%20in%20your%20IT%20training%20courses.`;
const sangliDirectionsHref = sangli
  ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `Archer Infotech, ${sangli.address.line1}, ${sangli.address.line2}, ${sangli.address.city} ${sangli.address.pincode}`,
    )}`
  : undefined;

/** Card shell shared by every block on this page, so radii/borders match. */
const card = "rounded-2xl border bg-background shadow-sm";

export default function ContactPage() {
  const quickContacts = [
    {
      icon: Phone,
      label: "Call us",
      value: contact.phone,
      href: phoneHref,
      event: "contact_method_clicked",
      properties: { method: "phone", location: "contact_quick_bar" },
      tone: "bg-primary/10 text-primary",
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: "Chat with a counsellor",
      href: whatsappHref,
      external: true,
      event: "whatsapp_clicked",
      properties: { location: "contact_quick_bar", source: "contact_page" },
      tone: "bg-[#25D366]/15 text-[#128C7E]",
    },
    {
      icon: Mail,
      label: "Email",
      value: contact.email,
      href: `mailto:${contact.email}`,
      event: "contact_method_clicked",
      properties: { method: "email", location: "contact_quick_bar" },
      tone: "bg-secondary/10 text-secondary",
    },
    {
      icon: Navigation,
      label: "Visit Kothrud centre",
      value: "Get directions",
      href: googleMaps.url,
      external: true,
      event: "contact_method_clicked",
      properties: { method: "directions", location: "contact_quick_bar" },
      tone: "bg-accent/15 text-accent",
    },
  ];

  return (
    <>
      {/* LocalBusiness schema on the highest local-intent page — confirms the
          physical Kothrud centre (map is shown here). Merges with the
          canonical Org node by @id. Component existed but was never rendered;
          wired in per audit 2026-06-21. */}
      <LocalBusinessJsonLd />

      {/* Breadcrumb trail — SERP URL-path display. Audit 2026-06-21. */}
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Contact", url: "/contact" },
        ]}
      />

      <PageEvent
        event="contact_page_viewed"
        properties={{ page_type: "contact", page_path: "/contact" }}
      />

      {/* ───────────────────────── Hero ───────────────────────── */}
      <PageHero
        overlapBelow
        badge="Kothrud, Pune · Vishrambag, Sangli"
        title="Contact Archer Infotech"
        subtitle="— IT Training in Kothrud, Pune"
        intro="Have questions about our courses? Want to know about batch schedules or fees? Get in touch with us and our team will get back to you shortly."
        lastUpdated={EVERGREEN_LAST_REVIEWED}
        actions={
          <>
            <a href="#enquiry" className={heroPrimaryButton}>
              Send an enquiry
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <TrackedAnchor
              href={phoneHref}
              className={heroSecondaryButton}
              event="contact_method_clicked"
              properties={{ method: "phone", location: "contact_hero" }}
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {contact.phone}
            </TrackedAnchor>
          </>
        }
        meta={
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4 text-secondary-bright" aria-hidden="true" />
            Kothrud: Mon–Sat, 9 AM–8 PM
          </span>
        }
        aside={
          /* Where to find us: a stylised map of both centres, with the
             fastest ways to reach us floating around it. Decorative only;
             the real links are in the quick-contact bar below. */
          <div className="relative hidden lg:block w-full max-w-md ml-auto" aria-hidden="true">
            <span className="absolute -inset-6 rounded-[2rem] bg-secondary/15 blur-3xl" />
            <span className="absolute -right-5 -top-5 h-24 w-24 rounded-2xl border-2 border-dashed border-white/20" />
            <span className="absolute -bottom-6 -left-6 h-16 w-16 rounded-full bg-secondary/80" />

            {/* Map card */}
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/[0.07] shadow-2xl backdrop-blur-sm">
              <div className="relative h-72">
                <span
                  className="absolute inset-0 opacity-[0.14]"
                  style={{
                    backgroundImage:
                      "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
                    backgroundSize: "28px 28px",
                  }}
                />
                {/* "Roads" */}
                <span className="absolute left-[-10%] top-[38%] h-3 w-[120%] -rotate-[8deg] bg-white/10" />
                <span className="absolute left-[55%] top-[-10%] h-[120%] w-2.5 rotate-[14deg] bg-white/10" />
                {/* Route between the centres */}
                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 288" preserveAspectRatio="none" fill="none">
                  <path
                    d="M112 126 C 190 120, 200 240, 288 222"
                    stroke="currentColor"
                    className="text-secondary-bright"
                    strokeWidth="3"
                    strokeDasharray="2 10"
                    strokeLinecap="round"
                  />
                </svg>
                {/* Kothrud pin (HQ) */}
                <div className="absolute left-[28%] top-[45%] -translate-x-1/2 -translate-y-full">
                  <span className="absolute left-1/2 top-full h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-secondary/30 motion-safe:animate-ping" />
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground shadow-lg ring-4 ring-white/15">
                    <MapPin className="h-5 w-5" />
                  </span>
                </div>
                <span className="absolute left-[28%] top-[49%] -translate-x-1/2 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-primary shadow-lg">
                  Kothrud, Pune
                  <span className="block text-[10px] font-medium text-muted-foreground">Main centre</span>
                </span>
                {/* Sangli pin */}
                <div className="absolute left-[72%] top-[78%] -translate-x-1/2 -translate-y-full">
                  <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-primary shadow-lg ring-4 ring-white/15">
                    <MapPin className="h-4 w-4" />
                  </span>
                </div>
                <span className="absolute right-[33%] top-[66%] rounded-lg bg-white/90 px-3 py-1.5 text-xs font-semibold text-primary shadow-lg">
                  Vishrambag, Sangli
                </span>
              </div>

              {/* Footer strip */}
              <div className="flex items-center gap-3 border-t border-white/10 bg-black/10 px-5 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Clock className="h-5 w-5 text-secondary-bright" />
                </span>
                <span className="text-sm leading-snug">
                  <span className="block font-semibold text-white">Drop in and talk to a counsellor</span>
                  <span className="text-white/65">Kothrud · Mon–Sat, 9 AM–8 PM</span>
                </span>
              </div>
            </div>

            {/* Floating chips */}
            <div className="absolute -top-5 left-8 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-primary shadow-xl">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                <Phone className="h-3.5 w-3.5 text-primary" />
              </span>
              {contact.phone}
            </div>
            <div className="absolute -right-8 top-[24%] flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-primary shadow-xl">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#25D366]/15">
                <MessageCircle className="h-3.5 w-3.5 text-[#128C7E]" />
              </span>
              WhatsApp a counsellor
            </div>
            <div className="absolute -bottom-5 right-8 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-primary shadow-xl">
              <Star className="h-4 w-4 fill-secondary text-secondary" />
              {googleReviews.ratingValue} on Google
              <span className="font-medium text-muted-foreground">· {googleReviews.ratingCount} reviews</span>
            </div>
          </div>
        }
      />

      {/* ─────────────── Quick contact bar, overlapping the hero ─────────────── */}
      <section aria-label="Ways to reach us" className="relative z-10 -mt-14 md:-mt-16">
        <div className="container mx-auto px-4">
          <ul className="grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-2xl border bg-background shadow-xl">
            {quickContacts.map((q, i) => (
              <li
                key={q.label}
                className={`${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
              >
                <TrackedAnchor
                  href={q.href}
                  {...(q.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full flex-col items-center gap-3 p-5 text-center transition-colors hover:bg-muted/50 md:flex-row md:p-6 md:text-left"
                  event={q.event}
                  properties={q.properties}
                >
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${q.tone} transition-transform group-hover:scale-105`}
                  >
                    <q.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">{q.label}</span>
                    <span className="block break-words text-xs md:text-sm text-muted-foreground group-hover:text-primary">
                      {q.value}
                    </span>
                  </span>
                </TrackedAnchor>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Definitive Answer Paragraph — full NAP (name + address + phone +
          hours) in the first body section so AI engines lift it as the
          canonical contact answer. P8-07. */}
      <div className="pt-6">
        <DefinitiveAnswer eyebrow="How to Reach Archer Infotech">
          Archer Infotech&apos;s Kothrud training centre is at Flat No. 12,
          Divyadarshan Housing Society, behind Kothrud Bus Stand Road, near
          Natraj Gas Agency, Londhe Wada, Chaitanya Nagar, Kothrud, Pune
          411038. The centre is open Monday to Saturday, 9:00 AM to 8:00 PM.
          Reach the team by phone or WhatsApp at +91 9850 678451, by email at
          info@archerinfotech.in, or by submitting the contact form below for
          a callback. To sit in a live demo class — no payment, no commitment —
          request a slot through any of these channels and the counselling
          team will confirm a date the same week. Archer Infotech also runs a
          second campus in Sangli: Vishwaleela Complex, Office No. G-3, Ground
          Floor, MSEB Road, opposite Walchand College side gate, Vishrambag,
          Sangli 416415, open Monday to Sunday, 8:00 AM to 8:00 PM on the same
          phone number.
        </DefinitiveAnswer>
      </div>

      {/* ─────────────── Form + centres ─────────────── */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Enquiry form */}
            <div id="enquiry" className="lg:col-span-7 scroll-mt-28 lg:sticky lg:top-24">
              <div className="relative !overflow-visible rounded-2xl border border-primary/20 bg-background shadow-xl shadow-primary/10">
                {/* Colour-coded header: navy band + amber icon = "enquiry". */}
                <div className="relative overflow-hidden rounded-t-2xl gradient-hero px-6 py-6 md:px-8 text-white">
                  <HeroBackdrop glow={false} />
                  <div className="relative flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground shadow-lg shadow-black/20">
                      <CalendarCheck className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-xl md:text-2xl font-bold tracking-tight">
                        Send us a Message / Post Course Enquiry
                      </h2>
                      <p className="mt-1 text-sm text-white/75">
                        Ask about courses, fees, batch timings or a free demo class.
                        Fields marked * are required.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="relative !overflow-visible border-t-4 border-secondary p-6 md:p-8">
                  <ContactForm />
                </div>
              </div>
            </div>

            {/* Centres */}
            <div className="lg:col-span-5 space-y-6">
              <h2 className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-secondary">
                Our Centres
              </h2>

              {/* Kothrud */}
              <article className={`${card} overflow-hidden`}>
                <div className="flex items-center justify-between gap-3 bg-primary px-6 py-4 text-primary-foreground">
                  <div>
                    <h3 className="font-bold">Pune — Kothrud</h3>
                    <p className="text-xs text-white/70">Head office</p>
                  </div>
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold">
                    Mon–Sat
                  </span>
                </div>
                <dl className="space-y-4 p-6 text-sm">
                  <div className="flex gap-3">
                    <dt className="sr-only">Address</dt>
                    <MapPin className="h-5 w-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                    <dd>
                      {/* Semantic <address> + PostalAddress microdata —
                          belt-and-braces backup to the LocalBusiness JSON-LD
                          so crawlers that don't execute JSON-LD still read a
                          machine-parsable NAP. P3-19. */}
                      <address
                        className="not-italic text-muted-foreground leading-relaxed"
                        itemScope
                        itemType="https://schema.org/PostalAddress"
                      >
                        <span itemProp="streetAddress">
                          {contact.address.line1}, {contact.address.line2}
                        </span>
                        <br />
                        <span itemProp="addressLocality">{contact.address.city}</span>,{" "}
                        <span itemProp="addressRegion">{contact.address.state}</span> -{" "}
                        <span itemProp="postalCode">{contact.address.pincode}</span>
                        <meta itemProp="addressCountry" content="IN" />
                      </address>
                    </dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="sr-only">Working hours</dt>
                    <Clock className="h-5 w-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                    <dd className="text-muted-foreground">Monday – Saturday, 9:00 AM – 8:00 PM</dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="sr-only">Phone</dt>
                    <Phone className="h-5 w-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                    <dd>
                      <TrackedAnchor
                        href={phoneHref}
                        className="font-medium text-foreground hover:text-primary"
                        event="contact_method_clicked"
                        properties={{ method: "phone", location: "contact_page" }}
                      >
                        {contact.phone}
                      </TrackedAnchor>
                    </dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="sr-only">Email</dt>
                    <Mail className="h-5 w-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                    <dd>
                      <TrackedAnchor
                        href={`mailto:${contact.email}`}
                        className="font-medium text-foreground hover:text-primary break-all"
                        event="contact_method_clicked"
                        properties={{ method: "email", location: "contact_page" }}
                      >
                        {contact.email}
                      </TrackedAnchor>
                    </dd>
                  </div>
                </dl>
                <div className="px-6 pb-6">
                  <TrackedAnchor
                    href={googleMaps.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold text-primary hover:bg-muted transition-colors"
                    event="contact_method_clicked"
                    properties={{ method: "directions", location: "contact_centre_kothrud" }}
                  >
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                    Get directions
                  </TrackedAnchor>
                </div>
              </article>

              {/* Sangli */}
              {sangli && (
                <article className={`${card} overflow-hidden`}>
                  <div className="flex items-center justify-between gap-3 bg-secondary px-6 py-4 text-secondary-foreground">
                    <div>
                      <h3 className="font-bold">Sangli — Vishrambag</h3>
                      <p className="text-xs text-white/80">Second campus</p>
                    </div>
                    <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold">
                      Mon–Sun
                    </span>
                  </div>
                  <dl className="space-y-4 p-6 text-sm">
                    <div className="flex gap-3">
                      <dt className="sr-only">Address</dt>
                      <MapPin className="h-5 w-5 shrink-0 text-secondary mt-0.5" aria-hidden="true" />
                      <dd className="text-muted-foreground leading-relaxed">
                        {sangli.address.line1}, {sangli.address.line2}, {sangli.address.city}{" "}
                        {sangli.address.pincode}
                      </dd>
                    </div>
                    <div className="flex gap-3">
                      <dt className="sr-only">Working hours</dt>
                      <Clock className="h-5 w-5 shrink-0 text-secondary mt-0.5" aria-hidden="true" />
                      <dd className="text-muted-foreground">Monday – Sunday, 8:00 AM – 8:00 PM</dd>
                    </div>
                    <div className="flex gap-3">
                      <dt className="sr-only">Phone</dt>
                      <Phone className="h-5 w-5 shrink-0 text-secondary mt-0.5" aria-hidden="true" />
                      <dd className="text-muted-foreground">Same number: {sangli.phone}</dd>
                    </div>
                  </dl>
                  <div className="grid grid-cols-2 gap-3 px-6 pb-6">
                    <Link
                      href={sangli.path}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-semibold text-primary hover:bg-muted transition-colors"
                    >
                      Sangli courses
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    {sangliDirectionsHref && (
                      <TrackedAnchor
                        href={sangliDirectionsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-semibold text-primary hover:bg-muted transition-colors"
                        event="contact_method_clicked"
                        properties={{ method: "directions", location: "contact_centre_sangli" }}
                      >
                        <Navigation className="h-4 w-4" aria-hidden="true" />
                        Directions
                      </TrackedAnchor>
                    )}
                  </div>
                </article>
              )}

              {/* WhatsApp */}
              <div className="rounded-2xl bg-[#25D366] p-6 text-white shadow-lg shadow-[#25D366]/20">
                <div className="flex items-center gap-3 mb-2">
                  <MessageCircle className="h-6 w-6" aria-hidden="true" />
                  <h3 className="font-semibold text-lg">Chat on WhatsApp</h3>
                </div>
                <p className="text-white/90 text-sm mb-4">
                  Get quick responses to your queries via WhatsApp.
                </p>
                <TrackedAnchor
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center bg-white text-[#128C7E] py-2.5 rounded-lg font-semibold hover:bg-white/90 transition-colors"
                  event="whatsapp_clicked"
                  properties={{ location: "contact_page_card", source: "contact_page" }}
                >
                  Start Chat
                </TrackedAnchor>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── Map ─────────────── */}
      <section aria-labelledby="find-us-heading" className="py-16 md:py-20 bg-muted/40 border-y">
        <div className="container mx-auto px-4">
          <SectionHeading
            id="find-us-heading"
            eyebrow="Visit the Kothrud centre"
            title="Find Us"
            intro="Behind Kothrud Bus Stand Road, near Natraj Gas Agency, Londhe Wada, Chaitanya Nagar."
            center
          />
          <div className="relative overflow-hidden rounded-3xl border bg-background shadow-sm">
            <div className="aspect-[4/3] md:aspect-[21/9]">
              <iframe
                src={googleMaps.embedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Archer Infotech Location"
              />
            </div>
            <div className="flex flex-col gap-3 border-t p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Archer Infotech, Kothrud</strong> ·{" "}
                {contact.address.line1}, Kothrud, Pune {contact.address.pincode}
              </p>
              <TrackedAnchor
                href={googleMaps.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                event="contact_method_clicked"
                properties={{ method: "directions", location: "contact_map" }}
              >
                Open in Google Maps
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </TrackedAnchor>
            </div>
          </div>
        </div>
      </section>

      {/* Already-a-student routes. The contact form above is for people
          deciding whether to enrol; these three are for people who already did
          and have something to tell us. All were previously hard to reach —
          /alumni was linked from nowhere, placements could only be entered by
          an admin, and /review (the short URL that forwards to the Google
          review box) existed only on QR cards and posters, with no route to it
          from the site at all. */}
      <section
        aria-labelledby="alumni-heading"
        className="relative overflow-hidden gradient-hero py-16 md:py-20 text-white"
      >
        <HeroBackdrop />
        <div className="container relative mx-auto px-4">
          <SectionHeading
            id="alumni-heading"
            eyebrow="For our students and alumni"
            title="Already studied with us?"
            intro="Three quick things — none of them need a login."
            center
            onDark
          />
          <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-3">
            <Link
              href="/placements/submit"
              className="group flex flex-col rounded-2xl border border-white/15 bg-white/5 p-6 transition-all hover:-translate-y-0.5 hover:border-secondary-bright hover:bg-white/10"
            >
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/20 text-secondary-bright">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mb-1 font-semibold">Recently placed? Tell us about it</h3>
              <p className="text-sm text-white/70">
                Share your offer and attach the letter. We verify every
                placement before it appears anywhere.
              </p>
              <span className="mt-auto pt-4 inline-flex items-center gap-1 text-sm font-semibold text-secondary-bright">
                Submit your placement
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/alumni"
              className="group flex flex-col rounded-2xl border border-white/15 bg-white/5 p-6 transition-all hover:-translate-y-0.5 hover:border-secondary-bright hover:bg-white/10"
            >
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/20 text-secondary-bright">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mb-1 font-semibold">Archer alumnus? Share where you are now</h3>
              <p className="text-sm text-white/70">
                Update your role and company — and tell us if your team is
                hiring, so we can refer current students.
              </p>
              <span className="mt-auto pt-4 inline-flex items-center gap-1 text-sm font-semibold text-secondary-bright">
                Update your details
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>

            {/* /review is an internal short URL that server-redirects to the
                Google review box, so the href stays relative — the
                destination lives in siteConfig and must not be duplicated
                here. Tracked because review velocity is a metric we act on,
                and opened in a new tab so a visitor mid-enquiry is not
                handed off to Google and lost. */}
            <TrackedLink
              href="/review"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col rounded-2xl border border-white/15 bg-white/5 p-6 transition-all hover:-translate-y-0.5 hover:border-secondary-bright hover:bg-white/10"
              event="review_cta_clicked"
              properties={{ location: "contact_alumni_box" }}
            >
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/20 text-secondary-bright">
                <Star className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mb-1 font-semibold">Learned something here? Leave a review</h3>
              <p className="text-sm text-white/70">
                Ninety seconds on Google. It is the most useful thing an
                alumnus can do for the students deciding right now.
              </p>
              <span className="mt-auto pt-4 inline-flex items-center gap-1 text-sm font-semibold text-secondary-bright">
                Write a Google review
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </TrackedLink>
          </div>
        </div>
      </section>

      {/* FAQ block + FAQPage JSON-LD — local intent / GBP-style queries
          (address, hours, parking, demo booking, walk-in policy). P8-08. */}
      <FaqSection
        heading="Contact &amp; Visit FAQs"
        intro="Address, working hours, parking, demo class booking, and how to reach the Archer Infotech Kothrud centre."
        items={contactFaqs}
      />
    </>
  );
}
