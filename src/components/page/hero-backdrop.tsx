/**
 * Decorative layer for dark `gradient-hero` sections: two soft colour glows
 * plus a faint dot grid. Pure CSS — no image request, nothing for LCP to
 * wait on. Place it as the first child of a `relative overflow-hidden`
 * section and give the content wrapper `relative`.
 */
export function HeroBackdrop({ glow = true }: { glow?: boolean }) {
  return (
    <>
      {glow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at 85% 15%, oklch(0.72 0.16 70 / 0.22), transparent 40%), radial-gradient(circle at 10% 90%, oklch(0.58 0.12 180 / 0.18), transparent 45%)",
          }}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(white 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
    </>
  );
}
