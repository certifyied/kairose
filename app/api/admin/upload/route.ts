import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import sharp from "sharp";
import {
  ensureMediaBucket,
  getSupabaseAdmin,
  JWT_SECRET,
  KAIROSE_MEDIA_BUCKET,
  logAdminAction,
} from "@/lib/supabase-admin";

export const maxDuration = 60;

async function verifyAdminSession(): Promise<string | null> {
  const cookieStore = await cookies();
  const tokenCookie = cookieStore.get("admin_token");
  if (!tokenCookie) return null;

  try {
    const verified = await jwtVerify(tokenCookie.value, JWT_SECRET);
    if (verified.payload && typeof verified.payload.email === "string") {
      return verified.payload.email;
    }
    return "admin@kairosegroup.com";
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const authEmail = await verifyAdminSession();
  if (!authEmail) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return NextResponse.json(
      {
        error:
          "Supabase Storage is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in your environment.",
      },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      {
        error:
          "Failed to parse upload form data. Please ensure the file is under 50MB.",
      },
      { status: 400 }
    );
  }

  try {
    const file = formData.get("file") as File | null;
    const folder = ((formData.get("folder") as string) || "gallery").replace(
      /[^a-zA-Z0-9_-]/g,
      ""
    );
    const title = (formData.get("title") as string) || "";
    const category = (formData.get("category") as string) || "Portfolio";
    const description = (formData.get("description") as string) || "";
    const saveToGallery = formData.get("saveToGallery") !== "false";

    if (!file) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image exceeds 50MB limit." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);

    let uploadBuffer: Buffer = inputBuffer;
    let contentType = file.type || "image/webp";
    let ext = "webp";
    let width = 1200;
    let height = 800;

    try {
      const metadata = await sharp(inputBuffer).metadata();
      width = metadata.width || 1200;
      height = metadata.height || 800;
      uploadBuffer = await sharp(inputBuffer)
        .rotate()
        .webp({ quality: 88, effort: 5 })
        .toBuffer();
      contentType = "image/webp";
      ext = "webp";
    } catch {
      // If sharp cannot process (e.g., SVG), keep original buffer
      const origExt = file.name.split(".").pop()?.toLowerCase() || "png";
      ext = origExt.replace(/[^a-z0-9]/g, "") || "png";
    }

    const aspect = parseFloat((width / height).toFixed(3));
    const safeBase = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 40);
    const filename = `${folder}/${safeBase || "photo"}_${Date.now()}.${ext}`;

    await ensureMediaBucket(supabaseAdmin);

    const { error: uploadError } = await supabaseAdmin.storage
      .from(KAIROSE_MEDIA_BUCKET)
      .upload(filename, uploadBuffer, {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      console.error("[KaiRose Upload] Supabase Storage Error:", uploadError);
      return NextResponse.json(
        { error: `Supabase Storage upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from(KAIROSE_MEDIA_BUCKET)
      .getPublicUrl(filename);

    const publicUrl = publicUrlData.publicUrl;

    if (saveToGallery) {
      const { error: insertErr } = await supabaseAdmin
        .from("gallery_images")
        .insert({
          image_url: publicUrl,
          title: title || safeBase,
          category,
          description,
          filename,
          aspect_ratio: aspect,
        });

      if (insertErr) {
        console.warn("[KaiRose Upload] gallery_images insert warning:", insertErr.message);
      }
    }

    await logAdminAction(
      supabaseAdmin,
      authEmail,
      "UPLOAD_MEDIA",
      `Uploaded ${filename} (${width}x${height}px) to Supabase Storage`,
      { url: publicUrl, folder, width, height }
    );

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename,
      aspect,
      width,
      height,
      sizeBytes: uploadBuffer.length,
    });
  } catch (error) {
    console.error("[KaiRose Upload] Unexpected error:", error);
    return NextResponse.json(
      { error: "Failed to process and upload image to Supabase." },
      { status: 500 }
    );
  }
}
