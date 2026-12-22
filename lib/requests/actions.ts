"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedProfile } from "@/lib/auth/require-authenticated-profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function decideMaintenance(
  id: string,
  decision: "approved" | "denied",
  note: string,
): Promise<{ ok: boolean }> {
  const profile = await requireAuthenticatedProfile("dispatcher");
  if (
    profile.isDemo ||
    typeof id !== "string" || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id) ||
    (decision !== "approved" && decision !== "denied") ||
    typeof note !== "string" || note.length > 500
  ) return { ok: false };

  const client = createSupabaseServerClient();
  if (!client) return { ok: false };

  const { data, error } = await client.from("maintenance_requests")
    .update({
      status: decision,
      decided_at: new Date().toISOString(),
      decided_by: profile.id,
      note: note.trim() || null,
    })
    .eq("id", id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (error || !data) return { ok: false };
  revalidatePath("/dispatcher/requests");
  return { ok: true };
}
