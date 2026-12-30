import { publicReviewProfile } from "./modules/reviews/profile.js";
import { passengerFeedback } from "./modules/reviews/rides.js";
import {
  initializeCompany,
  publicCompany,
} from "./modules/company/settings.js";
import { publicWebsite } from "./modules/services/website.js";
import { baseline } from "./modules/rules/rules.js";
import { startNotificationWorker } from "./modules/notifications/worker.js";
//
// One Node app that serves BOTH:
//   /api/*  -> this Express API
//   /*      -> the website (TanStack Start / Nitro build in .output/server/_ssr/ssr.mjs)
//
// Hosts such as Hostinger run ONE Node process per domain, so this file loads the built
// website and serves it from the same process.
//
// Deploys: when a new .output build is uploaded, this process loads it IN PLACE (hot reload).
// It never exits or restarts itself, so nothing needs to be restarted after `npm run build`.
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath, pathToFileURL } from "node:url";

import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";

import connectDB from "./config/db.js";
import { env } from "./config/env.js";
import aboutRoutes from "./modules/about/aboutRoutes.js";
import adminRoutes from "./modules/admin/adminRoutes.js";
import agentPanelRoutes from "./modules/agents/agentPanelRoutes.js";
import agentRoutes from "./modules/agents/agentRoutes.js";
import authRoutes from "./modules/auth/authRoutes.js";
import driverRoutes from "./modules/drivers/driverRoutes.js";
import { startDriverEvents } from "./modules/notifications/driverEvents.js";
import educationRoutes from "./modules/education/educationRoutes.js";
import enquiryRoutes from "./modules/enquiries/enquiryRoutes.js";
import faqRoutes from "./modules/faqs/faqRoutes.js";
import safarSurakshaApplicationRoutes from "./modules/safar-suraksha/safarSurakshaApplicationRoutes.js";
import { listServices } from "./modules/services/serviceController.js";
import { initializeServiceCatalog } from "./modules/services/Service.js";
import safarSurakshaPlanRoutes from "./modules/safar-suraksha/safarSurakshaPlanRoutes.js";
import { startLawyeredRetryWorker } from "./integrations/lawyered/lawyeredService.js";

const app = express();

// Behind Hostinger / nginx / Cloudflare: needed so secure cookies and req.ip work.
app.set("trust proxy", 1);

// CLIENT_URL may hold several origins separated by commas, e.g. the Safar Suraksha site and the
// ride-booking site (which still reads the public FAQ list from /api/faqs).
const allowedOrigins = env.CLIENT_URL.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

