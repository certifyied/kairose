"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  Globe,
  Layers,
  Briefcase,
  Sparkles,
  Image as ImageIcon,
  MessageSquareQuote,
  Users,
  Activity,
  LogOut,
  ExternalLink,
  Save,
  Plus,
  Trash2,
  Edit3,
  Copy,
  Check,
  AlertTriangle,
  Phone,
  Mail,
  MessageCircle,
} from "lucide-react";
import { SupabasePhotoUpload } from "@/components/admin/SupabasePhotoUpload";
import { WebsiteCmsEditor } from "@/components/admin/WebsiteCmsEditor";
import {
  CmsSectionDef,
  DEFAULT_WEBSITE_CMS,
  WEBSITE_CMS_SCHEMA,
  WebsiteCmsContent,
} from "@/content/cms-schema";
import type {
  SiteSettings,
  ServiceItem,
  DesignProject,
  TestimonialItem,
  FaqItem,
} from "@/lib/supabase";

type TabId =
  | "stats"
  | "settings"
  | "cms"
  | "designs"
  | "services"
  | "gallery"
  | "testimonials"
  | "subscribers"
  | "logs";

interface GalleryRow {
  id: number;
  image_url: string;
  title: string;
  category: string;
  description: string;
  filename: string;
  aspect_ratio: number;
  created_at: string;
}

interface SubscriberRow {
  id: number;
  email: string;
  created_at: string;
}

interface LogRow {
  id: number;
  actor_email: string;
  action_type: string;
  description: string;
  created_at: string;
}

