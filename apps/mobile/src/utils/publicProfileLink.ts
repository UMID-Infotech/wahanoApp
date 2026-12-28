export function driverPublicUrl(
  code: string,
  apiOrigin: string,
  webOrigin: string,
) {
  const api = new URL(apiOrigin);
  const web = new URL(webOrigin);
  // A physical handset cannot use the default development loopback origin.
  if (
    ["localhost", "127.0.0.1"].includes(web.hostname) &&
    !["localhost", "127.0.0.1"].includes(api.hostname)
  ) {
    if (api.protocol === "https:")
      return new URL("/driver/" + encodeURIComponent(code), api).href;
    web.hostname = api.hostname;
  }
  return new URL("/driver/" + encodeURIComponent(code), web).href;
}
export function isLocalProfileUrl(link: string) {
  const { hostname, protocol } = new URL(link);
  return (
    protocol === "http:" ||
    /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(
      hostname,
    )
  );
}
export async function checkPublicProfile(link: string, code: string) {
  const url = new URL(
    "/api/public/driver-profiles/" + encodeURIComponent(code),
    link,
  );
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(url.href, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (response.status === 404)
      throw new Error(
        "Driver profile is unavailable. Refresh your app and try again.",
      );
    if (!response.ok)
      throw new Error(
        "Website returned an error (" + response.status + "). Try again.",
      );
    if (!response.headers.get("content-type")?.includes("application/json"))
      throw new Error("Website profile API is not available.");
  } catch (error) {
    if (error instanceof TypeError || controller.signal.aborted) {
      throw new Error(
        isLocalProfileUrl(link)
          ? "Local website is not reachable. Start the web server on port 5173 and connect to the same Wi-Fi."
          : "Website is not reachable. Check your connection and try again.",
      );
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
