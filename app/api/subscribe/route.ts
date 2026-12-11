import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const supabaseAdmin = getSupabaseAdmin();
    if (supabaseAdmin) {
      const { error } = await supabaseAdmin
        .from("newsletter_subscribers")
        .upsert({ email: cleanEmail }, { onConflict: "email" });

      if (error) {
        console.warn("[KaiRose Subscribe] Supabase upsert warning:", error.message);
      }
    }

    return NextResponse.json(
      { success: true, message: "Thank you for subscribing to The KaiRose Journal." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Subscribe route error:", error);
    return NextResponse.json(
      { error: "Unable to complete subscription." },
      { status: 500 }
    );
  }
}
