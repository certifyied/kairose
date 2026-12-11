export interface CmsFieldDef {
  key: string;
  type: "text" | "textarea" | "image";
  label: string;
  minChars?: number;
  maxChars?: number;
  recommended?: string;
  placeholder?: string;
}

export interface CmsSectionDef {
  key: string;
  title: string;
  description: string;
  fields: CmsFieldDef[];
}

export const WEBSITE_CMS_SCHEMA: CmsSectionDef[] = [
  {
    key: "hero",
    title: "Hero Section",
    description:
      "Top above-the-fold brand masthead, headline, editorial copy, CTA button, and 3 showcase photos.",
    fields: [
      {
        key: "brandTitle",
        type: "text",
        label: "Brand Masthead Title",
        minChars: 2,
        maxChars: 16,
        placeholder: "KAIROSE",
      },
      {
        key: "brandTagline",
        type: "text",
        label: "Brand Subtitle",
        minChars: 10,
        maxChars: 60,
        placeholder: "INTERIOR DESIGN STUDIO FOR TIMELESS SPACES",
      },
      {
        key: "headline",
        type: "text",
        label: "Editorial Card Headline",
        minChars: 8,
        maxChars: 42,
        placeholder: "Redefining Luxury Interiors.",
      },
      {
        key: "description",
        type: "textarea",
        label: "Editorial Card Description",
        minChars: 30,
        maxChars: 170,
        placeholder:
          "Bespoke spaces shaped around your lifestyle, bringing together considered materials, purposeful details and timeless design.",
      },
      {
        key: "ctaText",
        type: "text",
        label: "CTA Button Label",
        minChars: 4,
        maxChars: 28,
        placeholder: "Book A Consultation",
      },
      {
        key: "image1Url",
        type: "image",
        label: "Hero Showcase Photo 1 (Left)",
        recommended: "3:4 Portrait or 4:3 Landscape (min 1200×900px)",
      },
      {
        key: "image1Alt",
        type: "text",
        label: "Photo 1 Alt Text",
        maxChars: 120,
      },
      {
        key: "image2Url",
        type: "image",
        label: "Hero Showcase Photo 2 (Center)",
        recommended: "3:4 Portrait or 4:3 Landscape (min 1200×900px)",
      },
      {
        key: "image2Alt",
        type: "text",
        label: "Photo 2 Alt Text",
        maxChars: 120,
      },
      {
        key: "image3Url",
        type: "image",
        label: "Hero Showcase Photo 3 (Right)",
        recommended: "3:4 Portrait or 4:3 Landscape (min 1200×900px)",
      },
      {
        key: "image3Alt",
        type: "text",
        label: "Photo 3 Alt Text",
        maxChars: 120,
      },
    ],
  },
  {
    key: "services_section",
    title: "Our Services Section",
    description:
      "Section eyebrow, capabilities ribbon, and directory action labels (individual service items are edited in the Services tab).",
    fields: [
      {
        key: "eyebrow",
        type: "text",
        label: "Section Eyebrow",
        minChars: 3,
        maxChars: 25,
        placeholder: "Our Services",
      },
      {
        key: "capabilitiesRibbon",
        type: "textarea",
        label: "Specialized Capabilities Ribbon",
        minChars: 20,
        maxChars: 125,
        placeholder:
          "Specialized Capabilities: Glass Works • Signages • Upholstery • Commercial Malls • Corporate Offices",
      },
      {
        key: "directoryCtaText",
        type: "text",
        label: "Directory Link Label",
        minChars: 8,
        maxChars: 38,
        placeholder: "Explore Full Services Directory",
      },
      {
        key: "quickInquiryText",
        type: "text",
        label: "Quick Inquiry Button Label",
        minChars: 4,
        maxChars: 22,
        placeholder: "Quick Inquiry",
      },
    ],
  },
  {
    key: "popular_designs_section",
    title: "Popular Designs Section",
    description:
      "Portfolio section badge, main headline, and intro subtitle (individual project cards are edited in Portfolio Designs tab).",
    fields: [
      {
        key: "badgeText",
        type: "text",
        label: "Eyebrow Pill Text",
        minChars: 5,
        maxChars: 32,
        placeholder: "Curated Portfolio Index",
      },
      {
        key: "headline",
        type: "text",
        label: "Section Headline",
        minChars: 4,
        maxChars: 28,
        placeholder: "Popular Designs",
      },
      {
        key: "subtitle",
        type: "textarea",
        label: "Section Subtitle",
        minChars: 30,
        maxChars: 175,
        placeholder:
          "Explore our award-winning private residences, penthouses, and turnkey architectural commissions crafted across Dubai's most prestigious enclaves.",
      },
    ],
  },
  {
    key: "testimonials_section",
    title: "Testimonials Section",
    description:
      "Client perspectives header, subtitle, and bottom consultation prompt.",
    fields: [
      {
        key: "badgeText",
        type: "text",
        label: "Eyebrow Pill Text",
        minChars: 5,
        maxChars: 30,
        placeholder: "Client Perspectives",
      },
      {
        key: "headline",
        type: "text",
        label: "Section Headline",
        minChars: 4,
        maxChars: 28,
        placeholder: "Testimonials",
      },
      {
        key: "subtitle",
        type: "textarea",
        label: "Section Subtitle",
        minChars: 20,
        maxChars: 150,
        placeholder:
          "Reflections from distinguished homeowners and corporate leaders across Dubai's premier residential and commercial estates.",
      },
      {
        key: "ctaText",
        type: "text",
        label: "Bottom CTA Label",
        minChars: 5,
        maxChars: 34,
        placeholder: "Begin Your Journey",
      },
    ],
  },
  {
    key: "why_kairose_section",
    title: "Why KaiRose Section",
    description:
      "Editorial brand showcase with large architectural artwork/photo, statement paragraph, and CTA.",
    fields: [
      {
        key: "headline",
        type: "text",
        label: "Section Headline",
        minChars: 4,
        maxChars: 26,
        placeholder: "Why KaiRose",
      },
      {
        key: "imageUrl",
        type: "image",
        label: "Showcase Artwork / Photo",
        recommended: "2:1 Wide Landscape (min 1600×800px)",
      },
      {
        key: "imageAlt",
        type: "text",
        label: "Showcase Image Alt Text",
        maxChars: 130,
      },
      {
        key: "quote",
        type: "textarea",
        label: "Editorial Statement Copy",
        minChars: 40,
        maxChars: 380,
      },
      {
        key: "ctaText",
        type: "text",
        label: "CTA Button Label",
        minChars: 4,
        maxChars: 30,
        placeholder: "Schedule Private Consultation",
      },
    ],
  },
  {
    key: "our_approach_section",
    title: "Our Approach Section",
    description:
      "4-step methodology heading and step card titles/subtitles.",
    fields: [
      {
        key: "headline",
        type: "text",
        label: "Section Headline",
        minChars: 4,
        maxChars: 28,
        placeholder: "Our Approach",
      },
      {
        key: "step1Title",
        type: "text",
        label: "Step 01 Title",
        maxChars: 36,
      },
      {
        key: "step1Subtitle",
        type: "text",
        label: "Step 01 Subtitle",
        maxChars: 75,
      },
      {
        key: "step2Title",
        type: "text",
        label: "Step 02 Title",
        maxChars: 36,
      },
      {
        key: "step2Subtitle",
        type: "text",
        label: "Step 02 Subtitle",
        maxChars: 75,
      },
      {
        key: "step3Title",
        type: "text",
        label: "Step 03 Title",
        maxChars: 36,
      },
      {
        key: "step3Subtitle",
        type: "text",
        label: "Step 03 Subtitle",
        maxChars: 75,
      },
      {
        key: "step4Title",
        type: "text",
        label: "Step 04 Title",
        maxChars: 36,
      },
      {
        key: "step4Subtitle",
        type: "text",
        label: "Step 04 Subtitle",
        maxChars: 75,
      },
    ],
  },
  {
    key: "faq_section",
    title: "FAQ Section",
    description:
      "FAQ eyebrow, heading, and side showcase portrait photo (individual Q&As are edited in Reviews & FAQs tab).",
    fields: [
      {
        key: "eyebrow",
        type: "text",
        label: "Eyebrow Label",
        minChars: 2,
        maxChars: 18,
        placeholder: "FAQ",
      },
      {
        key: "headline",
        type: "text",
        label: "Section Headline",
        minChars: 6,
        maxChars: 42,
        placeholder: "Frequently Asked Questions (FAQs)",
      },
      {
        key: "imageUrl",
        type: "image",
        label: "Side Showcase Photo",
        recommended: "3:4 Portrait (min 900×1200px)",
      },
      {
        key: "imageAlt",
        type: "text",
        label: "Side Photo Alt Text",
        maxChars: 130,
      },
    ],
  },
  {
    key: "footer_section",
    title: "Footer Copy",
    description:
      "Studio tagline, editorial bio paragraph, and newsletter heading in the site footer.",
    fields: [
      {
        key: "studioTagline",
        type: "text",
        label: "Studio Tagline",
        maxChars: 55,
      },
      {
        key: "studioBio",
        type: "textarea",
        label: "Studio Bio Paragraph",
        maxChars: 250,
      },
      {
        key: "newsletterHeading",
        type: "text",
        label: "Newsletter Heading",
        maxChars: 40,
      },
    ],
  },
];

