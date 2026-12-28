/**
 * Shared finishes for the CareerCode pages (bootcamp page and course pages):
 * one lit-navy background, one glass panel, one white panel and two button
 * recipes. Kept as plain CSS so both pages stay visually identical.
 */
const CSS = `
        .cc-hero {
          background:
            radial-gradient(900px 420px at 85% -10%, rgba(96,150,220,.38), transparent 60%),
            radial-gradient(700px 380px at -10% 110%, rgba(246,193,90,.12), transparent 60%),
            linear-gradient(180deg, #0E2440 0%, #13304F 100%);
        }
        .cc-glass {
          background: linear-gradient(180deg, rgba(255,255,255,.12), rgba(255,255,255,.05));
          border: 1px solid rgba(255,255,255,.16);
          box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 40px 80px -30px rgba(0,0,0,.55);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }
        .cc-panel {
          background: linear-gradient(180deg, #FFFFFF, #FBFCFE);
          border: 1px solid rgba(14,36,64,.09);
          box-shadow: inset 0 1px 0 #fff, 0 1px 2px rgba(14,36,64,.05), 0 18px 40px -22px rgba(14,36,64,.28);
        }
        .cc-btn-gold {
          background: linear-gradient(180deg, #F7C866 0%, #E39B1E 100%);
          box-shadow: inset 0 1px 0 rgba(255,255,255,.45), inset 0 -1px 0 rgba(120,70,0,.25), 0 10px 24px -10px rgba(227,155,30,.7);
          transition: filter .15s ease;
        }
        .cc-btn-gold:hover { filter: brightness(1.05); }
        .cc-btn-ink {
          background: linear-gradient(180deg, #2A4E7C 0%, #13304F 100%);
          box-shadow: inset 0 1px 0 rgba(255,255,255,.2), 0 10px 22px -12px rgba(14,36,64,.8);
          transition: filter .15s ease;
        }
        .cc-btn-ink:hover { filter: brightness(1.12); }
      `;

export function CareerCodeStyles() {
  return <style>{CSS}</style>;
}
