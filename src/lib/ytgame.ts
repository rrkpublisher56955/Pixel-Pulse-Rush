/**
 * YouTube Playables SDK wrapper (window.ytgame).
 *
 * The SDK script is loaded via <script src="https://www.youtube.com/game_api/v1"></script>
 * in index.html BEFORE any game code executes. When served outside the YouTube
 * Playables environment (local dev, GitHub Pages), the SDK runs as a no-op and
 * every helper here degrades gracefully.
 *
 * Docs: https://developers.google.com/youtube/gaming/playables/reference/sdk
 */

export type YtSdkErrorType =
  | "API_UNAVAILABLE"
  | "INVALID_PARAMS"
  | "SIZE_LIMIT_EXCEEDED"
  | "RATE_LIMIT_EXCEEDED"
  | "UNKNOWN";

export interface YtSdkError extends Error {
  errorType: YtSdkErrorType | number;
}

export interface YtContent {
  id: string;
  contentType?: number | "PLAYABLE" | "VIDEO";
}

export interface YtGame {
  readonly IN_PLAYABLES_ENV: boolean;
  readonly SDK_VERSION: string;
  game: {
    firstFrameReady: () => void;
    gameReady: () => void;
    loadData: () => Promise<string>;
    saveData: (data: string) => Promise<void>;
  };
  system: {
    getLanguage: () => Promise<string>;
    isAudioEnabled: () => boolean;
    onAudioEnabledChange: (cb: (enabled: boolean) => void) => () => void;
    onPause: (cb: () => void) => () => void;
    onResume: (cb: () => void) => () => void;
  };
  engagement: {
    sendScore: (score: { value: number }) => Promise<void>;
    openYTContent: (content: YtContent) => Promise<void>;
    ContentType?: { PLAYABLE: number | "PLAYABLE"; VIDEO: number | "VIDEO" };
  };
  health: {
    logError: () => void;
    logWarning: () => void;
  };
  ads: {
    requestInterstitialAd: () => Promise<void>;
    requestRewardedAd: (rewardId: string) => Promise<boolean>;
  };
}

declare global {
  interface Window {
    ytgame?: YtGame;
  }
}

/** Maximum cloud save payload size allowed by YouTube Playables (3 MiB UTF-16). */
export const MAX_CLOUD_SAVE_BYTES = 3 * 1024 * 1024;

let firstFrameSent = false;
let gameReadySent = false;

function yt(): YtGame | undefined {
  if (typeof window === "undefined") return undefined;
  return window.ytgame;
}

function formatSdkError(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err === undefined || err === null) return "unavailable";
  return String(err);
}

/**
 * Ensures a string is well-formed UTF-16 (no unpaired surrogates) as required
 * by ytgame.game.saveData().
 */
export function ensureWellFormedUtf16(input: string): string {
  const s = input as string & {
    isWellFormed?: () => boolean;
    toWellFormed?: () => string;
  };
  if (typeof s.isWellFormed === "function" && s.isWellFormed()) return input;
  if (typeof s.toWellFormed === "function") return s.toWellFormed();
  return input.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "\uFFFD");
}

/** True when running inside the actual YouTube Playables environment. */
export function inPlayablesEnv(): boolean {
  const g = yt();
  return typeof g !== "undefined" && g.IN_PLAYABLES_ENV === true;
}

/** Returns the loaded YouTube Playables SDK version, or "local" if absent. */
export function getSdkVersion(): string {
  return yt()?.SDK_VERSION || "local";
}

export function hasFirstFrameReady(): boolean {
  return firstFrameSent;
}

export function hasGameReady(): boolean {
  return gameReadySent;
}

/** Notifies YouTube the first frame is on screen. Required once before gameReady. */
export function firstFrameReady(): boolean {
  if (firstFrameSent) return true;
  firstFrameSent = true;
  try {
    yt()?.game?.firstFrameReady?.();
    return true;
  } catch {
    return false;
  }
}

/** Notifies YouTube the game is interactable. Required, strictly after firstFrameReady. */
export function gameReady(): boolean {
  if (gameReadySent) return true;
  if (!firstFrameSent) {
    firstFrameReady();
  }
  gameReadySent = true;
  try {
    yt()?.game?.gameReady?.();
    return true;
  } catch {
    return false;
  }
}

/** Loads cloud save data. Resolves to "" outside Playables or on failure. */
export async function loadCloudData(): Promise<string> {
  const g = yt();
  if (!g?.game?.loadData) return "";
  try {
    return (await g.game.loadData()) ?? "";
  } catch {
    if (g.IN_PLAYABLES_ENV) logWarning();
    return "";
  }
}

/** Saves cloud data (well-formed UTF-16, max 3 MiB). No-op outside Playables. */
export async function saveCloudData(data: string): Promise<void> {
  await saveCloudDataStrict(data);
}

