export interface CustomizerState {
  // Brand (6)
  brandName: string;
  heroTitle: string;
  dropName: string;
  storeCode: string;
  city: string;
  introLine: string;

  // Colours (8)
  canvasBg: string;
  headerBg: string;
  inkColor: string;
  ticketYellow: string;
  ticketInk: string;
  lineColor: string;
  mutedInk: string;
  surfaceWhite: string;

  // Type (2)
  displayFont: "Space Grotesk" | "Inter" | "Nohemi" | "JetBrains Mono";
  monoFont: "JetBrains Mono" | "Inter";

  // Line 01-03 (featured items in right rail)
  item1Category: string;
  item1Name: string;
  item1Price: string;
  item2Category: string;
  item2Name: string;
  item2Price: string;
  item3Category: string;
  item3Name: string;
  item3Price: string;

  // Buttons & labels (4)
  servingBadge: string;
  servingNumber: string;
  servingTitle: string;
  ctaLabel: string;

  // Motion (3)
  queueTilt: number;
  hoverScale: number;
  transitionMs: number;
}

export const DEFAULT_CUSTOMIZER_STATE: CustomizerState = {
  brandName: "NEXT",
  heroTitle: "Fall\nCollection",
  dropName: "Drop 01",
  storeCode: "Store 001",
  city: "Prague",
  introLine:
    "Nine looks, one line, doors at ten.\nEveryone waits their turn. Drag the line,\nthe one in front is being served.",

  canvasBg: "#EFECE7",
  headerBg: "#121212",
  inkColor: "#111111",
  ticketYellow: "#FFE51F",
  ticketInk: "#111111",
  lineColor: "#141414",
  mutedInk: "#666666",
  surfaceWhite: "#FFFFFF",

  displayFont: "Nohemi",
  monoFont: "JetBrains Mono",

  item1Category: "OUTERWEAR",
  item1Name: "Cobalt Overshirt",
  item1Price: "$112",
  item2Category: "BOTTOM",
  item2Name: "Grey Parachute Pants",
  item2Price: "$98",
  item3Category: "SHOES",
  item3Name: "Silver Runners",
  item3Price: "$132",

  servingBadge: "NOW SERVING",
  servingNumber: "02",
  servingTitle: "Restock",
  ctaLabel: "Shop the look",

  queueTilt: 18,
  hoverScale: 103,
  transitionMs: 280,
};

export interface WebSystemItem {
  slug: string;
  name: string;
  tagline: string;
  settingsCount: number;
  accent: string;
  bg: string;
}

export const WEB_SYSTEMS: WebSystemItem[] = [
  {
    slug: "next",
    name: "NEXT",
    tagline: "A queue for a streetwear drop",
    settingsCount: 77,
    accent: "#FFE51F",
    bg: "#EFECE7",
  },
  {
    slug: "atelier",
    name: "ATELIER",
    tagline: "Editorial catalog for architecture studio",
    settingsCount: 64,
    accent: "#FF4F17",
    bg: "#F5F3EF",
  },
  {
    slug: "signal",
    name: "SIGNAL",
    tagline: "Modular hardware launch & spec sheet",
    settingsCount: 58,
    accent: "#3DD68C",
    bg: "#121417",
  },
  {
    slug: "monolith",
    name: "MONOLITH",
    tagline: "Minimalist SaaS pricing & live telemetry",
    settingsCount: 71,
    accent: "#4D8BFF",
    bg: "#0D0E12",
  },
];

export const STORAGE_KEY = "fd-cz-next";

export function buildPromptFromState(state: CustomizerState): string {
  return `Build a streetwear drop web system named "${state.brandName}" with the following design tokens and copy:

1. Brand & Hero
- Brand: ${state.brandName}
- Headline: ${state.heroTitle.replace(/\n/g, " / ")}
- Metadata: ${state.dropName.toUpperCase()} · ${state.storeCode.toUpperCase()} · ${state.city.toUpperCase()}
- Intro copy: ${state.introLine.replace(/\n/g, " ")}

2. Colour System
- Stage Canvas: ${state.canvasBg}
- Top Bar: ${state.headerBg}
- Primary Ink: ${state.inkColor}
- Ticket Accent: ${state.ticketYellow} (ink: ${state.ticketInk})
- Product Surface: ${state.surfaceWhite}
- Hairline Border: ${state.lineColor}

3. Typography & Motion
- Display Font: ${state.displayFont}
- Monospace Font: ${state.monoFont}
- Queue Tape Angle: ${state.queueTilt}deg | Transition: ${state.transitionMs}ms

4. Featured Look #${state.servingNumber} (${state.servingBadge} — ${state.servingTitle})
- ${state.item1Category}: ${state.item1Name} (${state.item1Price})
- ${state.item2Category}: ${state.item2Name} (${state.item2Price})
- ${state.item3Category}: ${state.item3Name} (${state.item3Price})
- Primary Ticket CTA: "${state.ctaLabel} ->"`;
}