// Keep requests from cached web clients on the same handlers, including POST bodies.
app.use((req, _res, next) => {
  req.url = req.url
    .replace(
      /^\/api\/(admin\/)?insurance-(plans|faqs|applications)(?=[/?]|$)/,
      "/api/$1safar-suraksha/$2",
    )
    .replace(
      /^\/api\/driver\/insurance(?=[/?]|$)/,
      "/api/driver/safar-suraksha",
    )
    .replace(/^\/insurance\/images\//, "/safar-suraksha/images/");
  next();
});

// Parse JSON only for the API. The website handler reads its own request bodies.
app.use("/api/admin/global-terms", express.json({ limit: "600kb" }));
app.use("/api", express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Wahano API is running.",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/driver", driverRoutes);
app.use("/api/ride-feedback", passengerFeedback);
app.use("/api/public/driver-profiles", publicReviewProfile);
app.use("/api/faqs", faqRoutes);
app.use("/api/safar-suraksha/faqs", faqRoutes);
app.get("/api/company-settings", publicCompany);
app.get("/api/services", listServices());
app.use("/api/website", publicWebsite);
app.use("/api/about", aboutRoutes);
app.use("/api/education", educationRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/agent", agentPanelRoutes);
app.use("/api/safar-suraksha/plans", safarSurakshaPlanRoutes);
app.use("/api/safar-suraksha/applications", safarSurakshaApplicationRoutes);

// ---------------------------------------------------------------------------
// Website (frontend) -> the built TanStack Start app, run INSIDE this same process.
// ---------------------------------------------------------------------------
const currentDir = path.dirname(fileURLToPath(import.meta.url));

// Works from both server/server.ts (tsx) and server/dist/server.js (compiled).
const findOutputDir = (): string | null => {
  const candidates = [
    path.resolve(process.cwd(), ".output"),
    path.resolve(currentDir, "../.output"),
    path.resolve(currentDir, "../../.output"),
  ];

  return (
    candidates.find((dir) =>
      fs.existsSync(path.join(dir, "server", "_ssr", "ssr.mjs")),
    ) ?? null
  );
};

type WebHandler = { fetch: (request: Request) => Promise<Response> | Response };

const outputDir = findOutputDir();

const describe = (error: unknown): string =>
  error instanceof Error
    ? (error.stack ?? `${error.name}: ${error.message}`)
    : String(error);

// TanStack Start needs Node 22.12+. On an older Node the API still works but pages fail.
const nodeVersionOk = (): boolean => {
  const [major = 0, minor = 0] = process.versions.node.split(".").map(Number);
  return major > 22 || (major === 22 && minor >= 12);
};

if (!nodeVersionOk()) {
  console.error(
    `[wahano] WARNING: Node ${process.versions.node} is too old for the website build. ` +
      "Set the Node.js version to 22.12 or newer in the hosting panel.",
  );
}

// ---------------------------------------------------------------------------
// Hot reload of the website build (no process restart, no process.exit).
//
// Every chunk in .output/server/_ssr has a content-hashed file name, so a new build brings NEW
// file names that Node has never loaded. Only the entry (ssr.mjs) keeps its name, and Node
// caches it by URL. So the entry is imported as ssr.mjs?v=<signature>: a new signature is a
// new URL, which makes Node load the fresh entry and, through it, the fresh chunks.
// ---------------------------------------------------------------------------
const ssrEntryFile = (dir: string): string =>
  path.join(dir, "server", "_ssr", "ssr.mjs");

const buildSignature = (dir: string): string =>
  [ssrEntryFile(dir), path.join(dir, "nitro.json")]
    .map((file) => {
      try {
        const stats = fs.statSync(file);
        return `${stats.mtimeMs}-${stats.size}`;
      } catch {
        return "missing";
      }
    })
    .join("_");

let websiteHandlerPromise: Promise<WebHandler> | undefined;
let loadedSignature = "";
let pendingSignature = "";
let lastSignatureCheck = 0;
let lastForcedReload = 0;

const loadWebsiteHandler = (
  dir: string,
  signature: string,
): Promise<WebHandler> => {
  const entry = `${pathToFileURL(ssrEntryFile(dir)).href}?v=${encodeURIComponent(signature)}`;

  return import(entry)
    .then((mod) => {
      loadedSignature = signature;
      console.log("[wahano] Website build loaded.");
      return (mod.default ?? mod) as WebHandler;
    })
    .catch((error: unknown) => {
      // Do not keep a failed load; the next request tries again.
      websiteHandlerPromise = undefined;
      throw error;
    });
};

const getWebsiteHandler = (dir: string): Promise<WebHandler> => {
  const now = Date.now();

  // Compare with the build on disk at most every 2 seconds.
  if (websiteHandlerPromise && now - lastSignatureCheck > 2000) {
    lastSignatureCheck = now;
    const current = buildSignature(dir);

    if (current !== loadedSignature && !current.includes("missing")) {
      // The new build must be unchanged for one more check, so a half-uploaded build is
      // never loaded.
      if (pendingSignature === current) {
        console.log(
          "[wahano] New website build detected - loading it without a restart.",
        );
        pendingSignature = "";
        websiteHandlerPromise = loadWebsiteHandler(dir, current);
      } else {
        pendingSignature = current;
      }
    } else {
      pendingSignature = "";
    }
  }

  if (!websiteHandlerPromise) {
    websiteHandlerPromise = loadWebsiteHandler(dir, buildSignature(dir));
  }

  return websiteHandlerPromise;
};

// A missing build file in an error means the build on disk changed under the running copy.
// Drop the loaded build so the next request loads a fresh one (at most once every 5 seconds).
const reloadWebsiteBuild = (reason: string): void => {
  const now = Date.now();

  if (now - lastForcedReload < 5000) return;

  lastForcedReload = now;
  loadedSignature = "";
  pendingSignature = "";
  websiteHandlerPromise = undefined;
  console.error(
    `[wahano] ${reason} - reloading the website build on the next request.`,
  );
};

if (outputDir) {
  // The website framework catches a missing-chunk error itself and only LOGS it, so a
  // try/catch never sees it. Watch the log line instead.
  const originalConsoleError = console.error.bind(console);

  console.error = (...args: unknown[]): void => {
    originalConsoleError(...args);

    const text = args
      .map((arg) => (arg instanceof Error ? describe(arg) : String(arg)))
      .join(" ");

    if (
      /ERR_MODULE_NOT_FOUND|Cannot find module/.test(text) &&
      text.includes(".output")
    ) {
      reloadWebsiteBuild("A website build file was not found");
    }
  };
}

// Hop-by-hop headers must not be copied from the website response onto the Express response.
const HOP_BY_HOP = new Set([
  "connection",
  "keep-alive",
  "transfer-encoding",
  "upgrade",
  "set-cookie",
]);

const toWebRequest = (req: express.Request): Request => {
  const headers = new Headers();

  for (const [key, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
    else headers.set(key, value);
  }

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const init: RequestInit & { duplex?: "half" } = {
    method: req.method,
    headers,
  };

  if (hasBody) {
    init.body = Readable.toWeb(req) as unknown as ReadableStream;
    init.duplex = "half";
  }

  const url = `${req.protocol}://${req.get("host") ?? "localhost"}${req.originalUrl}`;

  return new Request(url, init);
};

// Unknown API route -> clear JSON message instead of Express's default HTML 404
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

if (outputDir) {
  // 1) Static files: JS/CSS bundles, images, fonts, favicon...
  app.use(
    express.static(path.join(outputDir, "public"), {
      index: false,
      redirect: false, // /wahano-safar-suraksha is a page AND a folder in public/: never redirect to /safar-suraksha/
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      },
    }),
  );

  // 2) Every other page -> server-side rendered by the website build.
  app.use(async (req, res) => {
    try {
      const handler = await getWebsiteHandler(outputDir);
      const response = await handler.fetch(toWebRequest(req));

      res.status(response.status);
      response.headers.forEach((value, key) => {
        if (!HOP_BY_HOP.has(key.toLowerCase())) res.setHeader(key, value);
      });

      const cookies = response.headers.getSetCookie?.() ?? [];
      if (cookies.length > 0) res.setHeader("Set-Cookie", cookies);

      if (response.status >= 500) {
        console.error(
          `[wahano] Website answered ${response.status} for ${req.method} ${req.originalUrl}`,
        );
      }

      if (!response.body) {
        res.end();
        return;
      }

      const stream = Readable.fromWeb(response.body as never);
      stream.on("error", (streamError) => {
        console.error("[wahano] Website stream failed:", describe(streamError));
        res.destroy();
      });
      stream.pipe(res);
    } catch (error) {
      console.error(
        `[wahano] Website render failed for ${req.method} ${req.originalUrl}:\n${describe(error)}`,
      );

      if (!res.headersSent) {
        res
          .status(500)
          .type("text/plain")
          .send("Something went wrong while loading the website.");
      } else {
        res.end();
      }
    }
  });
} else {
  console.warn(
    "Frontend build not found (.output/server/_ssr/ssr.mjs). Run `npm run build` and upload " +
      "the .output folder. Only /api/* will work until then.",
  );

  app.get("/", (_req, res) => {
    res
      .status(503)
      .send(
        "Wahano API is running, but the website build (.output) is missing on the server.",
      );
  });
}

// Log (with stack) instead of dying silently.
process.on("unhandledRejection", (reason) => {
  console.error("[wahano] Unhandled rejection:", describe(reason));
});

// After startup, render the login page once and log the result, so the host's log shows
// right away whether the website works (and the real error if it does not).
const selfTestWebsite = async (): Promise<void> => {
  if (!outputDir) return;

  try {
    const handler = await getWebsiteHandler(outputDir);
    const response = await handler.fetch(
      new Request("https://localhost/wahano/admin/login"),
    );
    await response.arrayBuffer();
    console.log(
      `[wahano] Self-test GET /wahano/admin/login -> ${response.status}`,
    );
  } catch (error) {
    console.error(
      `[wahano] Self-test GET /wahano/admin/login FAILED:\n${describe(error)}`,
    );
  }
};

const startServer = async (): Promise<void> => {
  if (env.isProduction && !outputDir)
    throw new Error("Missing website build. Run npm run build:deploy.");
  await connectDB();
  if (env.demo) {
    const { default: mongoose } = await import("mongoose");
    const ready = await mongoose.connection.db
      ?.collection<{ _id: string; status: string }>("_wahano_demo_runs")
      .findOne({ _id: "phase42", status: "ready" });
    if (!ready)
      throw new Error("Run npm run seed:demo before starting dev:demo.");
  } else await initializeServiceCatalog();
  await baseline();
  if (!(await initializeCompany()))
    console.warn(
      "[company] Existing settings require manual review; no record changed.",
    );

  app.listen(env.PORT, () => {
    console.log(`Wahano API running on port ${env.PORT}`);
    console.log(
      outputDir
        ? `Website served from ${outputDir}`
        : "Website build not found.",
    );
    console.log(`Node ${process.versions.node}`);
    void selfTestWebsite();
    if (env.jobs === "inline") {
      if (!env.demo) startLawyeredRetryWorker();
      startNotificationWorker();
      startDriverEvents();
    }
    console.log("Scheduled job mode:", env.jobs);
  });
};

void startServer();
