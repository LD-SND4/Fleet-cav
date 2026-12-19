"use client";

import { useRef, type ReactNode } from "react";
import { FontAwesomeIcon as Icon } from "@fortawesome/react-fontawesome";
import { faBox, faCamera, faPlus, faRoute, faTruck, faUser, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useLanguage } from "@/components/language-provider";

const categories = {
  fleets: { icon: faTruck, tone: "bg-blue-50 text-blue-700" },
  drivers: { icon: faUser, tone: "bg-violet-50 text-violet-700" },
  shipments: { icon: faBox, tone: "bg-amber-50 text-amber-700" },
  stops: { icon: faRoute, tone: "bg-emerald-50 text-emerald-700" },
  photos: { icon: faCamera, tone: "bg-rose-50 text-rose-700" },
};

export function RecordCard({ kind, title, count, editor, children }: {
  kind: keyof typeof categories;
  title: string;
  count: number;
  editor: ReactNode;
  children: ReactNode;
}) {
  const es = useLanguage().languageKey === "es";
  const dialog = useRef<HTMLDialogElement>(null);
  const { icon, tone } = categories[kind];
  const edit = es ? "Crear o actualizar" : "Create or update";
  return (
    <section className={"flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white " +
      (kind === "stops" ? "xl:col-span-2" : kind === "photos" ? "md:col-span-2 xl:col-span-1" : "")}>
      <header className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
        <span className={"grid size-9 place-items-center rounded-lg " + tone}><Icon icon={icon} /></span>
        <h3 className="font-semibold">{title}</h3>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{count}</span>
        {editor && <>
          <button className="ml-auto size-10 rounded-lg border border-slate-200 text-rose-700 hover:bg-rose-50" type="button"
            aria-label={edit + " · " + title} title={edit} onClick={() => dialog.current?.showModal()}>
            <Icon icon={faPlus} />
          </button>
          <dialog className="m-auto max-h-[90dvh] w-[min(64rem,94vw)] rounded-xl p-5 text-[#142238] backdrop:bg-slate-950/50" ref={dialog} aria-label={edit + " · " + title}>
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-semibold">{title} · {edit}</h4>
              <button className="size-10 rounded-lg hover:bg-slate-100" type="button" aria-label={es ? "Cerrar" : "Close"} onClick={() => dialog.current?.close()}><Icon icon={faXmark} /></button>
            </div>
            {editor}
          </dialog>
        </>}
      </header>
      {count ? (
        <ul aria-label={title} tabIndex={0} className="max-h-[23rem] divide-y divide-slate-100 overflow-y-auto px-4 text-sm [overflow-wrap:anywhere] focus-visible:-outline-offset-2">
          {children}
        </ul>
      ) : (
        <div className="m-4 grid min-h-36 grow place-content-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-sm text-slate-500">
          <Icon className="mx-auto text-2xl text-slate-400" icon={icon} />
          {kind === "photos" ? (es ? "Aún no hay fotos de carga" : "No cargo photos yet") : (es ? "Sin registros" : "No records yet")}
        </div>
      )}
    </section>
  );
}
