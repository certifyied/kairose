"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  buildDynamicSiteConfig,
  defaultSiteSettings,
  SiteSettings,
} from "@/lib/supabase";

type DynamicSiteConfig = ReturnType<typeof buildDynamicSiteConfig>;

const defaultDynamicConfig = buildDynamicSiteConfig(defaultSiteSettings);

const SiteConfigContext = createContext<DynamicSiteConfig>(defaultDynamicConfig);

export function SiteConfigProvider({
  children,
  initialSettings,
}: {
  children: React.ReactNode;
  initialSettings?: SiteSettings;
}) {
  const [config, setConfig] = useState<DynamicSiteConfig>(() =>
    buildDynamicSiteConfig(initialSettings || defaultSiteSettings)
  );

  useEffect(() => {
    let active = true;
    fetch("/api/site-settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.settings) return;
        setConfig(buildDynamicSiteConfig(data.settings));
      })
      .catch(() => {
        // Fallback silently to default settings
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteConfigContext.Provider value={config}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig(): DynamicSiteConfig {
  return useContext(SiteConfigContext);
}
