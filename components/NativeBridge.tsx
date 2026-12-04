"use client";

/**
 * What the Nucta Filings iPhone, iPad and Mac app adds to these pages, and
 * nothing at all in a browser. The app (ios-app/) is a native shell that
 * shows www.nuctafilings.co.uk; when a page runs inside it, this:
 *
 *  - locks the app with Face ID or Touch ID when it opens, and when it comes
 *    back after five minutes away (on by default, switchable on the Account
 *    page);
 *  - saves documents (PDF, XML, iXBRL, calendar) through the iOS share sheet,
 *    so they can be opened, printed, saved to Files or sent, since an app
 *    can't download files the way Safari does;
 *  - opens a document's web view ("View") in a panel over the page, instead
 *    of a new window the app doesn't have;
 *  - matches the status bar to the light or dark theme.
 */
import { useEffect, useState } from "react";

type Cap = { isNativePlatform?: () => boolean; getPlatform?: () => string };
const LOCK_KEY = "nf-app-lock";
const AWAY_MS = 5 * 60 * 1000;

export const inApp = () => typeof window !== "undefined" && Boolean((window as unknown as { Capacitor?: Cap }).Capacitor?.isNativePlatform?.());

/** Whether the Face ID lock is on (it is unless turned off). */
export function appLockOn(): boolean {
  try { return localStorage.getItem(LOCK_KEY) !== "off"; } catch { return true; }
}
export function setAppLock(on: boolean) {
  try { localStorage.setItem(LOCK_KEY, on ? "on" : "off"); } catch { /* the default stays */ }
}

// The native plugins, by the names the app registers them under.
async function plugins() {
  const { registerPlugin } = await import("@capacitor/core");
  const cache = (window as unknown as { __nfPlugins?: Record<string, unknown> });
  if (!cache.__nfPlugins) {
    cache.__nfPlugins = {
      App: registerPlugin("App"),
      Share: registerPlugin("Share"),
      Filesystem: registerPlugin("Filesystem"),
      StatusBar: registerPlugin("StatusBar"),
      NativeBiometric: registerPlugin("NativeBiometric"),
    };
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return cache.__nfPlugins as Record<string, any>;
}

const FILE = /\.(pdf|xml|xhtml|ics|csv|zip|json)(\?|$)/i;

function toBase64(buf: ArrayBuffer): string {
  let s = "";
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export default function NativeBridge() {
  const [native, setNative] = useState(false);
  const [locked, setLocked] = useState(false);
  const [viewer, setViewer] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => { if (inApp()) { setNative(true); document.documentElement.dataset.app = "ios"; } }, []);

  // Face ID: at launch, and on coming back after five minutes away.
  useEffect(() => {
    if (!native) return;
    let away = 0;
    let remove: (() => void) | undefined;
    const signedIn = () => document.cookie.includes("nf_in=");
    (async () => {
      const P = await plugins();
      const available = await P.NativeBiometric.isAvailable().then((r: { isAvailable: boolean }) => r.isAvailable).catch(() => false);
      if (!available) return;
      if (appLockOn() && signedIn()) setLocked(true);
      const h = await P.App.addListener("appStateChange", ({ isActive }: { isActive: boolean }) => {
        if (!isActive) away = Date.now();
        else if (away && Date.now() - away > AWAY_MS && appLockOn() && signedIn()) setLocked(true);
      });
      remove = () => h.remove();
    })();
    return () => remove?.();
  }, [native]);

  // Documents and their views.
  useEffect(() => {
    if (!native) return;
    const onClick = async (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return; // other sites open in Safari, as the app arranges
      const isFile = FILE.test(url.pathname) || a.hasAttribute("download");
      if (isFile) {
        e.preventDefault();
        const name = decodeURIComponent(url.pathname.split("/").pop() || "document");
        setBusy(name);
        try {
          const res = await fetch(url.href, { credentials: "include" });
          if (!res.ok) throw new Error(String(res.status));
          const P = await plugins();
          const { uri } = await P.Filesystem.writeFile({ path: name, data: toBase64(await res.arrayBuffer()), directory: "CACHE" });
          await P.Share.share({ title: name, files: [uri] });
        } catch { /* the share sheet was closed, or the file couldn't be fetched */ }
        finally { setBusy(null); }
        return;
      }
      if (a.target === "_blank") { e.preventDefault(); setViewer(url.href); }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [native]);

  // The status bar follows the theme.
  useEffect(() => {
    if (!native) return;
    const apply = async () => {
      // "DARK" is the status bar for dark backgrounds (light text).
      const el = document.querySelector(".app") ?? document.querySelector(".site") ?? document.body;
      const m = getComputedStyle(el).backgroundColor.match(/\d+(\.\d+)?/g)?.map(Number) ?? [255, 255, 255];
      const dark = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255 < 0.5;
      const P = await plugins();
      P.StatusBar.setStyle({ style: dark ? "DARK" : "LIGHT" }).catch(() => undefined);
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, [native]);

  const unlock = async () => {
    const P = await plugins();
    try {
      await P.NativeBiometric.verifyIdentity({ reason: "Unlock Nucta Filings", title: "Unlock Nucta Filings", useFallback: true });
      setLocked(false);
    } catch { /* stays locked until they try again */ }
  };
  useEffect(() => { if (locked) unlock(); }, [locked]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!native) return null;
  return (
    <>
      {locked && (
        <div className="app-lock" role="dialog" aria-modal="true" aria-label="Nucta Filings is locked">
          <div>
            <p className="app-lock-t">Nucta Filings is locked</p>
            <button type="button" className="btn" onClick={unlock}>Unlock</button>
          </div>
        </div>
      )}
      {viewer && (
        <div className="app-viewer" role="dialog" aria-modal="true" aria-label="Document">
          <div className="app-viewer-bar">
            <button type="button" className="btn ghost sm" onClick={() => setViewer(null)}>Done</button>
          </div>
          <iframe src={viewer} title="Document" />
        </div>
      )}
      {busy && <div className="app-busy" role="status">Preparing {busy}…</div>}
    </>
  );
}
