import "./shared/lib/error-capture";

import { consumeLastCapturedError } from "./shared/lib/error-capture";
import { renderErrorPage } from "./shared/lib/error-page";

type ServerEntry = {
  fetch: (
    request: Request,
    env: unknown,
    ctx: unknown,
  ) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(
  response: Response,
): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(
    consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`),
  );
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as {
      unhandled?: unknown;
      message?: unknown;
    };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      const path = url.pathname.replace(/\/+$/, "");
      let destination: string | undefined;
      // Redirect older bookmarks and keep query strings intact.
      if (path === "/insurance" || path === "/safar-suraksha")
        destination = "/";
      const oldPlan = path.match(
        /^\/insurance\/([a-z0-9][a-z0-9-]*)(\/apply)?$/i,
      );
      if (oldPlan) destination = "/" + oldPlan[1] + (oldPlan[2] ?? "");
      if (
        /^\/insurance\/(profile|login|agent-login|driver-login|become-agent)$/.test(
          path,
        )
      ) {
        destination = path
          .replace("/insurance/", "/wahano-safar-suraksha/")
          .replace("/driver-login", "/agent-login");
      }
      const login = path.match(
        /^\/(?:insurance|safar-suraksha|wahano-safar-suraksha)\/(agent|driver|franchise)-login$/,
      );
      if (login)
        destination =
          login[1] === "agent"
            ? "/wahano/login"
            : "/wahano/" + login[1] + "/login";
      if (/^\/admin\/insurance-plans(?:\/|$)/.test(path)) {
        destination = path.replace(
          "/admin/insurance-plans",
          "/admin/wahano-safar-suraksha-plans",
        );
      }
      if (
        destination &&
        (request.method === "GET" || request.method === "HEAD")
      ) {
        return new Response(null, {
          status: 308,
          headers: { Location: destination + url.search },
        });
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
