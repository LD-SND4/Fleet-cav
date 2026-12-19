"use client";

import { FormEvent, useState, useTransition } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import Image from "next/image";
import fleetPhoto from "@/app/assets/fleet_background.jpg";
import { useRouter } from "next/navigation";

import { AuthLoadingState } from "@/components/auth/auth-loading-state";
import { PermissionSelector } from "@/components/auth/permission-selector";
import { useLanguage } from "@/components/language-provider";
import type { PermissionRole } from "@/lib/auth/permissions";
import {
  isTestSessionEnabled,
  testSessionCookie,
  testSessionValue,
} from "@/lib/auth/test-session";
import languages from "@/locales/languages.json";

type AuthMode = "login" | "register";
type LoadingStage = keyof typeof languages.en.appLogin.loadingStages;

type AccountResponse = {
  error?: string;
  needsEmailConfirmation?: boolean;
  redirectTo?: string | null;
};

const defaultSelectedPermissions: PermissionRole[] = ["viewer"];

export function LoginScreen() {
  const router = useRouter();
  const { languageKey, setLanguageKey } = useLanguage();
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<PermissionRole[]>(defaultSelectedPermissions);
  const [loadingStage, setLoadingStage] = useState<LoadingStage | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isRouting, startRouteTransition] = useTransition();

  const es = languageKey === "es";
  const content = languages[languageKey].appLogin;
  const modeContent = authMode === "login" ? content.login : content.register;
  const busy = submitting || isRouting;
  const loadingLabel = loadingStage
    ? loadingStage === "opening"
      ? content.loading
      : content.loadingStages[loadingStage]
    : "";
  const testLoginAvailable = isTestSessionEnabled();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    setError("");
    setMessage("");

    if (authMode === "register" && !selectedPermissions.length) {
      setError(content.errors.permissionRequired);
      return;
    }

    if (!email.trim()) {
      setError(content.errors.emailRequired);
      return;
    }

    if (!event.currentTarget.checkValidity()) {
      setError(languageKey === "es" ? "Ingresa un correo válido." : "Enter a valid email address.");
      return;
    }

    if (!password) {
      setError(es ? "Ingresa tu contraseña." : content.errors.passwordRequired);
      return;
    }

    setSubmitting(true);
    setLoadingStage("validating");
    await holdLoadingFrame();
    setLoadingStage("authenticating");

    let response: Response;
    let result: AccountResponse;

    try {
      response = await fetch("/auth/account", {
        body: JSON.stringify({
          email: email.trim(),
          mode: authMode,
          password,
          requestedPermissions: authMode === "register" ? selectedPermissions : undefined,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
        signal: AbortSignal.timeout(15000),
      });
      result = (await response.json()) as AccountResponse;
    } catch (cause) {
      const timeout = languageKey === "es" ? "Tiempo de espera agotado. Inténtalo de nuevo." : "Request timed out. Please try again.";
      setError(cause instanceof DOMException && cause.name === "TimeoutError" ? timeout : content.errors.authFailed);
      setLoadingStage(null);
      setSubmitting(false);
      return;
    }

    if (!response.ok) {
      setError(result.error ?? content.errors.authFailed);
      setLoadingStage(null);
      setSubmitting(false);
      return;
    }

    if (result.needsEmailConfirmation) {
      setMessage(content.confirmEmail);
      setLoadingStage(null);
      setSubmitting(false);
      return;
    }

    if (!result.redirectTo) {
      setError(content.errors.profileRequired);
      setLoadingStage(null);
      setSubmitting(false);
      return;
    }

    setLoadingStage("opening");
    startRouteTransition(() => {
      router.push(result.redirectTo as string);
    });
  }

  function handleModeChange() {
    setAuthMode(authMode === "login" ? "register" : "login");
    setError("");
    setMessage("");
    setLoadingStage(null);
    setPassword("");
    setVisible(false);
  }

  function handleTogglePermission(permission: PermissionRole) {
    setError("");
    setMessage("");
    setSelectedPermissions((currentPermissions) => {
      if (currentPermissions.includes(permission)) {
        return currentPermissions.filter((currentPermission) => currentPermission !== permission);
      }

      return [...currentPermissions, permission];
    });
  }

  return (
    <main className="grid min-h-dvh bg-white text-[#142238] lg:grid-cols-2">
      <section className="mx-auto flex w-full max-w-xl flex-col px-6 py-5 sm:px-10 sm:py-9">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <svg aria-hidden="true" viewBox="0 0 36 36" className="size-9">
              <path fill="#ff7483" d="M8 3h28l-5 8H14L5 28H0L8 3Z" />
              <path fill="#ff7483" d="M16 15h13l-5 8h-8l-5 10H6Z" />
            </svg>
            Fleet-cav
          </div>
          <div className="flex rounded-lg bg-slate-100 p-1">
            {(["es", "en"] as const).map((key) => (
              <button
                aria-pressed={languageKey === key}
                aria-label={key === "es" ? "Español" : "English"}
                className="rounded-md px-3 py-2 text-xs font-semibold uppercase text-slate-600 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm"
                disabled={busy}
                key={key}
                onClick={() => setLanguageKey(key)}
                type="button"
              >
                {key}
              </button>
            ))}
          </div>
        </header>
        <form className="my-auto space-y-4 py-6" noValidate onSubmit={handleSubmit}>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {es && authMode === "login" ? "Iniciar sesión" : modeContent.title}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {authMode === "login"
                ? es ? "Accede a tu espacio de trabajo." : "Access your fleet workspace."
                : es ? "Usa tu correo de trabajo." : "Use your work email."}
            </p>
          </div>
          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">{content.fields.email}</span>
              <input
                autoComplete="email"
                className="mt-2 w-full rounded-lg border border-[#dfe3ea] bg-white px-4 py-3 text-[#20232a] transition placeholder:text-slate-500 focus:outline-2 focus:outline-[#ba3050] disabled:cursor-not-allowed disabled:bg-[#eef1f5]"
                disabled={busy}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                  setMessage("");
                }}
                placeholder={content.placeholders.email}
                type="email"
                value={email}
              />
            </label>

            <div className="relative">
              <label htmlFor="password" className="text-sm font-semibold text-slate-700">{es ? "Contraseña" : content.fields.password}</label>
              <input
                id="password"
                autoComplete={authMode === "login" ? "current-password" : "new-password"}
                className="mt-2 w-full rounded-lg border border-[#dfe3ea] bg-white pr-14 pl-4 py-3 text-[#20232a] transition placeholder:text-slate-500 focus:outline-2 focus:outline-[#ba3050] disabled:cursor-not-allowed disabled:bg-[#eef1f5]"
                disabled={busy}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                  setMessage("");
                }}
                placeholder={es ? "Ingresa tu contraseña" : content.placeholders.password}
                type={visible ? "text" : "password"}
                value={password}
              />
              <button className="absolute right-1 bottom-1 grid size-11 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" type="button"
                aria-label={visible ? (es ? "Ocultar contraseña" : "Hide password") : (es ? "Mostrar contraseña" : "Show password")}
                onClick={() => setVisible(!visible)}>
                <FontAwesomeIcon icon={visible ? faEyeSlash : faEye} />
              </button>
            </div>
          </div>

          {authMode === "register" ? (
            <PermissionSelector
              content={content.permissions}
              disabled={busy}
              onToggle={handleTogglePermission}
              selectedPermissions={selectedPermissions}
            />
          ) : null}

          {loadingLabel ? <AuthLoadingState label={loadingLabel} /> : null}

          {error ? (
            <p role="alert" className="rounded-lg border border-[#f0b4c0] bg-[#fffafb] px-4 py-3 text-sm font-semibold text-[#a12743]">
              {error}
            </p>
          ) : null}

          {message ? (
            <p role="status" className="rounded-lg border border-[#bce5c8] bg-[#f6fff8] px-4 py-3 text-sm font-semibold text-[#206b39]">
              {message}
            </p>
          ) : null}

          <button
            className="w-full rounded-lg bg-[#142238] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#263c5c] disabled:cursor-not-allowed disabled:bg-[#d7dce4] disabled:shadow-none"
            disabled={busy}
            type="submit"
          >
            {busy ? loadingLabel : modeContent.action}
          </button>
          {testLoginAvailable && authMode === "login" && (
            <button
              type="button"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              disabled={busy}
              onClick={() => {
                setError("");
                setMessage("");
                setLoadingStage("opening");
                document.cookie = `${testSessionCookie}=${testSessionValue}; Max-Age=3600; Path=/; SameSite=Lax`;
                startRouteTransition(() => router.push("/dispatcher"));
              }}
            >
              {languageKey === "es" ? "Abrir demo de despacho" : "Open dispatcher demo"}
            </button>
          )}
          <p className="text-center text-sm text-slate-600">
            {authMode === "login"
              ? es ? "¿No tienes cuenta?" : "New to Fleet-cav?"
              : es ? "¿Ya tienes cuenta?" : "Already have an account?"}{" "}
            <button type="button" className="font-semibold text-[#aa2846] hover:underline" disabled={busy} onClick={handleModeChange}>
              {authMode === "login" ? content.register.title : es ? "Iniciar sesión" : content.login.title}
            </button>
          </p>
        </form>
      </section>
      <aside className="relative hidden bg-[#142238] lg:block">
        <div className="sticky top-0 flex h-dvh items-end">
          <Image fill src={fleetPhoto} sizes="50vw" alt="" className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-[#142238] via-transparent to-transparent" />
          <div className="relative p-12 text-white xl:p-16">
            <div className="mb-6 h-1 w-12 rounded-full bg-[#ff7483]" />
            <p className="max-w-lg text-4xl leading-tight font-bold tracking-tight xl:text-5xl">
              {es ? "Tu flota, en un solo lugar." : "Your fleet in one place."}
            </p>
            <p className="mt-4 text-lg text-slate-100">
              {es ? "Coordina rutas, vehículos y entregas." : "Coordinate routes, vehicles and deliveries."}
            </p>
          </div>
        </div>
      </aside>
    </main>
  );
}

function holdLoadingFrame() {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 120);
  });
}
