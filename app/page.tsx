import React, { Suspense } from "react";
import { ClientHome } from "@/components/ClientHome";
import {
  getHeroContent,
  getServices,
  getPopularDesigns,
  getTestimonial,
  defaultApproachSteps,
  getFaqs,
  getWebsiteCms,
} from "@/lib/supabase";

async function HomeContent() {
  // Fetch from Supabase (or instantaneous curated default fallback)
  const [heroData, services, designs, testimonial, faqs, cmsData] = await Promise.all([
    getHeroContent(),
    getServices(),
    getPopularDesigns("All"),
    getTestimonial(),
    getFaqs(),
    getWebsiteCms(),
  ]);

  const h = cmsData.hero || {};
  const mergedHero = {
    ...heroData,
    brandTitle: h.brandTitle || heroData.brandTitle,
    brandTagline: h.brandTagline || heroData.brandTagline,
    headline: h.headline || heroData.headline,
    description: h.description || heroData.description,
    ctaText: h.ctaText || heroData.ctaText,
    images: [
      { url: h.image1Url || heroData.images[0]?.url || "", alt: h.image1Alt || heroData.images[0]?.alt || "" },
      { url: h.image2Url || heroData.images[1]?.url || "", alt: h.image2Alt || heroData.images[1]?.alt || "" },
      { url: h.image3Url || heroData.images[2]?.url || "", alt: h.image3Alt || heroData.images[2]?.alt || "" },
    ],
  };

  const a = cmsData.our_approach_section || {};
  const mergedApproach = defaultApproachSteps.map((step, i) => {
    const idx = i + 1;
    return {
      ...step,
      title: a[`step${idx}Title`] || step.title,
      subtitle: a[`step${idx}Subtitle`] || step.subtitle,
    };
  });

  return (
    <ClientHome
      heroData={mergedHero}
      services={services}
      designs={designs}
      testimonial={testimonial}
      approachSteps={mergedApproach}
      faqs={faqs}
      cmsData={cmsData}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F1E8]" />}>
      <HomeContent />
    </Suspense>
  );
}
