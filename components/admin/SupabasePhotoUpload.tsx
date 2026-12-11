"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { Upload, Loader2, CheckCircle2 } from "lucide-react";

interface SupabasePhotoUploadProps {
  label?: string;
  value?: string;
  folder?: string;
  saveToGallery?: boolean;
  onUploaded: (url: string, meta?: { width: number; height: number; aspect: number }) => void;
  onError?: (msg: string) => void;
}

export function SupabasePhotoUpload({
  label = "Upload Photo (Supabase Storage)",
  value,
  folder = "portfolio",
  saveToGallery = true,
  onUploaded,
  onError,
}: SupabasePhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [statusText, setStatusText] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      onError?.("Image exceeds 50MB limit.");
      return;
    }

    setUploading(true);
    setStatusText("Optimizing & uploading to Supabase...");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      formData.append("saveToGallery", String(saveToGallery));

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        const err = data.error || "Supabase upload failed.";
        setStatusText("");
        onError?.(err);
        return;
      }

      setStatusText(`Uploaded (${data.width}×${data.height}px)`);
      onUploaded(data.url, {
        width: data.width,
        height: data.height,
        aspect: data.aspect,
      });
    } catch {
      setStatusText("");
      onError?.("Network error during Supabase photo upload.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#452702]">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {value && (
          <div className="relative w-24 h-16 rounded-[3px] overflow-hidden border border-black/15 bg-[#EFE6DC] flex-shrink-0">
            <Image
              src={value}
              alt="Uploaded preview"
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
        )}

        <div className="flex-1 w-full space-y-2">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#452702] hover:bg-[#5D3503] text-white text-[11px] font-semibold uppercase tracking-wider rounded-[2px] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? "Uploading..." : "Upload to Supabase"}</span>
            </button>

            {statusText && !uploading && (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {statusText}
              </span>
            )}
          </div>

          {value && (
            <p className="text-[11px] text-[#221E1B]/65 truncate max-w-md font-mono">
              {value}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
