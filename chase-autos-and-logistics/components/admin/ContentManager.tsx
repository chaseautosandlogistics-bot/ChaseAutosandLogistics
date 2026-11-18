"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Sparkles, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Form";
import { cn, formatDateTime } from "@/lib/utils";
import type { ContentDTO } from "@/components/admin/types";

interface Draft {
  key: string;
  section: string;
  text: string;
}

const PRESETS: { key: string; section: string; value: unknown }[] = [
  {
    key: "home.hero",
    section: "home",
    value: { heading: "", subheading: "", ctaLabel: "", ctaHref: "" },
  },
  { key: "about.story", section: "about", value: { heading: "", body: "" } },
  { key: "whyUs.items", section: "home", value: [] },
  { key: "support.faqs", section: "support", value: [] },
  {
    key: "contact.info",
    section: "contact",
    value: { phone: "", email: "", address: "" },
  },
];

const stringify = (value: unknown) => JSON.stringify(value ?? {}, null, 2);

export function ContentManager({ items }: { items: ContentDTO[] }) {
  const router = useRouter();
  const { success, error: toastError, info } = useToast();

  const [drafts, setDrafts] = useState<Draft[]>(() =>
    items.map((item) => ({
      key: item.key,
      section: item.section,
      text: stringify(item.value),
    }))
  );
  const [originals, setOriginals] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map((item) => [item.key, stringify(item.value)]))
  );
  const [updatedAt, setUpdatedAt] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map((item) => [item.key, item.updatedAt]))
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({ key: "", section: "", text: "{}" });

  function updateText(key: string, text: string) {
    setDrafts((prev) =>
      prev.map((d) => (d.key === key ? { ...d, text } : d))
    );
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function updateSection(key: string, section: string) {
    setDrafts((prev) =>
      prev.map((d) => (d.key === key ? { ...d, section } : d))
    );
  }

  function removeDraft(key: string) {
    setDrafts((prev) => prev.filter((d) => d.key !== key));
  }

  function addBlock(key: string, section: string, text: string) {
    const cleanKey = key.trim();
    if (!cleanKey) {
      toastError("A content key is required.");
      return false;
    }
    if (drafts.some((d) => d.key === cleanKey)) {
      toastError("A block with this key already exists.");
      return false;
    }
    setDrafts((prev) => [
      ...prev,
      { key: cleanKey, section: section.trim() || "general", text },
    ]);
    return true;
  }

  function applyPreset(preset: (typeof PRESETS)[number]) {
    const added = addBlock(preset.key, preset.section, stringify(preset.value));
    if (added) success(`Added preset "${preset.key}".`);
  }

  async function save() {
    setErrors({});
    const parsedValues: Record<string, unknown> = {};
    const nextErrors: Record<string, string> = {};

    for (const d of drafts) {
      try {
        parsedValues[d.key] = JSON.parse(d.text);
      } catch {
        nextErrors[d.key] = "Invalid JSON.";
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toastError("Some blocks contain invalid JSON. Fix them and try again.");
      return;
    }

    const updates = drafts
      .filter((d) => d.text !== originals[d.key] || !(d.key in originals))
      .map((d) => ({
        key: d.key,
        section: d.section,
        value: parsedValues[d.key],
      }));

    if (updates.length === 0) {
      info("No changes to save.");
      return;
    }

    setSaving(true);
    try {
      await apiFetch("/api/admin/content", {
        method: "PUT",
        body: JSON.stringify({ updates }),
      });
      success(`Saved ${updates.length} content block(s).`);
      const stamp = new Date().toISOString();
      setOriginals((prev) => ({
        ...prev,
        ...Object.fromEntries(drafts.map((d) => [d.key, d.text])),
      }));
      setUpdatedAt((prev) => ({
        ...prev,
        ...Object.fromEntries(updates.map((u) => [u.key, stamp])),
      }));
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Could not save content.");
    } finally {
      setSaving(false);
    }
  }

  const sections = Array.from(new Set(drafts.map((d) => d.section)));

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <h2 className="mb-1 font-display text-base font-bold text-navy-900">
          Add a content block
        </h2>
        <p className="mb-4 text-xs text-navy-400">
          Values are stored as JSON. Use presets below or define a custom block.
        </p>

        <div className="mb-4 flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => applyPreset(preset)}
              className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 px-3 py-1.5 text-xs font-medium text-navy-600 transition hover:border-navy-900 hover:text-navy-900"
            >
              <Sparkles className="h-3.5 w-3.5" /> {preset.key}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Key" htmlFor="new-key">
            <Input
              id="new-key"
              value={draft.key}
              onChange={(e) => setDraft((p) => ({ ...p, key: e.target.value }))}
              placeholder="e.g. home.hero"
            />
          </Field>
          <Field label="Section" htmlFor="new-section">
            <Input
              id="new-section"
              value={draft.section}
              onChange={(e) =>
                setDraft((p) => ({ ...p, section: e.target.value }))
              }
              placeholder="e.g. home"
            />
          </Field>
        </div>
        <div className="mt-4">
          <Button
            type="button"
            variant="navy"
            size="sm"
            onClick={() => {
              if (addBlock(draft.key, draft.section, draft.text)) {
                setDraft({ key: "", section: "", text: "{}" });
              }
            }}
          >
            <Plus className="h-4 w-4" /> Add block
          </Button>
        </div>
      </div>

      {drafts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 bg-navy-50/50 px-6 py-12 text-center text-sm text-navy-400">
          No content blocks yet. Add one above to get started.
        </div>
      ) : (
        sections.map((section) => (
          <section key={section} className="space-y-3">
            <h2 className="font-display text-sm font-bold uppercase tracking-wide text-navy-500">
              {section}
            </h2>
            {drafts
              .filter((d) => d.section === section)
              .map((block) => {
                const isNew = !(block.key in originals);
                const dirty = block.text !== originals[block.key];
                return (
                  <div key={block.key} className="card p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-sm font-semibold text-navy-900">
                          {block.key}
                          {isNew && (
                            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                              New
                            </span>
                          )}
                          {!isNew && dirty && (
                            <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                              Unsaved
                            </span>
                          )}
                        </p>
                        {updatedAt[block.key] && (
                          <p className="text-xs text-navy-400">
                            Updated {formatDateTime(updatedAt[block.key])}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          value={block.section}
                          onChange={(e) =>
                            updateSection(block.key, e.target.value)
                          }
                          className="h-9 w-32 py-1 text-xs"
                          aria-label="Section"
                        />
                        {isNew && (
                          <button
                            type="button"
                            onClick={() => removeDraft(block.key)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-200 text-navy-600 transition hover:border-brand-red hover:text-brand-red"
                            aria-label="Remove"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    <textarea
                      value={block.text}
                      onChange={(e) => updateText(block.key, e.target.value)}
                      spellCheck={false}
                      className={cn(
                        "input min-h-[140px] resize-y font-mono text-xs",
                        errors[block.key] && "border-brand-red"
                      )}
                    />
                    {errors[block.key] && (
                      <p className="mt-1 text-xs font-medium text-brand-red">
                        {errors[block.key]}
                      </p>
                    )}
                  </div>
                );
              })}
          </section>
        ))
      )}

      <div className="sticky bottom-4 flex justify-end">
        <Button variant="primary" onClick={save} loading={saving}>
          <Save className="h-4 w-4" /> Save changes
        </Button>
      </div>
    </div>
  );
}
