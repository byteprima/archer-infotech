"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Menu,
  Phone,
} from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  TwitterIcon,
  YoutubeIcon,
  GitHubIcon,
  RedditIcon,
} from "@/components/common/social-icons";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";
// P-12 (2026-06-04) chunk-audit fix: import light-only data so the 79 KB
// full course catalogue doesn't leak into every page's header chunk.
import { categories, coursesSummary } from "@/data/courses-minimal";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import { siteConfig } from "@/data/site-config";
import { captureAnalyticsEvent } from "@/lib/posthog/client";

const mainNavItems = [
  { name: "Home", href: "/" },
  { name: "Courses", href: "/courses", hasDropdown: true },
  { name: "Trainers", href: "/trainers" },
  {
    name: "Placements",
    href: "/placements",
    // Drives sit under Placements because they are the same story from the
    // other end: the companies we bring in, and who they selected.
    children: [
      { name: "Placement records", href: "/placements" },
      { name: "Placement drives", href: "/placement-drives" },
    ],
  },
  { name: "Internships", href: "/internships" },
  {
    name: "Corporate Training",
    href: "/corporate-training",
    children: [
      { name: "What we deliver", href: "/corporate-training" },
      { name: "Sessions delivered", href: "/seminars" },
    ],
  },
  { name: "Batch Schedule", href: "/batch-schedule" },
  { name: "Blog", href: "/blog" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];


export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  /**
   * The Courses mega-menu is controlled so it can be closed explicitly.
   *
   * Uncontrolled, it owned its own open state and knew nothing about routing:
   * clicking a course navigated client-side, the header never unmounted, and
   * the panel stayed open on top of the page just opened. Closing it on click
   * (rather than on a pathname effect) also covers clicking through to the
   * page you are already on, where the pathname never changes.
   */
  const [coursesMenu, setCoursesMenu] = useState<string | null>(null);
  const closeCoursesMenu = () => setCoursesMenu(null);

  /**
   * The mega-menu's "Popular Courses" list, curated rather than derived.
   *
   * It used to be `getFeaturedCoursesSummary().slice(0, 5)` — whatever the
   * first five `isFeatured` courses happened to be, which is a flag set for
   * several unrelated reasons and gave no control over what the nav promotes.
   * These are the full-stack tracks the business actually wants surfaced,
   * in this order.
   */
  const POPULAR_COURSE_SLUGS = [
    "java-full-stack-training-in-pune",
    "python-full-stack-training-in-pune",
    "dotnet-full-stack-training-in-pune",
    "mean-stack-training-in-pune",
    "mern-stack-training-in-pune",
  ];
  const featuredCourses = POPULAR_COURSE_SLUGS.map((slug) =>
    coursesSummary.find((c) => c.slug === slug),
  ).filter((c) => c !== undefined);
  const trackContactClick = (method: "phone" | "email", location: string) => {
    captureAnalyticsEvent("contact_method_clicked", {
      method,
      location,
    });
  };
  const trackSocialClick = (network: string, location: string) => {
    captureAnalyticsEvent("social_link_clicked", {
      network,
      location,
    });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Top Bar */}
      <div className="hidden md:block bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-6">
              <a
                href={`tel:${siteConfig.contact.phone}`}
                className="flex items-center gap-2 hover:text-secondary transition-colors"
                onClick={() => trackContactClick("phone", "header_top_bar")}
              >
                <Phone className="h-4 w-4" />
                {siteConfig.contact.phone}
              </a>
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="hover:text-secondary transition-colors"
                onClick={() => trackContactClick("email", "header_top_bar")}
              >
                {siteConfig.contact.email}
              </a>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={siteConfig.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-secondary transition-colors"
                aria-label="Facebook"
                onClick={() => trackSocialClick("facebook", "header_top_bar")}
              >
                <FacebookIcon />
              </a>
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-secondary transition-colors"
                aria-label="Instagram"
                onClick={() => trackSocialClick("instagram", "header_top_bar")}
              >
                <InstagramIcon />
              </a>
              <a
                href={siteConfig.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-secondary transition-colors"
                aria-label="LinkedIn"
                onClick={() => trackSocialClick("linkedin", "header_top_bar")}
              >
                <LinkedinIcon />
              </a>
              <a
                href={siteConfig.social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-secondary transition-colors"
                aria-label="Twitter"
                onClick={() => trackSocialClick("twitter", "header_top_bar")}
              >
                <TwitterIcon />
              </a>
              <a
                href={siteConfig.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-secondary transition-colors"
                aria-label="YouTube"
                onClick={() => trackSocialClick("youtube", "header_top_bar")}
              >
                <YoutubeIcon />
              </a>
              <a
                href={siteConfig.social.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-secondary transition-colors"
                aria-label="GitHub"
                onClick={() => trackSocialClick("github", "header_top_bar")}
              >
                <GitHubIcon />
              </a>
              <a
                href={siteConfig.social.reddit}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-secondary transition-colors"
                aria-label="Reddit"
                onClick={() => trackSocialClick("reddit", "header_top_bar")}
              >
                <RedditIcon />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Image
              src="/images/logo.svg"
              alt="Archer Infotech — IT training institute in Kothrud, Pune since 2009"
              width={44}
              height={44}
              className="h-11 w-auto"
              loading="eager"
            />
            <div className="flex items-center whitespace-nowrap">
              <span className="text-xl font-bold text-primary">Archer</span>
              <span className="text-xl font-bold text-secondary">Infotech</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex min-w-0 items-center">
            <NavigationMenu value={coursesMenu} onValueChange={setCoursesMenu}>
              <NavigationMenuList>
                {mainNavItems.map((item) =>
                  item.hasDropdown ? (
                    <NavigationMenuItem key={item.name}>
                      <NavigationMenuTrigger
                        className={cn(
                          "bg-transparent px-2.5 2xl:px-4",
                          pathname.startsWith("/courses") && "bg-primary/10 text-primary font-semibold"
                        )}
                      >
                        {item.name}
                      </NavigationMenuTrigger>
                      <NavigationMenuContent>
                        <div className="grid w-[600px] gap-3 p-4 lg:w-[700px] lg:grid-cols-2">
                          <div>
                            <h4 className="mb-3 text-sm font-semibold text-primary">
                              Course Categories
                            </h4>
                            <ul className="space-y-1">
                              {categories.map((category) => {
                                const IconComponent = CATEGORY_ICONS[category.icon];
                                const href = category.slug === "bootcamps"
                                  ? "/bootcamps"
                                  : `/courses/${category.slug}`;
                                return (
                                  <li key={category.slug}>
                                    <Link
                                      href={href}
                                      className="flex items-center gap-2 select-none rounded-md p-2 text-sm leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                                      onClick={closeCoursesMenu}
                                    >
                                      {IconComponent && <IconComponent className="h-4 w-4 text-primary" />}
                                      {category.name}
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                          <div>
                            <h4 className="mb-3 text-sm font-semibold text-primary">
                              Popular Courses
                            </h4>
                            <ul className="space-y-2">
                              {featuredCourses.map((course) => {
                                const courseHref = course.categorySlug === "bootcamps"
                                  ? `/bootcamps/${course.slug.replace("-bootcamp", "")}`
                                  : `/courses/${course.categorySlug}/${course.slug}`;
                                return (
                                <li key={course.slug}>
                                  <Link
                                    href={courseHref}
                                    className="block select-none rounded-md p-2 text-sm leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                                    onClick={closeCoursesMenu}
                                    >
                                    <div className="font-medium">{course.shortTitle}</div>
                                    <p className="text-xs text-muted-foreground">
                                      {course.duration}
                                    </p>
                                  </Link>
                                </li>
                                );
                              })}
                            </ul>
                            <div className="mt-4 pt-2 border-t">
                              <Link
                                href="/courses"
                                className="text-sm font-medium text-primary hover:text-secondary"
                                onClick={closeCoursesMenu}
                                    >
                                View All Courses →
                              </Link>
                            </div>
                          </div>
                        </div>
                      </NavigationMenuContent>
                    </NavigationMenuItem>
                  ) : item.children ? (
                    <NavigationMenuItem key={item.name} className="relative group/sub">
                      <Link
                        href={item.href}
                        className={cn(
                          "group inline-flex h-10 w-max items-center justify-center rounded-md bg-transparent px-2.5 2xl:px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none",
                          item.children.some((c) => pathname === c.href) &&
                            "bg-primary/10 text-primary font-semibold"
                        )}
                      >
                        {item.name}
                      </Link>
                      {/* CSS-driven so it needs no state and cannot fight the
                          controlled mega-menu above. focus-within keeps it
                          reachable by keyboard, which a hover-only menu is not. */}
                      <ul
                        className="pointer-events-none absolute left-0 top-full z-50 w-56 rounded-md border bg-popover p-1 opacity-0 shadow-md transition-opacity group-hover/sub:pointer-events-auto group-hover/sub:opacity-100 group-focus-within/sub:pointer-events-auto group-focus-within/sub:opacity-100"
                      >
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              className={cn(
                                "block rounded-sm px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:outline-none",
                                pathname === child.href && "text-primary font-semibold"
                              )}
                            >
                              {child.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </NavigationMenuItem>
                  ) : (
                    <NavigationMenuItem key={item.name}>
                      <Link
                        href={item.href}
                        className={cn(
                          "group inline-flex h-10 w-max items-center justify-center rounded-md bg-transparent px-2.5 2xl:px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50",
                          pathname === item.href && "bg-primary/10 text-primary font-semibold"
                        )}
                      >
                        {item.name}
                      </Link>
                    </NavigationMenuItem>
                  )
                )}
              </NavigationMenuList>
            </NavigationMenu>
          </nav>

          {/* CTA Button - Desktop */}
          <div className="hidden xl:flex shrink-0 items-center gap-4">
            <Link
              href="/contact"
              /* prefetch=false on this site-wide header CTA keeps the
               * 215KB contact-form validation bundle out of EVERY page's
               * initial chunk graph. Contact-page navigation pays a
               * one-time fetch at click time — the right tradeoff. */
              prefetch={false}
              className="inline-flex items-center justify-center rounded-lg bg-secondary hover:bg-secondary/90 text-secondary-foreground px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-all"
            >
              Enquire Now
            </Link>
          </div>

          {/* Mobile Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger className="xl:hidden inline-flex items-center justify-center rounded-md p-2 hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-ring">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle menu</span>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[350px] px-6">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <div className="flex flex-col gap-6 mt-6">
                <Link
                  href="/"
                  className="flex items-center gap-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Image
                    src="/images/logo.svg"
                    alt="Archer Infotech — IT training institute in Kothrud, Pune since 2009"
                    width={36}
                    height={36}
                    className="h-9 w-auto"
                  />
                  <div className="flex items-center">
                    <span className="text-lg font-bold text-primary">Archer</span>
                    <span className="text-lg font-bold text-secondary">Infotech</span>
                  </div>
                </Link>
                <nav className="flex flex-col gap-4">
                  {mainNavItems.map((item) => (
                    <div key={item.name} className="flex flex-col gap-2">
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "text-lg font-medium transition-colors hover:text-primary",
                          pathname === item.href
                            ? "text-primary"
                            : "text-muted-foreground"
                        )}
                      >
                        {item.name}
                      </Link>
                      {/* Children are rendered inline rather than behind a
                          disclosure: the desktop dropdown is hover-driven and
                          has no touch equivalent, so without this the child
                          pages would be unreachable on a phone entirely. */}
                      {item.children && (
                        <div className="flex flex-col gap-2 pl-4 border-l">
                          {item.children
                            .filter((c) => c.href !== item.href)
                            .map((child) => (
                              <Link
                                key={child.href}
                                href={child.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={cn(
                                  "text-base transition-colors hover:text-primary",
                                  pathname === child.href
                                    ? "text-primary font-medium"
                                    : "text-muted-foreground"
                                )}
                              >
                                {child.name}
                              </Link>
                            ))}
                        </div>
                      )}
                    </div>
                  ))}
                </nav>
                <div className="flex flex-col gap-3 pt-4 border-t">
                  <Link
                    href="/contact"
                    prefetch={false}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      buttonVariants(),
                      "w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                    )}
                  >
                    Enquire Now
                  </Link>
                  <a
                    href={`tel:${siteConfig.contact.phone}`}
                    className="flex items-center justify-center gap-2 text-primary font-medium"
                  >
                    <Phone className="h-4 w-4" />
                    {siteConfig.contact.phone}
                  </a>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
