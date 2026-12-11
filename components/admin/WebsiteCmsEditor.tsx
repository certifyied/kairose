"use client";

import React, { useState } from "react";
import { Save, RotateCcw, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { SupabasePhotoUpload } from "@/components/admin/SupabasePhotoUpload";
import {
  CmsSectionDef,
  DEFAULT_WEBSITE_CMS,
  WebsiteCmsContent,
} from "@/content/cms-schema";

interface WebsiteCmsEditorProps {
  schema: CmsSectionDef[];
  sections: WebsiteCmsContent;
  saving: boolean;
  onSaveSection: (
    sectionKey: string,
    content: Record<string, string>
  ) => Promise<boolean>;
  onError: (msg: string) => void;
}

export function WebsiteCmsEditor({
  schema,
  sections,
  saving,
  onSaveSection,
  onError,
}: WebsiteCmsEditorProps) {
  const [selectedKey, setSelectedKey] = useState<string>(
    schema[0]?.key || "hero"
  );
  const [drafts, setDrafts] = useState<WebsiteCmsContent>(() => sections);
  const [dirtyKeys, setDirtyKeys] = useState<Record<string, boolean>>({});

  const activeSection =
    schema.find((s) => s.key === selectedKey) || schema[0];
  const activeContent =
    drafts[activeSection.key] ||
    DEFAULT_WEBSITE_CMS[activeSection.key] ||
    {};

  const handleFieldChange = (fieldKey: string, value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [activeSection.key]: {
        ...(prev[activeSection.key] || {}),
        [fieldKey]: value,
      },
    }));
    setDirtyKeys((prev) => ({ ...prev, [activeSection.key]: true }));
  };

  const handleResetDefault = () => {
    if (
      !window.confirm(
        `Reset "${activeSection.title}" fields back to studio defaults?`
      )
    )
      return;
    const defaults = DEFAULT_WEBSITE_CMS[activeSection.key] || {};
    setDrafts((prev) => ({
      ...prev,
      [activeSection.key]: { ...defaults },
    }));
    setDirtyKeys((prev) => ({ ...prev, [activeSection.key]: true }));
  };

  const hasValidationErrors = activeSection.fields.some((f) => {
    if (f.type === "image" || !f.maxChars) return false;
    const val = activeContent[f.key] || "";
    return val.length > f.maxChars;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasValidationErrors) {
      onError("Please shorten fields that exceed the maximum character limit.");
      return;
    }
    const ok = await onSaveSection(activeSection.key, activeContent);
    if (ok) {
      setDirtyKeys((prev) => ({ ...prev, [activeSection.key]: false }));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Sidebar: All Website Sections */}
      <aside className="lg:col-span-4 space-y-2">
        <div className="bg-[#FAF6F0] border border-black/10 rounded-[4px] p-4 space-y-3">
          <div className="border-b border-black/10 pb-3">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#7E4E15] font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Whole-Site Content &amp; Photos
            </p>
            <h2 className="font-cradley text-xl text-[#452702] mt-0.5">
              Website Sections
            </h2>
            <p className="text-[11px] text-[#221E1B]/70 mt-1">
              Character limits are enforced per slot so your luxury layout and typography never break.
            </p>
          </div>

          <div className="space-y-1.5">
            {schema.map((sec) => {
              const isSelected = sec.key === activeSection.key;
              const isDirty = Boolean(dirtyKeys[sec.key]);
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => setSelectedKey(sec.key)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-[3px] border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? "bg-[#452702] text-white border-[#452702] shadow-xs"
                      : "bg-white text-[#221E1B] border-black/10 hover:border-[#7E4E15]"
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider">
                      {sec.title}
                    </p>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        isSelected ? "text-white/75" : "text-[#221E1B]/60"
                      }`}
                    >
                      {sec.fields.length} editable fields
                    </p>
                  </div>
                  {isDirty && (
                    <span
                      className={`text-[9px] uppercase tracking-wider px-2 py-0.5 rounded font-bold ${
                        isSelected
                          ? "bg-[#7E4E15] text-white"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      Unsaved
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Right Panel: Selected Section Editor */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-8 bg-[#FAF6F0] border border-black/10 rounded-[4px] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/10 pb-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#7E4E15] font-bold">
              Section Key: {activeSection.key}
            </span>
            <h3 className="font-cradley text-2xl text-[#452702] uppercase">
              {activeSection.title}
            </h3>
            <p className="text-xs text-[#221E1B]/75 mt-1">
              {activeSection.description}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={handleResetDefault}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white border border-black/15 hover:border-[#452702] text-[#452702] text-[11px] font-semibold uppercase tracking-wider rounded-[2px] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              disabled={saving || hasValidationErrors}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#452702] hover:bg-[#5D3503] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px] disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Publishing..." : "Save & Publish"}</span>
            </button>
          </div>
        </div>

        <div className="space-y-5">
          {activeSection.fields.map((field) => {
            const val = activeContent[field.key] ?? "";
            const charCount = val.length;
            const max = field.maxChars;
            const min = field.minChars;
            const isOver = Boolean(max && charCount > max);
            const isNear = Boolean(max && charCount >= max * 0.9 && !isOver);

            if (field.type === "image") {
              return (
                <div
                  key={field.key}
                  className="bg-white border border-black/10 rounded-[3px] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-wider text-[#7E4E15] font-bold">
                      {field.recommended || "Supabase Storage Photo"}
                    </span>
                  </div>
                  <SupabasePhotoUpload
                    label={field.label}
                    folder={activeSection.key}
                    value={val}
                    onUploaded={(url) => handleFieldChange(field.key, url)}
                    onError={onError}
                  />
                </div>
              );
            }

            return (
              <div key={field.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#452702]">
                    {field.label}
                  </label>
                  {max && (
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-mono font-semibold ${
                        isOver
                          ? "text-red-700"
                          : isNear
                          ? "text-amber-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {isOver ? (
                        <AlertCircle className="w-3 h-3" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3" />
                      )}
                      {charCount} / {max} chars
                      {min ? ` (min ${min})` : ""}
                    </span>
                  )}
                </div>

                {field.type === "textarea" ? (
                  <textarea
                    rows={3}
                    value={val}
                    maxLength={max}
                    placeholder={field.placeholder}
                    onChange={(e) =>
                      handleFieldChange(field.key, e.target.value)
                    }
                    className={`w-full bg-white border px-3.5 py-2.5 text-sm rounded-[2px] focus:outline-none ${
                      isOver
                        ? "border-red-500 focus:border-red-600"
                        : "border-black/15 focus:border-[#452702]"
                    }`}
                  />
                ) : (
                  <input
                    type="text"
                    value={val}
                    maxLength={max}
                    placeholder={field.placeholder}
                    onChange={(e) =>
                      handleFieldChange(field.key, e.target.value)
                    }
                    className={`w-full bg-white border px-3.5 py-2.5 text-sm rounded-[2px] focus:outline-none ${
                      isOver
                        ? "border-red-500 focus:border-red-600"
                        : "border-black/15 focus:border-[#452702]"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </form>
    </div>
  );
}
