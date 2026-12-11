import { createClient, SupabaseClient } from "@supabase/supabase-js";

export const KAIROSE_MEDIA_BUCKET = "kairose-media";

export const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "kairose_luxury_interiors_secret_key_2026"
);

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const secretKey =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "";
  if (!url || !secretKey) return null;

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

let bucketChecked = false;

export async function ensureMediaBucket(adminClient: SupabaseClient): Promise<void> {
  if (bucketChecked) return;
  try {
    const { data: buckets } = await adminClient.storage.listBuckets();
    const exists = buckets?.some((b) => b.id === KAIROSE_MEDIA_BUCKET || b.name === KAIROSE_MEDIA_BUCKET);
    if (!exists) {
      await adminClient.storage.createBucket(KAIROSE_MEDIA_BUCKET, {
        public: true,
        fileSizeLimit: 52428800, // 50MB
      });
    }
    bucketChecked = true;
  } catch (err) {
    console.warn("[KaiRose Storage] Unable to verify/create bucket:", err);
  }
}

export async function logAdminAction(
  adminClient: SupabaseClient | null,
  actorEmail: string,
  actionType: string,
  description: string,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  if (!adminClient) return;
  try {
    await adminClient.from("action_logs").insert({
      actor_email: actorEmail,
      action_type: actionType,
      description,
      metadata,
    });
  } catch (err) {
    console.warn("[KaiRose Admin Log] Failed to log action:", err);
  }
}
