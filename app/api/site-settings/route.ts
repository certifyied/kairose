import { NextResponse } from "next/server";
import { defaultSiteSettings, getSiteSettings } from "@/lib/supabase";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ success: true, settings });
  } catch {
    return NextResponse.json({ success: true, settings: defaultSiteSettings });
  }
}
