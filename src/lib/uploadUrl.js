function normalizeUploadBaseUrl(url) {
  if (!url) {
    return "";
  }

  return url.replace(/\/$/, "");
}

export function getUploadBaseUrl() {
  const url = normalizeUploadBaseUrl(process.env.NEXT_PUBLIC_UPLOAD_URL || "");

  if (!url) {
    return "";
  }

  if (typeof window !== "undefined" && window.location.protocol === "https:") {
    return url.replace(/^http:/, "https:");
  }

  return url;
}

export function getServerUploadBaseUrl() {
  const url = normalizeUploadBaseUrl(process.env.NEXT_PUBLIC_UPLOAD_URL || "");

  if (!url) {
    return "";
  }

  return url.replace(/^http:/, "https:");
}

export function getUploadApiUrl(path, { server = false } = {}) {
  const baseUrl = server ? getServerUploadBaseUrl() : getUploadBaseUrl();

  if (!baseUrl) {
    return path;
  }

  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function ensureHttpsUrl(url) {
  if (!url) {
    return url;
  }

  return url.replace(/^http:/, "https:");
}
