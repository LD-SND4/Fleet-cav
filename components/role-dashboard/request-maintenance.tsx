import { useState, type Dispatch, type SetStateAction } from "react";
import { useLanguage } from "@/components/language-provider";
import { decideMaintenance } from "@/lib/requests/actions";
import type { RequestData } from "@/lib/requests/types";

type Maintenance = RequestData["maintenance"];
type Decision = "approved" | "denied";

export function RequestMaintenance({ data, maintenance, setMaintenance }: {
  data: RequestData;
  maintenance: Maintenance;
  setMaintenance: Dispatch<SetStateAction<Maintenance>>;
}) {
  const es = useLanguage().languageKey === "es";
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const locale = es ? "es-VE" : "en-US";
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "USD", currencyDisplay: "code" });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "America/Caracas" });
  const vehicles = new Map(data.vehicles.map((item) => [item.id, item.label]));
  const pending = maintenance.filter((item) => item.status === "pending");
  const history = maintenance.filter((item) => item.status !== "pending")
    .sort((a, b) => (b.decidedAt ?? "").localeCompare(a.decidedAt ?? ""));

  async function decide(id: string, decision: Decision) {
    if (saving) return;
    if (!data.isDemo) {
      const action = decision === "approved" ? (es ? "Aprobar" : "Approve") : (es ? "Denegar" : "Deny");
      const vehicle = pending.find(item => item.id === id)?.vehicleId;
      if (!window.confirm(action + " · " + vehicle + (es ? " · Esta decisión es definitiva." : " · This decision is final."))) return;
    }
    const note = notes[id]?.trim() ?? "";
    setSaving(id);
    setError("");
    setSuccess("");
    try {
      if (!data.isDemo && !(await decideMaintenance(id, decision, note)).ok) {
        setError(id);
        return;
      }
      const decidedAt = new Date().toISOString();
      setMaintenance((items) => items.map((item) => item.id === id ? { ...item, status: decision, note, decidedAt } : item));
      setSuccess(data.isDemo
        ? es ? "Decisión simulada." : "Decision simulated."
        : es ? "Decisión guardada." : "Decision saved.");
    } catch {
      setError(id);
    } finally {
      setSaving("");
    }
  }

  function renderItem(item: Maintenance[number]) {
    const vehicle = [item.vehicleId, vehicles.get(item.vehicleId)].filter(Boolean).join(" · ");
    const approved = item.status === "approved";
    return (
      <li key={item.id} className="space-y-3 rounded-xl border border-slate-200 p-4 wrap-anywhere">
        <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
          <h4>{vehicle}</h4>
          <span>{money.format(item.costUsd)}</span>
        </div>
        <p className="text-sm text-slate-600">{date.format(new Date(item.requestedAt))} · {item.description}</p>
        {item.status === "pending" ? (
          <fieldset disabled={!!saving || data.unavailable} className="min-w-0 space-y-3 text-sm">
            <legend className="sr-only">{vehicle} · {item.description}</legend>
            <label className="block">
              {es ? "Nota opcional" : "Optional note"}
              <textarea
                className="mt-1 block w-full rounded-lg border border-slate-300 p-2"
                maxLength={500}
                rows={2}
                value={notes[item.id] ?? ""}
                onChange={(event) => setNotes({ ...notes, [item.id]: event.target.value })}
              />
            </label>
            <div className="flex flex-wrap items-center gap-2 font-semibold">
              <button type="button" className="rounded-lg bg-[#142238] px-4 py-3 text-white disabled:opacity-50" onClick={() => decide(item.id, "approved")}>
                {es ? "Aprobar" : "Approve"}
              </button>
              <button type="button" className="rounded-lg border border-rose-200 px-4 py-3 text-rose-800 disabled:opacity-50" onClick={() => decide(item.id, "denied")}>
                {es ? "Denegar" : "Deny"}
              </button>
              {saving === item.id && <span role="status">{es ? "Guardando…" : "Saving…"}</span>}
            </div>
            {error === item.id && <p role="alert" className="text-rose-800">{es ? "No se pudo guardar. Actualiza la página e inténtalo de nuevo." : "Could not save. Refresh and try again."}</p>}
          </fieldset>
        ) : (
          <div className="text-sm">
            <strong className={approved ? "text-emerald-800" : "text-rose-800"}>
              {approved ? es ? "Aprobada" : "Approved" : es ? "Denegada" : "Denied"}
            </strong>
            {item.decidedAt && " · " + date.format(new Date(item.decidedAt))}
            {item.note && <p className="mt-1 whitespace-pre-wrap">{item.note}</p>}
          </div>
        )}
      </li>
    );
  }

  return (
    <>
      {data.isDemo && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
        {es ? "Demo · Las decisiones son simuladas y se pierden al recargar." : "Demo · Decisions are simulated and reset on reload."}
      </p>}
      <p role="status" className="text-sm text-emerald-800">{success}</p>
      <h3 className="font-semibold">{es ? "Pendientes" : "Pending"} · {pending.length}</h3>
      {pending.length ? <ul className="space-y-3">{pending.map(renderItem)}</ul> : <p>{es ? "No hay solicitudes pendientes." : "No pending requests."}</p>}
      <h3 className="font-semibold">{es ? "Historial de decisiones" : "Decision history"} · {history.length}</h3>
      {!!history.length && <ul className="space-y-3">{history.map(renderItem)}</ul>}
    </>
  );
}
