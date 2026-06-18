/**
 * Best-effort brand extraction from a customer website.
 *
 * Used by the Domain Studio (`app/studio`) to prefill a new domain's design
 * tokens. It fetches the page HTML (plus its first stylesheet) and looks for:
 *   - a primary color  (theme-color meta, then most frequent saturated hex)
 *   - an accent color  (second saturated hex, else a lightened primary)
 *   - a font family    (Google Fonts link, then the first CSS font-family)
 *
 * Everything is wrapped in try/catch with sensible fallbacks so a blocked or
 * slow site never breaks domain creation — the user can always tweak the
 * results afterward.
 */

export interface ExtractedBrand {
  readonly primary: string;
  readonly accent: string;
  readonly fontFamily?: string;
  /** True when we actually managed to read something from the site. */
  readonly fromSite: boolean;
}

const FALLBACK: ExtractedBrand = {
  primary: "#2563eb",
  accent: "#60a5fa",
  fontFamily: "Geist",
  fromSite: false,
};

const FETCH_TIMEOUT_MS = 8000;

function normalizeHex(raw: string): string | null {
  let hex = raw.trim().toLowerCase();
  if (!hex.startsWith("#")) hex = `#${hex}`;
  if (/^#[0-9a-f]{3}$/.test(hex)) {
    // Expand shorthand (#abc -> #aabbcc).
    hex = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }
  return /^#[0-9a-f]{6}$/.test(hex) ? hex : null;
}

function toRgb(hex: string): { r: number; g: number; b: number } {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  };
}

/** HSL saturation/lightness used to drop near-white/black/gray colors. */
function saturationLightness(hex: string): { s: number; l: number } {
  const { r, g, b } = toRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { s, l };
}

function isVividBrandColor(hex: string): boolean {
  const { s, l } = saturationLightness(hex);
  // Keep colors that read as a "brand" color: reasonably saturated and not
  // washed out to near-white or crushed to near-black.
  return s >= 0.35 && l >= 0.18 && l <= 0.82;
}

function lighten(hex: string, amount: number): string {
  const { r, g, b } = toRgb(hex);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  const toHex = (c: number) => c.toString(16).padStart(2, "0");
  return `#${toHex(mix(r))}${toHex(mix(g))}${toHex(mix(b))}`;
}

/** Rank candidate hex colors by frequency, keeping only vivid brand colors. */
function rankColors(sources: string[]): string[] {
  const counts = new Map<string, number>();
  for (const source of sources) {
    const matches = source.match(/#[0-9a-fA-F]{3,6}\b/g) ?? [];
    for (const raw of matches) {
      const hex = normalizeHex(raw);
      if (!hex || !isVividBrandColor(hex)) continue;
      counts.set(hex, (counts.get(hex) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([hex]) => hex);
}

function extractThemeColor(html: string): string | null {
  const meta = html.match(
    /<meta[^>]+name=["']theme-color["'][^>]+content=["']([^"']+)["']/i,
  );
  return meta ? normalizeHex(meta[1]) : null;
}

function extractFontFamily(html: string, css: string): string | undefined {
  // Google Fonts link, e.g. fonts.googleapis.com/css2?family=Inter:wght@400
  const gf = html.match(/fonts\.googleapis\.com\/css2?\?family=([^&"'>:]+)/i);
  if (gf) return decodeURIComponent(gf[1].replace(/\+/g, " ")).split(":")[0].trim();

  // First non-generic font-family declaration in the CSS.
  const decl = css.match(/font-family\s*:\s*([^;}{]+)/i);
  if (decl) {
    const first = decl[1].split(",")[0].replace(/['"]/g, "").trim();
    const generic = ["inherit", "initial", "sans-serif", "serif", "monospace", "system-ui"];
    if (first && !generic.includes(first.toLowerCase())) return first;
  }
  return undefined;
}

async function fetchText(url: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "user-agent": "Mozilla/5.0 (compatible; DomainStudio/1.0)" },
    });
    if (!res.ok) return "";
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!/^https?:\/\//i.test(trimmed)) return `https://${trimmed}`;
  return trimmed;
}

export async function extractBrandFromUrl(rawUrl: string): Promise<ExtractedBrand> {
  if (!rawUrl?.trim()) return FALLBACK;
  try {
    const url = normalizeUrl(rawUrl);
    const html = await fetchText(url);
    if (!html) return FALLBACK;

    // Pull in the first same-origin stylesheet to widen the color/font sample.
    let css = "";
    const cssHref = html.match(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["']/i);
    if (cssHref) {
      try {
        const cssUrl = new URL(cssHref[1], url).toString();
        css = await fetchText(cssUrl);
      } catch {
        css = "";
      }
    }

    const inlineStyles = (html.match(/style=["'][^"']*["']/gi) ?? []).join(" ");
    const ranked = rankColors([css, inlineStyles, html]);
    const themeColor = extractThemeColor(html);

    const primary = themeColor ?? ranked[0] ?? FALLBACK.primary;
    const accent =
      ranked.find((c) => c !== primary) ?? lighten(primary, 0.35);
    const fontFamily = extractFontFamily(html, css) ?? FALLBACK.fontFamily;

    return { primary, accent, fontFamily, fromSite: true };
  } catch {
    return FALLBACK;
  }
}
