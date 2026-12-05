import type { IconType } from "react-icons";
import {
  LuClock,
  LuListChecks,
  LuScanSearch,
  LuShieldAlert,
  LuShieldCheck,
} from "react-icons/lu";

/* An album page is either artwork (src, width, height, alt) or a short
   walkthrough step (icon, text). */
export type ProductSketch = {
  title: string;
  src?: string;
  width?: number;
  height?: number;
  alt?: string;
  icon?: IconType;
  text?: string;
  motion?: "wiggle";
  tone?: "blush" | "lavender" | "cream";
};
// Icons for the closed gate when a product has no logo of its own.
export const productDoorIcons: Record<string, IconType> = {
  "Encryption Audit": LuShieldCheck,
};
// User-supplied mystery artwork and the complete product mark; no availability claims.
export const productSketches: Record<string, readonly ProductSketch[]> = {
  "Pop Tips": [
    {
      title: "A teaser of what's to come",
      src: "/products/pop-tips/logo.png",
      width: 1254,
      height: 1254,
      alt: "The complete Pop Tips pink mystery-box logo with its white question mark",
      motion: "wiggle",
      tone: "cream",
    },
    {
      title: "A friend for sad times",
      src: "/products/pop-tips/hirono-mystery.jpeg",
      width: 383,
      height: 399,
      alt: "Mystery artwork with a red question mark, a black frame, and the word FRIEND",
      tone: "cream",
    },
    {
      title: "A familiar shadow",
      src: "/products/pop-tips/labubu-silhouette-pink.webp",
      width: 398,
      height: 502,
      alt: "A black bunny-eared Labubu silhouette on a soft pink background",
      tone: "blush",
    },
  ],
  // Steps follow the public encryption-audit page: no claims beyond it.
  "Encryption Audit": [
    {
      title: "Why now",
      icon: LuClock,
      text: "Standards are moving on from RSA to post-quantum options, and AI raises new concerns about weak encryption.",
    },
    {
      title: "Find every use",
      icon: LuScanSearch,
      text: "It looks through your code for every use of encryption.",
    },
    {
      title: "See what's weak",
      icon: LuShieldAlert,
      text: "It tells you what is weak and what a quantum computer could break.",
    },
    {
      title: "Plan the fix",
      icon: LuListChecks,
      text: "It helps you plan the fix for what it finds.",
    },
    {
      title: "Move step by step",
      icon: LuShieldCheck,
      text: "It can move you to post-quantum-safe standards, one step at a time.",
    },
  ],
  "Our Next Chapter": [],
};
