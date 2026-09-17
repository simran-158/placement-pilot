const allowedPaths = new Set(["/dashboard", "/onboarding"]);

export function safeAuthNextPath(value: string | null): string {
  if (!value) return "/dashboard";
  try {
    const url = new URL(value, "http://localhost");
    if (url.origin !== "http://localhost" || !allowedPaths.has(url.pathname)) return "/dashboard";
    if (value.includes("\\") || value.includes("//") || value.includes("\n") || value.includes("\r")) return "/dashboard";
    return `${url.pathname}${url.search}`;
  } catch {
    return "/dashboard";
  }
}
