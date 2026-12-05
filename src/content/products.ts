type ProductBase = {
  name: string;
  description: string;
  logo?: { src: string; width: number; height: number };
};
export type Product = ProductBase &
  (
    | { status: "Coming soon" | "In development"; url?: never }
    | { status: "Available"; url: string }
  );
// Planned entries supplied by Motchi. No public availability or capabilities are claimed.
export const products: Product[] = [
  {
    name: "Encryption Audit",
    description:
      "An AI agent skill that finds weak or quantum-vulnerable encryption in your code. Built for the move to post-quantum standards, which NIST and NSA guidance points to by 2030. It helps you plan the fix.",
    status: "Available",
    url: "https://encryption-audit.motchi.ca",
  },
  {
    name: "Pop Tips",
    logo: { src: "/products/pop-tips/logo.png", width: 1254, height: 1254 },
    description:
      "A little curiosity, a splash of colour, and something fun on the way. Explore a few hints while we bring Pop Tips to life.",
    status: "Coming soon",
  },
  {
    name: "Our Next Chapter",
    description:
      "A new idea for our community is taking shape. We'll share the details here when it's ready.",
    status: "Coming soon",
  },
];