const DESIGN_CATEGORIES: DesignProject["category"][] = [
  "Living",
  "Kitchen",
  "Bedroom",
  "Wardrobe",
  "Dining",
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("stats");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [supabaseConfigured, setSupabaseConfigured] = useState(true);
  const [actorEmail, setActorEmail] = useState("admin@kairosegroup.com");
  const [notification, setNotification] = useState<{
    msg: string;
    isError: boolean;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | number | null>(null);

  // Data States
  const [stats, setStats] = useState({
    totalDesigns: 0,
    totalServices: 0,
    totalGalleryImages: 0,
    totalSubscribers: 0,
    totalLogs: 0,
  });
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [cmsSchema, setCmsSchema] = useState<CmsSectionDef[]>(WEBSITE_CMS_SCHEMA);
  const [cmsSections, setCmsSections] = useState<WebsiteCmsContent>(DEFAULT_WEBSITE_CMS);
  const [services, setServices] = useState<(ServiceItem & { sortOrder?: number })[]>([]);
  const [designs, setDesigns] = useState<(DesignProject & { sortOrder?: number })[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<(FaqItem & { sortOrder?: number })[]>([]);
  const [gallery, setGallery] = useState<GalleryRow[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);
  const [logs, setLogs] = useState<LogRow[]>([]);

  // Form States for CRUD
  const [designForm, setDesignForm] = useState<{
    id?: string;
    title: string;
    category: DesignProject["category"];
    description: string;
    imageUrl: string;
    ctaText: string;
    sortOrder: number;
  }>({
    title: "",
    category: "Living",
    description: "",
    imageUrl: "",
    ctaText: "Make it Yours",
    sortOrder: 0,
  });

  const [serviceForm, setServiceForm] = useState<{
    id?: string;
    title: string;
    category: string;
    description: string;
    imageUrl: string;
    accentBadge: string;
    sortOrder: number;
  }>({
    title: "",
    category: "Turnkey Contracting",
    description: "",
    imageUrl: "",
    accentBadge: "",
    sortOrder: 0,
  });

  const [testimonialForm, setTestimonialForm] = useState<{
    id?: string;
    clientName: string;
    clientRole: string;
    quote: string;
    videoThumbnail: string;
    ctaText: string;
    sortOrder: number;
  }>({
    clientName: "",
    clientRole: "",
    quote: "",
    videoThumbnail: "",
    ctaText: "Begin Your Journey",
    sortOrder: 0,
  });

  const [faqForm, setFaqForm] = useState<{
    id?: string;
    question: string;
    answer: string;
    sortOrder: number;
  }>({
    question: "",
    answer: "",
    sortOrder: 0,
  });

  const [galleryMeta, setGalleryMeta] = useState({
    title: "",
    category: "Portfolio",
    description: "",
  });

  const showNotification = useCallback((msg: string, isError = false) => {
    setNotification({ msg, isError });
    setTimeout(() => {
      setNotification((prev) => (prev?.msg === msg ? null : prev));
    }, 4500);
  }, []);

  const loadAllData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/data", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        showNotification(data.error || "Failed to load dashboard data", true);
        return;
      }

      setSupabaseConfigured(Boolean(data.supabaseConfigured));
      if (data.actorEmail) setActorEmail(data.actorEmail);
      if (data.stats) setStats(data.stats);
      if (data.siteSettings) setSiteSettings(data.siteSettings);
      if (data.cmsSchema) setCmsSchema(data.cmsSchema);
      if (data.cmsSections) setCmsSections(data.cmsSections);
      setServices(data.services || []);
      setDesigns(data.designs || []);
      setTestimonials(data.testimonials || []);
      setFaqs(data.faqs || []);
      setGallery(data.gallery || []);
      setSubscribers(data.subscribers || []);
      setLogs(data.logs || []);
    } catch {
      showNotification("Error connecting to admin API", true);
    } finally {
      setLoading(false);
    }
  }, [router, showNotification]);

  useEffect(() => {
    let ignore = false;
    async function init() {
      await Promise.resolve();
      if (!ignore) {
        await loadAllData();
      }
    }
    init();
    return () => {
      ignore = true;
    };
  }, [loadAllData]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const saveResource = async (resource: string, payload: unknown, successMsg: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resource, payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        showNotification(data.error || "Failed to save changes", true);
        return false;
      }
      showNotification(successMsg);
      await loadAllData();
      return true;
    } catch {
      showNotification("Network error while saving.", true);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const deleteResource = async (resource: string, id: string | number, label: string) => {
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/data?resource=${encodeURIComponent(resource)}&id=${encodeURIComponent(String(id))}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        showNotification(data.error || "Failed to delete item", true);
        return;
      }
      showNotification(`Deleted ${label}`);
      await loadAllData();
    } catch {
      showNotification("Network error while deleting.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUrl = (id: string | number, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const tabs: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "stats", label: "Overview", icon: LayoutDashboard },
    { id: "settings", label: "Global Settings", icon: Globe },
    { id: "cms", label: "Website CMS", icon: Sparkles },
    { id: "designs", label: "Portfolio Designs", icon: Layers },
    { id: "services", label: "Services", icon: Briefcase },
    { id: "gallery", label: "Media Gallery", icon: ImageIcon },
    { id: "testimonials", label: "Reviews & FAQs", icon: MessageSquareQuote },
    { id: "subscribers", label: "Subscribers", icon: Users },
    { id: "logs", label: "Activity Logs", icon: Activity },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F1E8] flex items-center justify-center font-montserrat">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#452702] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-[0.22em] text-[#452702] font-semibold">
            Loading KaiRose Admin Workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F1E8] text-[#221E1B] font-montserrat">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 rounded-[3px] shadow-xl border text-xs font-semibold tracking-wide transition-all ${
            notification.isError
              ? "bg-red-950 text-white border-red-800"
              : "bg-[#452702] text-white border-[#7E4E15]"
          }`}
        >
          {notification.msg}
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-black/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="relative h-12 w-28 flex-shrink-0">
              <Image
                src="/images/kairose-logo.png"
                alt="KaiRose Admin"
                fill
                sizes="120px"
                className="object-contain object-left"
              />
            </Link>
            <div className="hidden sm:block border-l border-black/15 pl-4">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#7E4E15] font-bold">
                Studio Management
              </p>
              <h1 className="font-cradley text-lg text-[#452702] leading-tight">
                Admin Dashboard
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-block text-xs text-[#221E1B]/70 bg-[#FAF6F0] px-3 py-1.5 rounded-[2px] border border-black/10">
              {actorEmail}
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-black/15 hover:border-[#452702] text-xs font-semibold uppercase tracking-wider text-[#452702] rounded-[2px] transition-colors"
            >
              <span className="hidden sm:inline">Live Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#452702] hover:bg-[#5D3503] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 border-t border-black/5 overflow-x-auto">
          <nav className="flex items-center gap-1 sm:gap-2 py-2 min-w-max">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[2px] text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-[#452702] text-white shadow-xs"
                      : "text-[#221E1B]/75 hover:text-[#452702] hover:bg-[#FAF6F0]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        {!supabaseConfigured && (
          <div className="bg-amber-50 border border-amber-300 rounded-[4px] p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 space-y-1">
              <p className="font-bold uppercase tracking-wider">
                Supabase Connection Pending
              </p>
              <p>
                Running in preview mode with curated defaults. To enable live database persistence and Supabase-only photo uploads, add{" "}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>, and{" "}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">SUPABASE_SECRET_KEY</code> to{" "}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">.env.local</code> and run{" "}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">supabase/schema.sql</code>.
              </p>
            </div>
          </div>
        )}

        {/* ==================== 1. OVERVIEW TAB ==================== */}
        {activeTab === "stats" && (
          <div className="space-y-8">
            <div>
              <h2 className="font-cradley text-2xl sm:text-3xl text-[#452702] uppercase">
                Studio Overview
              </h2>
              <p className="text-xs sm:text-sm text-[#221E1B]/75 mt-1">
                Manage global contact details, whole-website CMS copy, Supabase-hosted photography, and portfolio projects.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { label: "Website CMS", value: cmsSchema.length, tab: "cms" as TabId },
                { label: "Portfolio Designs", value: stats.totalDesigns, tab: "designs" as TabId },
                { label: "Core Services", value: stats.totalServices, tab: "services" as TabId },
                { label: "Supabase Photos", value: stats.totalGalleryImages, tab: "gallery" as TabId },
                { label: "Subscribers", value: stats.totalSubscribers, tab: "subscribers" as TabId },
              ].map((kpi) => (
                <button
                  key={kpi.label}
                  type="button"
                  onClick={() => setActiveTab(kpi.tab)}
                  className="bg-[#FAF6F0] border border-black/10 hover:border-[#7E4E15] p-5 rounded-[4px] text-left transition-all cursor-pointer shadow-xs"
                >
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#7E4E15] font-bold">
                    {kpi.label}
                  </p>
                  <p className="font-cradley text-3xl text-[#452702] mt-2">
                    {kpi.value}
                  </p>
                </button>
              ))}
            </div>

            {/* Active Global Contact Summary Card */}
            {siteSettings && (
              <div className="bg-[#FAF6F0] border border-black/10 rounded-[4px] p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/10 pb-4">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#7E4E15] font-bold">
                      Live Global Contact Configuration
                    </span>
                    <h3 className="font-cradley text-xl text-[#452702] mt-0.5">
                      {siteSettings.legalName}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("settings")}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#452702] text-white text-xs uppercase tracking-wider font-semibold rounded-[2px] hover:bg-[#5D3503] cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Edit Global Settings
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-start gap-3 bg-white p-4 rounded-[3px] border border-black/5">
                    <Phone className="w-4 h-4 text-[#7E4E15] mt-0.5" />
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#221E1B]/60 font-bold">
                        Global Phone
                      </p>
                      <p className="font-semibold text-[#452702]">{siteSettings.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 bg-white p-4 rounded-[3px] border border-black/5">
                    <Mail className="w-4 h-4 text-[#7E4E15] mt-0.5" />
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#221E1B]/60 font-bold">
                        Global Email
                      </p>
                      <p className="font-semibold text-[#452702]">{siteSettings.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 bg-white p-4 rounded-[3px] border border-black/5">
                    <MessageCircle className="w-4 h-4 text-[#7E4E15] mt-0.5" />
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#221E1B]/60 font-bold">
                        Global WhatsApp
                      </p>
                      <p className="font-semibold text-[#452702]">{siteSettings.whatsappNumber}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== 2. GLOBAL SETTINGS TAB ==================== */}
        {activeTab === "settings" && siteSettings && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveResource(
                "site_settings",
                siteSettings,
                "Global phone, email, WhatsApp & studio settings saved!"
              );
            }}
            className="bg-[#FAF6F0] border border-black/10 rounded-[4px] p-6 sm:p-8 space-y-6"
          >
            <div className="border-b border-black/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-cradley text-2xl text-[#452702] uppercase">
                  Global Contact & Studio Settings
                </h2>
                <p className="text-xs text-[#221E1B]/75 mt-1">
                  Updates here apply globally across Header, Footer, Contact Page, About Page, and all WhatsApp / Call buttons.
                </p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#452702] hover:bg-[#5D3503] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? "Saving..." : "Save Global Settings"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  Global Phone Number
                </label>
                <input
                  type="text"
                  required
                  value={siteSettings.phone}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, phone: e.target.value })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  Secondary / Mobile Phone
                </label>
                <input
                  type="text"
                  value={siteSettings.phoneMobile}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, phoneMobile: e.target.value })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  Primary Email Address
                </label>
                <input
                  type="email"
                  required
                  value={siteSettings.email}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, email: e.target.value })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  Secondary Email Address
                </label>
                <input
                  type="email"
                  value={siteSettings.secondaryEmail}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, secondaryEmail: e.target.value })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  Global WhatsApp Number
                </label>
                <input
                  type="text"
                  required
                  value={siteSettings.whatsappNumber}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      whatsappNumber: e.target.value,
                    })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  WhatsApp Default Pre-filled Message
                </label>
                <input
                  type="text"
                  value={siteSettings.whatsappMessage}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      whatsappMessage: e.target.value,
                    })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  Studio Address
                </label>
                <input
                  type="text"
                  value={siteSettings.address}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, address: e.target.value })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  Studio Hours
                </label>
                <input
                  type="text"
                  value={siteSettings.hours}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, hours: e.target.value })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  Website Display & URL
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={siteSettings.websiteDisplay}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        websiteDisplay: e.target.value,
                      })
                    }
                    placeholder="www.kairosegroup.com"
                    className="w-full bg-white border border-black/15 px-3 py-2.5 text-sm rounded-[2px]"
                  />
                  <input
                    type="url"
                    value={siteSettings.websiteUrl}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        websiteUrl: e.target.value,
                      })
                    }
                    placeholder="https://www.kairosegroup.com"
                    className="w-full bg-white border border-black/15 px-3 py-2.5 text-sm rounded-[2px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  Instagram URL
                </label>
                <input
                  type="url"
                  value={siteSettings.instagram}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, instagram: e.target.value })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={siteSettings.linkedin}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, linkedin: e.target.value })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  Registered Legal Name
                </label>
                <input
                  type="text"
                  value={siteSettings.legalName}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, legalName: e.target.value })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1.5">
                  Brand Tagline
                </label>
                <input
                  type="text"
                  value={siteSettings.brandTagline}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      brandTagline: e.target.value,
                    })
                  }
                  className="w-full bg-white border border-black/15 px-3.5 py-2.5 text-sm rounded-[2px]"
                />
              </div>
            </div>
          </form>
        )}

        {/* ==================== 3. PORTFOLIO DESIGNS TAB ==================== */}
        {activeTab === "designs" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Add / Edit Design Form */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!designForm.imageUrl) {
                  showNotification("Please upload a photo to Supabase first.", true);
                  return;
                }
                const ok = await saveResource(
                  "popular_designs",
                  designForm,
                  designForm.id ? "Design updated!" : "New design added to portfolio!"
                );
                if (ok) {
                  setDesignForm({
                    title: "",
                    category: "Living",
                    description: "",
                    imageUrl: "",
                    ctaText: "Make it Yours",
                    sortOrder: designs.length,
                  });
                }
              }}
              className="lg:col-span-5 bg-[#FAF6F0] border border-black/10 rounded-[4px] p-6 space-y-4 h-fit"
            >
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
                <h3 className="font-cradley text-xl text-[#452702] uppercase">
                  {designForm.id ? "Edit Portfolio Design" : "Add Portfolio Design"}
                </h3>
                {designForm.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setDesignForm({
                        title: "",
                        category: "Living",
                        description: "",
                        imageUrl: "",
                        ctaText: "Make it Yours",
                        sortOrder: designs.length,
                      })
                    }
                    className="text-xs text-[#7E4E15] underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  value={designForm.title}
                  onChange={(e) =>
                    setDesignForm({ ...designForm, title: e.target.value })
                  }
                  placeholder="Palm Jumeirah Signature Salon"
                  className="w-full bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1">
                    Category
                  </label>
                  <select
                    value={designForm.category}
                    onChange={(e) =>
                      setDesignForm({
                        ...designForm,
                        category: e.target.value as DesignProject["category"],
                      })
                    }
                    className="w-full bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                  >
                    {DESIGN_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={designForm.sortOrder}
                    onChange={(e) =>
                      setDesignForm({
                        ...designForm,
                        sortOrder: Number(e.target.value),
                      })
                    }
                    className="w-full bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={designForm.description}
                  onChange={(e) =>
                    setDesignForm({ ...designForm, description: e.target.value })
                  }
                  placeholder="Bespoke architectural millwork, Italian marble, and curated lighting..."
                  className="w-full bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                />
              </div>

              <SupabasePhotoUpload
                label="Design Photo (Supabase Storage Only)"
                folder="designs"
                value={designForm.imageUrl}
                onUploaded={(url) =>
                  setDesignForm((prev) => ({ ...prev, imageUrl: url }))
                }
                onError={(err) => showNotification(err, true)}
              />

              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#452702] hover:bg-[#5D3503] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] disabled:opacity-50 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{designForm.id ? "Update Design" : "Save Portfolio Design"}</span>
              </button>
            </form>

            {/* Existing Designs List */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-cradley text-xl text-[#452702] uppercase">
                Active Portfolio Designs ({designs.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {designs.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#FAF6F0] border border-black/10 rounded-[4px] overflow-hidden flex flex-col"
                  >
                    <div className="relative h-44 w-full bg-[#EFE6DC]">
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="360px"
                        className="object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#452702] rounded-[2px]">
                        {item.category}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h4 className="font-cradley text-lg text-[#452702]">
                          {item.title}
                        </h4>
                        <p className="text-xs text-[#221E1B]/75 line-clamp-2 mt-1">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-black/5">
                        <button
                          type="button"
                          onClick={() =>
                            setDesignForm({
                              id: item.id,
                              title: item.title,
                              category: item.category,
                              description: item.description,
                              imageUrl: item.imageUrl,
                              ctaText: item.ctaText,
                              sortOrder: item.sortOrder ?? 0,
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold uppercase text-[#452702] bg-white border border-black/15 rounded-[2px] hover:border-[#452702] cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            deleteResource("popular_designs", item.id, item.title)
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold uppercase text-red-700 bg-red-50 border border-red-200 rounded-[2px] hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 4. SERVICES TAB ==================== */}
        {activeTab === "services" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!serviceForm.imageUrl) {
                  showNotification("Please upload a service photo to Supabase first.", true);
                  return;
                }
                const ok = await saveResource(
                  "services",
                  serviceForm,
                  serviceForm.id ? "Service updated!" : "Service added!"
                );
                if (ok) {
                  setServiceForm({
                    title: "",
                    category: "Turnkey Contracting",
                    description: "",
                    imageUrl: "",
                    accentBadge: "",
                    sortOrder: services.length,
                  });
                }
              }}
              className="lg:col-span-5 bg-[#FAF6F0] border border-black/10 rounded-[4px] p-6 space-y-4 h-fit"
            >
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
                <h3 className="font-cradley text-xl text-[#452702] uppercase">
                  {serviceForm.id ? "Edit Service" : "Add Service"}
                </h3>
                {serviceForm.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setServiceForm({
                        title: "",
                        category: "Turnkey Contracting",
                        description: "",
                        imageUrl: "",
                        accentBadge: "",
                        sortOrder: services.length,
                      })
                    }
                    className="text-xs text-[#7E4E15] underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1">
                  Service Title
                </label>
                <input
                  type="text"
                  required
                  value={serviceForm.title}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, title: e.target.value })
                  }
                  placeholder="INTERIOR TURNKEY FITOUT"
                  className="w-full bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={serviceForm.category}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, category: e.target.value })
                    }
                    className="w-full bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={serviceForm.accentBadge}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, accentBadge: e.target.value })
                    }
                    placeholder="Concept to Handover"
                    className="w-full bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={serviceForm.description}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, description: e.target.value })
                  }
                  className="w-full bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                />
              </div>

              <SupabasePhotoUpload
                label="Service Showcase Photo (Supabase)"
                folder="services"
                value={serviceForm.imageUrl}
                onUploaded={(url) =>
                  setServiceForm((prev) => ({ ...prev, imageUrl: url }))
                }
                onError={(err) => showNotification(err, true)}
              />

              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#452702] hover:bg-[#5D3503] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{serviceForm.id ? "Update Service" : "Save Service"}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-cradley text-xl text-[#452702] uppercase">
                Studio Services ({services.length})
              </h3>
              <div className="space-y-3">
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className="bg-[#FAF6F0] border border-black/10 rounded-[4px] p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4"
                  >
                    <div className="relative w-full sm:w-28 h-24 rounded-[3px] overflow-hidden bg-[#EFE6DC] flex-shrink-0">
                      <Image
                        src={svc.imageUrl}
                        alt={svc.title}
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#7E4E15]">
                        {svc.category}
                      </span>
                      <h4 className="font-cradley text-lg text-[#452702]">
                        {svc.title}
                      </h4>
                      <p className="text-xs text-[#221E1B]/75 line-clamp-2 mt-0.5">
                        {svc.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() =>
                          setServiceForm({
                            id: svc.id,
                            title: svc.title,
                            category: svc.category,
                            description: svc.description,
                            imageUrl: svc.imageUrl,
                            accentBadge: svc.accentBadge || "",
                            sortOrder: svc.sortOrder ?? 0,
                          })
                        }
                        className="px-3 py-1.5 text-[11px] font-semibold uppercase text-[#452702] bg-white border border-black/15 rounded-[2px] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteResource("services", svc.id, svc.title)}
                        className="px-3 py-1.5 text-[11px] font-semibold uppercase text-red-700 bg-red-50 border border-red-200 rounded-[2px] cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5. UNIFIED WEBSITE CMS TAB ==================== */}
        {activeTab === "cms" && (
          <WebsiteCmsEditor
            schema={cmsSchema}
            sections={cmsSections}
            saving={saving}
            onSaveSection={async (sectionKey, content) =>
              saveResource(
                "website_cms",
                { sectionKey, content },
                `Published "${sectionKey}" section to live website!`
              )
            }
            onError={(msg) => showNotification(msg, true)}
          />
        )}

        {/* ==================== 6. MEDIA GALLERY TAB (SUPABASE ONLY) ==================== */}
        {activeTab === "gallery" && (
          <div className="space-y-6">
            <div className="bg-[#FAF6F0] border border-black/10 rounded-[4px] p-6 space-y-4">
              <div>
                <h2 className="font-cradley text-2xl text-[#452702] uppercase">
                  Supabase Media Gallery
                </h2>
                <p className="text-xs text-[#221E1B]/75 mt-1">
                  All uploaded images are converted to crisp WebP and stored exclusively in Supabase Storage (<code className="font-mono">kairose-media</code> bucket).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={galleryMeta.title}
                  onChange={(e) =>
                    setGalleryMeta({ ...galleryMeta, title: e.target.value })
                  }
                  placeholder="Photo Title (optional)"
                  className="bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                />
                <input
                  type="text"
                  value={galleryMeta.category}
                  onChange={(e) =>
                    setGalleryMeta({ ...galleryMeta, category: e.target.value })
                  }
                  placeholder="Category (e.g. Villa, Joinery)"
                  className="bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                />
                <input
                  type="text"
                  value={galleryMeta.description}
                  onChange={(e) =>
                    setGalleryMeta({ ...galleryMeta, description: e.target.value })
                  }
                  placeholder="Short Caption"
                  className="bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                />
              </div>

              <SupabasePhotoUpload
                label="Upload New Photo to Supabase"
                folder="gallery"
                saveToGallery={true}
                onUploaded={async () => {
                  showNotification("Photo uploaded to Supabase Storage!");
                  setGalleryMeta({ title: "", category: "Portfolio", description: "" });
                  await loadAllData();
                }}
                onError={(err) => showNotification(err, true)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {gallery.length === 0 ? (
                <div className="col-span-full bg-[#FAF6F0] border border-dashed border-black/20 rounded-[4px] p-10 text-center text-xs text-[#221E1B]/60">
                  No photos uploaded to Supabase Gallery yet. Use the uploader above to add high-resolution imagery.
                </div>
              ) : (
                gallery.map((img) => (
                  <div
                    key={img.id}
                    className="bg-[#FAF6F0] border border-black/10 rounded-[4px] overflow-hidden flex flex-col"
                  >
                    <div className="relative h-44 bg-[#EFE6DC]">
                      <Image
                        src={img.image_url}
                        alt={img.title || img.filename}
                        fill
                        sizes="300px"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="font-semibold text-xs text-[#452702] truncate">
                          {img.title || img.filename}
                        </p>
                        <p className="text-[10px] text-[#7E4E15] uppercase tracking-wider">
                          {img.category} • Aspect {img.aspect_ratio}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/5">
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(img.id, img.image_url)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#452702] hover:underline cursor-pointer"
                        >
                          {copiedId === img.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-700" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy URL
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            deleteResource("gallery_images", img.id, img.title || img.filename)
                          }
                          className="text-[11px] font-semibold text-red-700 hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ==================== 7. TESTIMONIALS & FAQS TAB ==================== */}
        {activeTab === "testimonials" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Testimonials */}
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await saveResource(
                    "testimonials",
                    testimonialForm,
                    "Client testimonial saved!"
                  );
                  if (ok) {
                    setTestimonialForm({
                      clientName: "",
                      clientRole: "",
                      quote: "",
                      videoThumbnail: "",
                      ctaText: "Begin Your Journey",
                      sortOrder: testimonials.length,
                    });
                  }
                }}
                className="bg-[#FAF6F0] border border-black/10 rounded-[4px] p-6 space-y-4"
              >
                <h3 className="font-cradley text-xl text-[#452702] uppercase">
                  Add / Edit Client Testimonial
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={testimonialForm.clientName}
                    onChange={(e) =>
                      setTestimonialForm({
                        ...testimonialForm,
                        clientName: e.target.value,
                      })
                    }
                    placeholder="Client Name"
                    className="bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                  />
                  <input
                    type="text"
                    required
                    value={testimonialForm.clientRole}
                    onChange={(e) =>
                      setTestimonialForm({
                        ...testimonialForm,
                        clientRole: e.target.value,
                      })
                    }
                    placeholder="Role / Location (e.g. Palm Jumeirah)"
                    className="bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={testimonialForm.quote}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, quote: e.target.value })
                  }
                  placeholder="Client review quote..."
                  className="w-full bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                />
                <SupabasePhotoUpload
                  label="Client / Project Photo (Supabase)"
                  folder="testimonials"
                  value={testimonialForm.videoThumbnail}
                  onUploaded={(url) =>
                    setTestimonialForm((prev) => ({ ...prev, videoThumbnail: url }))
                  }
                  onError={(err) => showNotification(err, true)}
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-[#452702] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] cursor-pointer"
                >
                  Save Testimonial
                </button>
              </form>

              <div className="space-y-2.5">
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="bg-[#FAF6F0] border border-black/10 rounded-[4px] p-4 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#452702]">
                        {t.clientName}{" "}
                        <span className="text-xs font-normal text-[#7E4E15]">
                          • {t.clientRole}
                        </span>
                      </p>
                      <p className="text-xs text-[#221E1B]/80 mt-1 line-clamp-2">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        deleteResource("testimonials", t.id, t.clientName)
                      }
                      className="text-xs text-red-700 font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQs */}
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await saveResource("faqs", faqForm, "FAQ saved!");
                  if (ok) {
                    setFaqForm({
                      question: "",
                      answer: "",
                      sortOrder: faqs.length,
                    });
                  }
                }}
                className="bg-[#FAF6F0] border border-black/10 rounded-[4px] p-6 space-y-4"
              >
                <h3 className="font-cradley text-xl text-[#452702] uppercase">
                  Add / Edit FAQ
                </h3>
                <input
                  type="text"
                  required
                  value={faqForm.question}
                  onChange={(e) =>
                    setFaqForm({ ...faqForm, question: e.target.value })
                  }
                  placeholder="Question"
                  className="w-full bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                />
                <textarea
                  rows={3}
                  required
                  value={faqForm.answer}
                  onChange={(e) =>
                    setFaqForm({ ...faqForm, answer: e.target.value })
                  }
                  placeholder="Answer"
                  className="w-full bg-white border border-black/15 px-3 py-2 text-sm rounded-[2px]"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-[#452702] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] cursor-pointer"
                >
                  Save FAQ
                </button>
              </form>

              <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {faqs.map((f) => (
                  <div
                    key={f.id}
                    className="bg-[#FAF6F0] border border-black/10 rounded-[4px] p-4 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-xs text-[#452702]">
                        {f.question}
                      </p>
                      <p className="text-xs text-[#221E1B]/75 mt-1 line-clamp-2">
                        {f.answer}
                      </p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setFaqForm({
                            id: f.id,
                            question: f.question,
                            answer: f.answer,
                            sortOrder: f.sortOrder ?? 0,
                          })
                        }
                        className="text-xs text-[#452702] font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteResource("faqs", f.id, f.question)}
                        className="text-xs text-red-700 font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 8. SUBSCRIBERS TAB ==================== */}
        {activeTab === "subscribers" && (
          <div className="max-w-2xl space-y-4">
            <h2 className="font-cradley text-2xl text-[#452702] uppercase">
              Journal Subscribers ({subscribers.length})
            </h2>
            <div className="bg-[#FAF6F0] border border-black/10 rounded-[4px] divide-y divide-black/10">
              {subscribers.length === 0 ? (
                <p className="p-8 text-xs text-[#221E1B]/65 text-center">
                  No newsletter subscribers yet.
                </p>
              ) : (
                subscribers.map((sub) => (
                  <div
                    key={sub.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="font-medium text-[#452702] truncate">
                      {sub.email}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        deleteResource("newsletter_subscribers", sub.id, sub.email)
                      }
                      className="text-red-700 hover:underline font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ==================== 9. ACTIVITY LOGS TAB ==================== */}
        {activeTab === "logs" && (
          <div className="space-y-4">
            <h2 className="font-cradley text-2xl text-[#452702] uppercase">
              Admin Activity Audit Logs ({logs.length})
            </h2>
            <div className="bg-[#FAF6F0] border border-black/10 rounded-[4px] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#EFE6DC] text-[#452702] uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Admin</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-[#221E1B]/60">
                        No activity logs recorded yet.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="hover:bg-white/60">
                        <td className="px-4 py-3 whitespace-nowrap text-[#221E1B]/70">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#452702]">
                          {log.actor_email}
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 bg-white border border-black/10 rounded text-[10px] font-bold uppercase text-[#7E4E15]">
                            {log.action_type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#221E1B]">{log.description}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
