import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, projectType, propertyType, location, details, notes, topic } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email are required fields." },
        { status: 400 }
      );
    }

    const supabaseAdmin = getSupabaseAdmin();
    if (supabaseAdmin) {
      const { error } = await supabaseAdmin.from("consultation_inquiries").insert({
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        phone: String(phone || "").trim(),
        property_type: String(propertyType || projectType || "Dubai Villa"),
        location: String(location || "Dubai"),
        topic: String(topic || "General Consultation"),
        notes: String(notes || details || "").trim(),
        status: "new",
      });

      if (error) {
        console.warn("[KaiRose Consultation] Supabase insert warning:", error.message);
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your inquiry has been received. Our senior design team will be in touch.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Consultation route error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while processing your request." },
      { status: 500 }
    );
  }
}
