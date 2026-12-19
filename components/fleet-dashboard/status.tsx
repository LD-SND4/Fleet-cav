"use client";

import { useLanguage } from "@/components/language-provider";
import languages from "@/locales/languages.json";
import type { ShipmentCard } from "./types";

export const states = {
  "On Route": { key: "onRoute", color: "bg-emerald-50 text-emerald-800" },
  Waiting: { key: "waiting", color: "bg-amber-50 text-amber-900" },
  Inactive: { key: "inactive", color: "bg-slate-100 text-slate-600" },
} as const;

export function Status({ status }: Pick<ShipmentCard, "status">) {
  const { languageKey } = useLanguage();
  const state = states[status];
  return (
    <span className={"inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold " + state.color}>
      <span className="size-1.5 rounded-full bg-current" />
      {languages[languageKey].roleDashboard.status[state.key]}
    </span>
  );
}