/**
 * Strict variant of saveCloudData that enforces UTF-16 validity and 3 MiB
 * limits and surfaces success/failure so callers can run a retry queue.
 */
export async function saveCloudDataStrict(
  data: string,
): Promise<{ ok: boolean; error?: string; noop?: boolean }> {
  const wellFormed = ensureWellFormedUtf16(data);
  if (wellFormed.length * 2 > MAX_CLOUD_SAVE_BYTES) {
    logError();
    return { ok: false, error: "SIZE_LIMIT_EXCEEDED (> 3 MiB UTF-16)" };
  }
  const g = yt();
  if (!g?.game?.saveData) return { ok: true, noop: true };
  try {
    await g.game.saveData(wellFormed);
    return { ok: true, noop: !g.IN_PLAYABLES_ENV };
  } catch (e) {
    return { ok: false, error: formatSdkError(e), noop: !g.IN_PLAYABLES_ENV };
  }
}

/** Reports a high score integer (<= Number.MAX_SAFE_INTEGER) to YouTube. */
export async function sendScore(value: number): Promise<boolean> {
  const g = yt();
  if (!g?.engagement?.sendScore || !Number.isFinite(value)) return false;
  const safe = Math.max(0, Math.min(Math.floor(value), Number.MAX_SAFE_INTEGER));
  try {
    await g.engagement.sendScore({ value: safe });
    return true;
  } catch {
    if (g.IN_PLAYABLES_ENV) logWarning();
    return false;
  }
}

/** Opens a YouTube video or another Playable via ytgame.engagement.openYTContent. */
export async function openYTContent(
  id: string,
  type: "VIDEO" | "PLAYABLE" = "VIDEO",
): Promise<boolean> {
  const g = yt();
  if (!g?.engagement?.openYTContent || !id) return false;
  const resolvedType =
    type === "PLAYABLE"
      ? (g.engagement.ContentType?.PLAYABLE ?? 1)
      : (g.engagement.ContentType?.VIDEO ?? 0);
  try {
    await g.engagement.openYTContent({ id, contentType: resolvedType });
    return true;
  } catch {
    if (g.IN_PLAYABLES_ENV) logWarning();
    return false;
  }
}

/** Returns whether YouTube wants audio enabled. Defaults to true outside Playables. */
export function isAudioEnabled(): boolean {
  const g = yt();
  if (!g?.system?.isAudioEnabled) return true;
  try {
    return Boolean(g.system.isAudioEnabled());
  } catch {
    return true;
  }
}

export function onAudioEnabledChange(cb: (enabled: boolean) => void): () => void {
  const g = yt();
  if (!g?.system?.onAudioEnabledChange) return () => {};
  try {
    return g.system.onAudioEnabledChange(cb) ?? (() => {});
  } catch {
    return () => {};
  }
}

export function onPause(cb: () => void): () => void {
  const g = yt();
  if (!g?.system?.onPause) return () => {};
  try {
    return g.system.onPause(cb) ?? (() => {});
  } catch {
    return () => {};
  }
}

export function onResume(cb: () => void): () => void {
  const g = yt();
  if (!g?.system?.onResume) return () => {};
  try {
    return g.system.onResume(cb) ?? (() => {});
  } catch {
    return () => {};
  }
}

/**
 * Returns a BCP-47 language tag from YouTube settings (e.g. "en-US"),
 * or the browser default outside Playables. Never store in cloud save.
 */
export async function getLanguage(): Promise<string> {
  const fallback =
    typeof navigator !== "undefined" && navigator.language ? navigator.language : "en-US";
  const g = yt();
  if (!g?.system?.getLanguage) return fallback;
  try {
    const lang = await g.system.getLanguage();
    return lang || fallback;
  } catch {
    return fallback;
  }
}

export function logError() {
  try {
    yt()?.health?.logError?.();
  } catch {
    /* ignore */
  }
}

export function logWarning() {
  try {
    yt()?.health?.logWarning?.();
  } catch {
    /* ignore */
  }
}

/** Request an interstitial ad at a natural break. Returns true if request succeeded. */
export async function requestInterstitialAd(): Promise<boolean> {
  const g = yt();
  if (!g?.ads?.requestInterstitialAd) return false;
  try {
    await g.ads.requestInterstitialAd();
    return true;
  } catch {
    if (g.IN_PLAYABLES_ENV) logWarning();
    return false;
  }
}

/** Request a rewarded ad. Resolves to true if the user earned the reward. */
export async function requestRewardedAd(rewardId: string): Promise<boolean> {
  const g = yt();
  if (!g?.ads?.requestRewardedAd || !rewardId) return false;
  try {
    return Boolean(await g.ads.requestRewardedAd(rewardId));
  } catch {
    if (g.IN_PLAYABLES_ENV) logWarning();
    return false;
  }
}
