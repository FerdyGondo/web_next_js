/* WLSD-206 — whitelabel third-party tracking registry (site.domain → scripts/pixels) */

export type TrackConversionHeadScript =
  | { type: "inline"; id: string; content: string }
  | {
      type: "external"
      id: string
      src: string
      strategy?: "afterInteractive" | "lazyOnload"
      dataset?: Record<string, string>
    }

export type TrackConversionRule = {
  queryParam: string
  queryValue: string
  conversionScript: string
  dedupeStorageKeyPrefix: string
}

export type TrackConversionEntry = {
  id: string
  siteDomains: readonly string[]
  headScripts: TrackConversionHeadScript[]
  conversion?: TrackConversionRule
}

// Tansyuku tracking
const BANANACAM_TANSYUKU_FPC_INLINE = `(function(){
var uqid = "11b6X3950f6P5dX8";
var gid  = "3";
var a=document.createElement("script");
a.dataset.uqid=uqid;a.dataset.gid=gid;
a.src="//ac.tansyuku.com/fpc/track.min.js";
document.head.appendChild(a);
})();`

const BANANACAM_TANSYUKU_CONVERSION_INLINE = `(function(){
var uqid   = "11b6X3950f6P5dX8";
var cid    = "3";
var uid    = "";
var uid2   = "";
var af     = "";
var pid    = "";
var amount = "";
var a=document.createElement("script");
a.src="//ac.tansyuku.com/ac/action_js.php";
a.id="afadaction-"+Date.now();
a.addEventListener("load",function(){(new fpcAction(a.id)).action(cid, af, [uid, uid2], pid, amount, uqid)});
document.head.appendChild(a)})();`

const BANANACAM_SITE_DOMAINS = [
  ".bananacam.live", // production site 1
  ".lovender.01.stg.vc", // staging
  ".dxlive.01.stg.vc", // local testing
] as const // Added as constant for now when we have more domains to add we'll move to env file

export const TRACK_CONVERSION_REGISTRY: readonly TrackConversionEntry[] = [
  {
    id: "bananacam-tansyuku",
    siteDomains: BANANACAM_SITE_DOMAINS,
    headScripts: [
      {
        type: "inline",
        id: "bananacam-tansyuku-fpc",
        content: BANANACAM_TANSYUKU_FPC_INLINE,
      },
    ],
    conversion: {
      queryParam: "ac_register",
      queryValue: "1",
      conversionScript: BANANACAM_TANSYUKU_CONVERSION_INLINE,
      dedupeStorageKeyPrefix: "trackConversion:bananacam-tansyuku:conversion",
    },
  },
]

function normalizeSiteDomain(domain: string | null | undefined): string | null {
  if (!domain) {
    return null
  }

  return domain.trim().toLowerCase()
}

export function getTrackConversionByDomain(
  domain: string | null | undefined,
): TrackConversionEntry | null {
  const normalizedDomain = normalizeSiteDomain(domain)
  if (!normalizedDomain) {
    return null
  }

  return (
    TRACK_CONVERSION_REGISTRY.find((entry) =>
      entry.siteDomains.some(
        (configuredDomain) =>
          configuredDomain.toLowerCase() === normalizedDomain,
      ),
    ) ?? null
  )
}

export function getTrackConversionByDomainFromClient(
  siteDomain: string | null | undefined,
): TrackConversionEntry | null {
  return getTrackConversionByDomain(siteDomain)
}

export function buildTrackConversionId(
  trackingEntry: TrackConversionEntry,
  conversion: TrackConversionRule,
  token?: string,
): string {
  const pathname =
    typeof window !== "undefined" ? window.location.pathname : "/login"

  return [
    trackingEntry.id,
    conversion.queryParam,
    conversion.queryValue,
    pathname,
    token || "no-token",
  ].join(":")
}

async function hashConversionId(conversionId: string): Promise<string> {
  if (globalThis.crypto?.subtle?.digest) {
    const data = new TextEncoder().encode(conversionId)
    const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map((byte) => byte.toString(16).padStart(2, "0")).join("")
  }

  // HTTP dev hosts (e.g. local.dxlive.01.stg.vc) are not secure contexts — no subtle crypto.
  let hash = 5381
  for (let i = 0; i < conversionId.length; i++) {
    hash = (hash * 33) ^ conversionId.charCodeAt(i)
  }
  return (hash >>> 0).toString(16).padStart(8, "0")
}

export async function getTrackConversionDedupeKey(
  rule: TrackConversionRule,
  conversionId: string,
): Promise<string> {
  const hash = await hashConversionId(conversionId)
  return `${rule.dedupeStorageKeyPrefix}:${hash}`
}

export async function hasTrackConversionFired(
  rule: TrackConversionRule,
  conversionId: string,
): Promise<boolean> {
  if (typeof window === "undefined") {
    return false
  }

  const key = await getTrackConversionDedupeKey(rule, conversionId)
  return localStorage.getItem(key) === "1"
}

export async function fireTrackConversionOnce(
  rule: TrackConversionRule,
  conversionId: string,
): Promise<boolean> {
  if (typeof window === "undefined") {
    return false
  }

  const key = await getTrackConversionDedupeKey(rule, conversionId)
  if (localStorage.getItem(key) === "1") {
    return false
  }

  localStorage.setItem(key, "1")

  const script = document.createElement("script")
  script.textContent = rule.conversionScript
  document.head.appendChild(script)
  return true
}

export function removeConversionQueryParam(paramName: string): void {
  if (typeof window === "undefined") {
    return
  }

  const url = new URL(window.location.href)
  if (!url.searchParams.has(paramName)) {
    return
  }

  url.searchParams.delete(paramName)
  window.history.replaceState(window.history.state, "", url.toString())
}

export function buildLoginRedirectSearchParams(
  searchParams: URLSearchParams,
  stripParam: string,
): string {
  const params = new URLSearchParams(searchParams.toString())
  params.delete(stripParam)
  const query = params.toString()
  return query ? `?${query}` : ""
}