export type WebsiteCmsContent = Record<string, Record<string, string>>;

export const DEFAULT_WEBSITE_CMS: WebsiteCmsContent = {
  hero: {
    brandTitle: "KAIROSE",
    brandTagline: "INTERIOR DESIGN STUDIO FOR TIMELESS SPACES",
    headline: "Redefining Luxury Interiors.",
    description:
      "Bespoke spaces shaped around your lifestyle, bringing together considered materials, purposeful details and timeless design.",
    ctaText: "Book A Consultation",
    image1Url: "/images/hero1/videoframe_1439.png",
    image1Alt:
      "KaiRose Dubai royal dining salon with arched windows and white peacock centerpiece",
    image2Url: "/images/hero1/videoframe_7092.png",
    image2Alt:
      "KaiRose Dubai Mediterranean stone villa salon with monumental carved fireplace",
    image3Url: "/images/hero1/videoframe_10439.png",
    image3Alt:
      "KaiRose Dubai avant-garde salon with sculpted hot-pink club armchairs",
  },
  services_section: {
    eyebrow: "Our Services",
    capabilitiesRibbon:
      "Specialized Capabilities: Glass Works • Signages • Upholstery • Commercial Malls • Corporate Offices",
    directoryCtaText: "Explore Full Services Directory",
    quickInquiryText: "Quick Inquiry",
  },
  popular_designs_section: {
    badgeText: "Curated Portfolio Index",
    headline: "Popular Designs",
    subtitle:
      "Explore our award-winning private residences, penthouses, and turnkey architectural commissions crafted across Dubai's most prestigious enclaves.",
  },
  testimonials_section: {
    badgeText: "Client Perspectives",
    headline: "Testimonials",
    subtitle:
      "Reflections from distinguished homeowners and corporate leaders across Dubai's premier residential and commercial estates.",
    ctaText: "Begin Your Journey",
  },
  why_kairose_section: {
    headline: "Why KaiRose",
    imageUrl: "/images/why-kairose.png",
    imageAlt:
      "KaiRose Dubai classical interior architecture drawing, bespoke spatial layout, and custom villa styling",
    quote:
      "Bespoke spaces shaped around your lifestyle, bringing together considered materials, purposeful details and timeless design. Bespoke spaces shaped around your lifestyle, bringing together considered materials, purposeful details and timeless design. Bespoke spaces shaped around your lifestyle, bringing together considered materials, purposeful details and timeless design.",
    ctaText: "Discover the KaiRose Difference",
  },
  our_approach_section: {
    headline: "Our Approach",
    step1Title: "Discovery & Concept",
    step1Subtitle: "Understanding your vision, site & lifestyle",
    step2Title: "3D Design & Materiality",
    step2Subtitle: "Photorealistic renders & tactile curation",
    step3Title: "Engineering & Approvals",
    step3Subtitle: "Turnkey MEP drawings & UAE authority permits",
    step4Title: "Execution & Handover",
    step4Subtitle: "Precision fit-out, joinery & bespoke styling",
  },
  faq_section: {
    eyebrow: "FAQ",
    headline: "Frequently Asked Questions (FAQs)",
    imageUrl:
      "/images/hero1/20f291b13682b88ac6159f8b25f69d05c38387f7-5400x4029.avif",
    imageAlt:
      "KaiRose Dubai luxury residential living salon with bespoke architectural archways, curated lighting, and Italian furnishings",
  },
  footer_section: {
    studioTagline: "Interior Design Studio for Timeless Spaces",
    studioBio:
      "Bespoke residential architecture, luxury villa renovations, and turnkey fit-outs across Dubai’s most distinguished enclaves including Palm Jumeirah, Emirates Hills, and Downtown Dubai.",
    newsletterHeading: "Receive Private Design Monograph",
  },
};
