import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import {
  getSupabaseAdmin,
  isSupabaseAdminConfigured,
  JWT_SECRET,
  KAIROSE_MEDIA_BUCKET,
  logAdminAction,
} from "@/lib/supabase-admin";
import {
  defaultFaqs,
  defaultHeroData,
  defaultPopularDesigns,
  defaultServices,
  defaultSiteSettings,
  defaultTestimonial,
} from "@/lib/supabase";
import {
  DEFAULT_WEBSITE_CMS,
  WEBSITE_CMS_SCHEMA,
  WebsiteCmsContent,
} from "@/content/cms-schema";

async function getAuthEmail(): Promise<string | null> {
  const cookieStore = await cookies();
  const tokenCookie = cookieStore.get("admin_token");
  if (!tokenCookie) return null;
  try {
    const verified = await jwtVerify(tokenCookie.value, JWT_SECRET);
    return typeof verified.payload.email === "string"
      ? verified.payload.email
      : "admin@kairosegroup.com";
  } catch {
    return null;
  }
}

export async function GET() {
  const authEmail = await getAuthEmail();
  if (!authEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseAdmin = getSupabaseAdmin();
  const supabaseConfigured = isSupabaseAdminConfigured();

  if (!supabaseAdmin) {
    return NextResponse.json({
      success: true,
      supabaseConfigured: false,
      actorEmail: authEmail,
      siteSettings: defaultSiteSettings,
      hero: defaultHeroData,
      services: defaultServices,
      designs: defaultPopularDesigns,
      testimonials: [defaultTestimonial],
      faqs: defaultFaqs,
      gallery: [],
      cmsSchema: WEBSITE_CMS_SCHEMA,
      cmsSections: DEFAULT_WEBSITE_CMS,
      subscribers: [],
      logs: [],
      stats: {
        totalDesigns: defaultPopularDesigns.length,
        totalServices: defaultServices.length,
        totalGalleryImages: 0,
        totalSubscribers: 0,
        totalLogs: 0,
      },
    });
  }

  try {
    const [
      settingsRes,
      heroRes,
      servicesRes,
      designsRes,
      testimonialsRes,
      faqsRes,
      galleryRes,
      cmsRes,
      subscribersRes,
      logsRes,
    ] = await Promise.all([
      supabaseAdmin.from("site_settings").select("*").eq("id", "global").maybeSingle(),
      supabaseAdmin.from("homepage_hero").select("*").limit(1).maybeSingle(),
      supabaseAdmin.from("services").select("*").order("sort_order", { ascending: true }),
      supabaseAdmin.from("popular_designs").select("*").order("sort_order", { ascending: true }),
      supabaseAdmin.from("testimonials").select("*").order("sort_order", { ascending: true }),
      supabaseAdmin.from("faqs").select("*").order("sort_order", { ascending: true }),
      supabaseAdmin.from("gallery_images").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("website_cms").select("*"),
      supabaseAdmin.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("action_logs").select("*").order("created_at", { ascending: false }).limit(100),
    ]);

    const sData = settingsRes.data;
    const siteSettings = sData
      ? {
          phone: sData.phone || defaultSiteSettings.phone,
          phoneMobile: sData.phone_mobile || defaultSiteSettings.phoneMobile,
          email: sData.email || defaultSiteSettings.email,
          secondaryEmail: sData.secondary_email || defaultSiteSettings.secondaryEmail,
          whatsappNumber: sData.whatsapp_number || defaultSiteSettings.whatsappNumber,
          whatsappMessage: sData.whatsapp_message || defaultSiteSettings.whatsappMessage,
          address: sData.address || defaultSiteSettings.address,
          hours: sData.hours || defaultSiteSettings.hours,
          websiteDisplay: sData.website_display || defaultSiteSettings.websiteDisplay,
          websiteUrl: sData.website_url || defaultSiteSettings.websiteUrl,
          instagram: sData.instagram || defaultSiteSettings.instagram,
          linkedin: sData.linkedin || defaultSiteSettings.linkedin,
          pinterest: sData.pinterest || defaultSiteSettings.pinterest,
          legalName: sData.legal_name || defaultSiteSettings.legalName,
          brandTagline: sData.brand_tagline || defaultSiteSettings.brandTagline,
        }
      : defaultSiteSettings;

    const hData = heroRes.data;
    const hero = hData
      ? {
          brandTitle: hData.brand_title || defaultHeroData.brandTitle,
          brandTagline: hData.brand_tagline || defaultHeroData.brandTagline,
          headline: hData.headline || defaultHeroData.headline,
          description: hData.description || defaultHeroData.description,
          ctaText: hData.cta_text || defaultHeroData.ctaText,
          images: Array.isArray(hData.images) && hData.images.length > 0 ? hData.images : defaultHeroData.images,
        }
      : defaultHeroData;

    const services =
      servicesRes.data && servicesRes.data.length > 0
        ? servicesRes.data.map((item) => ({
            id: item.id,
            title: item.title,
            category: item.category || "Architecture",
            description: item.description,
            imageUrl: item.image_url,
            accentBadge: item.badge || "",
            sortOrder: item.sort_order ?? 0,
          }))
        : defaultServices.map((s, idx) => ({ ...s, sortOrder: idx }));

    const designs =
      designsRes.data && designsRes.data.length > 0
        ? designsRes.data.map((item) => ({
            id: item.id,
            title: item.title,
            category: item.category,
            description: item.description,
            imageUrl: item.image_url,
            ctaText: item.cta_text || "Make it Yours",
            sortOrder: item.sort_order ?? 0,
          }))
        : defaultPopularDesigns.map((d, idx) => ({ ...d, sortOrder: idx }));

    const testimonials =
      testimonialsRes.data && testimonialsRes.data.length > 0
        ? testimonialsRes.data.map((item) => ({
            id: item.id,
            clientName: item.client_name,
            clientRole: item.client_role,
            quote: item.quote,
            videoThumbnail: item.video_thumbnail,
            videoUrl: item.video_url || "",
            ctaText: item.cta_text || "Begin Your Journey",
          }))
        : [defaultTestimonial];

    const faqs =
      faqsRes.data && faqsRes.data.length > 0
        ? faqsRes.data.map((item) => ({
            id: item.id,
            question: item.question,
            answer: item.answer,
            sortOrder: item.sort_order ?? 0,
          }))
        : defaultFaqs.map((f, idx) => ({ ...f, sortOrder: idx }));

    const gallery = galleryRes.data || [];
    const subscribers = subscribersRes.data || [];
    const logs = logsRes.data || [];

    const cmsSections: WebsiteCmsContent = Object.fromEntries(
      Object.entries(DEFAULT_WEBSITE_CMS).map(([k, v]) => [k, { ...v }])
    );
    if (cmsRes.data) {
      for (const row of cmsRes.data) {
        if (row.section_key && row.content && typeof row.content === "object") {
          cmsSections[row.section_key] = {
            ...(cmsSections[row.section_key] || {}),
            ...(row.content as Record<string, string>),
          };
        }
      }
    }

    return NextResponse.json({
      success: true,
      supabaseConfigured,
      actorEmail: authEmail,
      siteSettings,
      hero,
      services,
      designs,
      testimonials,
      faqs,
      gallery,
      cmsSchema: WEBSITE_CMS_SCHEMA,
      cmsSections,
      subscribers,
      logs,
      stats: {
        totalDesigns: designs.length,
        totalServices: services.length,
        totalGalleryImages: gallery.length,
        totalSubscribers: subscribers.length,
        totalLogs: logs.length,
      },
    });
  } catch (err) {
    console.error("[KaiRose Admin GET] error:", err);
    return NextResponse.json(
      { error: "Failed to load admin data from Supabase." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authEmail = await getAuthEmail();
  if (!authEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Please add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const { resource, payload } = body;

    if (resource === "site_settings") {
      const { error } = await supabaseAdmin.from("site_settings").upsert(
        {
          id: "global",
          phone: payload.phone,
          phone_mobile: payload.phoneMobile,
          email: payload.email,
          secondary_email: payload.secondaryEmail,
          whatsapp_number: payload.whatsappNumber,
          whatsapp_message: payload.whatsappMessage,
          address: payload.address,
          hours: payload.hours,
          website_display: payload.websiteDisplay,
          website_url: payload.websiteUrl,
          instagram: payload.instagram,
          linkedin: payload.linkedin,
          pinterest: payload.pinterest,
          legal_name: payload.legalName,
          brand_tagline: payload.brandTagline,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
      if (error) throw error;
      await logAdminAction(
        supabaseAdmin,
        authEmail,
        "UPDATE_GLOBAL_SETTINGS",
        `Updated global contact info (Phone: ${payload.phone}, Email: ${payload.email}, WhatsApp: ${payload.whatsappNumber})`
      );
      revalidatePath("/", "layout");
      return NextResponse.json({ success: true });
    }

    if (resource === "website_cms") {
      const { sectionKey, content } = payload as {
        sectionKey: string;
        content: Record<string, string>;
      };
      const sectionDef = WEBSITE_CMS_SCHEMA.find((s) => s.key === sectionKey);
      if (!sectionDef) {
        return NextResponse.json({ error: "Invalid CMS section key" }, { status: 400 });
      }

      // Enforce character limits so website styles & layout never break
      for (const field of sectionDef.fields) {
        const val = content[field.key] || "";
        if (field.maxChars && val.length > field.maxChars) {
          return NextResponse.json(
            {
              error: `"${field.label}" exceeds max ${field.maxChars} characters (currently ${val.length}).`,
            },
            { status: 400 }
          );
        }
      }

      const { error } = await supabaseAdmin.from("website_cms").upsert(
        {
          section_key: sectionKey,
          content,
          updated_at: new Date().toISOString(),
          updated_by: authEmail,
        },
        { onConflict: "section_key" }
      );
      if (error) throw error;

      // Keep homepage_hero synced if editing hero section
      if (sectionKey === "hero") {
        await supabaseAdmin.from("homepage_hero").upsert(
          {
            id: "main",
            brand_title: content.brandTitle || "KAIROSE",
            brand_tagline: content.brandTagline || "INTERIOR DESIGN STUDIO FOR TIMELESS SPACES",
            headline: content.headline || "Redefining Luxury Interiors.",
            description: content.description || "",
            cta_text: content.ctaText || "Book A Consultation",
            images: [
              { url: content.image1Url || "", alt: content.image1Alt || "" },
              { url: content.image2Url || "", alt: content.image2Alt || "" },
              { url: content.image3Url || "", alt: content.image3Alt || "" },
            ].filter((img) => Boolean(img.url)),
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );
      }

      await logAdminAction(
        supabaseAdmin,
        authEmail,
        "UPDATE_WEBSITE_CMS",
        `Updated Website CMS section: ${sectionDef.title}`
      );
      revalidatePath("/", "layout");
      return NextResponse.json({ success: true });
    }

    if (resource === "homepage_hero") {
      const { error } = await supabaseAdmin.from("homepage_hero").upsert(
        {
          id: "main",
          brand_title: payload.brandTitle,
          brand_tagline: payload.brandTagline,
          headline: payload.headline,
          description: payload.description,
          cta_text: payload.ctaText,
          images: payload.images || [],
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
      if (error) throw error;
      await logAdminAction(
        supabaseAdmin,
        authEmail,
        "UPDATE_HERO",
        "Updated homepage hero headline, copy, and showcase images"
      );
      return NextResponse.json({ success: true });
    }

    if (resource === "popular_designs") {
      const id =
        payload.id ||
        payload.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") +
          "-" +
          Date.now().toString().slice(-4);
      const { error } = await supabaseAdmin.from("popular_designs").upsert(
        {
          id,
          title: payload.title,
          category: payload.category || "Living",
          description: payload.description,
          image_url: payload.imageUrl,
          cta_text: payload.ctaText || "Make it Yours",
          sort_order: Number(payload.sortOrder) || 0,
        },
        { onConflict: "id" }
      );
      if (error) throw error;
      await logAdminAction(
        supabaseAdmin,
        authEmail,
        "SAVE_DESIGN",
        `Saved portfolio design: ${payload.title}`
      );
      return NextResponse.json({ success: true, id });
    }

    if (resource === "services") {
      const id =
        payload.id ||
        payload.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") +
          "-" +
          Date.now().toString().slice(-4);
      const { error } = await supabaseAdmin.from("services").upsert(
        {
          id,
          title: payload.title,
          category: payload.category || "Architecture",
          description: payload.description,
          image_url: payload.imageUrl,
          badge: payload.accentBadge || "",
          sort_order: Number(payload.sortOrder) || 0,
        },
        { onConflict: "id" }
      );
      if (error) throw error;
      await logAdminAction(
        supabaseAdmin,
        authEmail,
        "SAVE_SERVICE",
        `Saved service: ${payload.title}`
      );
      return NextResponse.json({ success: true, id });
    }

    if (resource === "testimonials") {
      const id = payload.id || `testimonial-${Date.now()}`;
      const { error } = await supabaseAdmin.from("testimonials").upsert(
        {
          id,
          client_name: payload.clientName,
          client_role: payload.clientRole,
          quote: payload.quote,
          video_thumbnail: payload.videoThumbnail,
          video_url: payload.videoUrl || "",
          cta_text: payload.ctaText || "Begin Your Journey",
          sort_order: Number(payload.sortOrder) || 0,
        },
        { onConflict: "id" }
      );
      if (error) throw error;
      await logAdminAction(
        supabaseAdmin,
        authEmail,
        "SAVE_TESTIMONIAL",
        `Saved testimonial from ${payload.clientName}`
      );
      return NextResponse.json({ success: true, id });
    }

    if (resource === "faqs") {
      const id = payload.id || `faq-${Date.now()}`;
      const { error } = await supabaseAdmin.from("faqs").upsert(
        {
          id,
          question: payload.question,
          answer: payload.answer,
          sort_order: Number(payload.sortOrder) || 0,
        },
        { onConflict: "id" }
      );
      if (error) throw error;
      await logAdminAction(
        supabaseAdmin,
        authEmail,
        "SAVE_FAQ",
        `Saved FAQ: ${payload.question}`
      );
      return NextResponse.json({ success: true, id });
    }

    if (resource === "inquiry_status") {
      const { error } = await supabaseAdmin
        .from("consultation_inquiries")
        .update({ status: payload.status })
        .eq("id", payload.id);
      if (error) throw error;
      await logAdminAction(
        supabaseAdmin,
        authEmail,
        "UPDATE_INQUIRY",
        `Updated inquiry #${payload.id} status to ${payload.status}`
      );
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown resource" }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database operation failed";
    console.error("[KaiRose Admin POST] error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authEmail = await getAuthEmail();
  if (!authEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const resource = searchParams.get("resource");
    const id = searchParams.get("id");

    if (!resource || !id) {
      return NextResponse.json(
        { error: "Missing resource or id parameter" },
        { status: 400 }
      );
    }

    if (resource === "gallery_images") {
      const { data: row } = await supabaseAdmin
        .from("gallery_images")
        .select("filename")
        .eq("id", id)
        .maybeSingle();

      if (row?.filename) {
        await supabaseAdmin.storage
          .from(KAIROSE_MEDIA_BUCKET)
          .remove([row.filename]);
      }

      const { error } = await supabaseAdmin
        .from("gallery_images")
        .delete()
        .eq("id", id);
      if (error) throw error;
    } else if (
      [
        "popular_designs",
        "services",
        "testimonials",
        "faqs",
        "consultation_inquiries",
        "newsletter_subscribers",
      ].includes(resource)
    ) {
      const { error } = await supabaseAdmin.from(resource).delete().eq("id", id);
      if (error) throw error;
    } else {
      return NextResponse.json({ error: "Invalid resource" }, { status: 400 });
    }

    await logAdminAction(
      supabaseAdmin,
      authEmail,
      "DELETE_ITEM",
      `Deleted ${resource} item #${id}`
    );

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Delete failed";
    console.error("[KaiRose Admin DELETE] error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
