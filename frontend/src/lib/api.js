const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Short-lived in-memory cache. Navigating between pages re-mounts each page
// component, so without this the same endpoint is re-fetched every time you
// switch tabs, and a Lighthouse run (or a visitor clicking through the site)
// pays the network + JSON-parse cost repeatedly. Stale data is returned
// immediately and refreshed in the background, so repeat views render instantly
// while still picking up new content.
const CACHE_TTL_MS = 60_000;
const cache = new Map();

async function request(path, options = {}) {
  const cacheKey = `${options.method || "GET"} ${path}`;
  const cached = cache.get(cacheKey);
  const now = Date.now();

  // Fresh enough to serve straight from memory.
  if (cached && now - cached.time < CACHE_TTL_MS) {
    return cached.data;
  }

  // Stale: hand back the old value immediately, then refresh in the background
  // so the next render already has the new data. Only GET is safe to revalidate
  // implicitly; POST (the contact form) must always hit the network.
  if (cached && (options.method || "GET") === "GET") {
    fetchAndCache(cacheKey, path, options);
    return cached.data;
  }

  return fetchAndCache(cacheKey, path, options);
}

async function fetchAndCache(cacheKey, path, options) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error || `Request to ${path} failed (${res.status})`);
  }

  cache.set(cacheKey, { time: Date.now(), data });
  return data;
}

export const getHome = () => request("/home");
export const getAbout = () => request("/about");
export const getBlog = () => request("/blog");
export const getFeatures = () => request("/features");
export const getContactInfo = () => request("/contact");
export const submitContactMessage = (payload) =>
  request("/contact", { method: "POST", body: JSON.stringify(payload) });
