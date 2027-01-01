// server.ts
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var ROOT_DIR = path.resolve(__dirname);
var DIST_DIR = path.resolve(ROOT_DIR, "dist");
var PORT = Number(process.env.PORT) || 3e3;
var IS_DEV = process.argv.includes("--dev") || process.env.NODE_ENV === "development";
var VALID_VIEWS = /* @__PURE__ */ new Set([
  "home",
  "tools",
  "workbench",
  "academy",
  "labs",
  "scams",
  "report",
  "global",
  "solutions",
  "tutor",
  "careers",
  "certificates",
  "articles",
  "privacy",
  "dashboard",
  "hub",
  "about",
  "terms",
  "disclaimer",
  "accessibility",
  "security-policy",
  "sources",
  "changelog",
  "contact",
  "faq"
]);
var BLOCKED_EXACT_NAMES = /* @__PURE__ */ new Set([
  "package.json",
  "package-lock.json",
  "bun.lock",
  "bun.lockb",
  "yarn.lock",
  "pnpm-lock.yaml",
  "tsconfig.json",
  "vite.config.ts",
  "vite.config.js",
  "vite.config.mjs",
  "vercel.json",
  "metadata.json",
  "readme.md",
  "server.ts",
  "server.js",
  "dockerfile",
  "docker-compose.yml",
  "docker-compose.yaml",
  "makefile"
]);
var BRANDED_404_HTML = `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex, nofollow" />
    <title>404 \u2013 Page Not Found | CyberShield AI</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=Noto+Sans+Devanagari:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="/404.css" />
  </head>
  <body>
    <main class="card" role="main">
      <div class="brand">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
          <path d="m9 12 2 2 4-4"></path>
        </svg>
        CyberShield AI
      </div>
      <div class="code">HTTP 404</div>
      <h1>Page not found</h1>
      <p>The page or resource you requested does not exist, was moved, or is not publicly accessible.</p>
      <p class="hi" lang="hi">\u092F\u0939 \u092A\u0943\u0937\u094D\u0920 \u0909\u092A\u0932\u092C\u094D\u0927 \u0928\u0939\u0940\u0902 \u0939\u0948, \u0939\u091F\u093E \u0926\u093F\u092F\u093E \u0917\u092F\u093E \u0939\u0948, \u092F\u093E \u0938\u093E\u0930\u094D\u0935\u091C\u0928\u093F\u0915 \u092A\u0939\u0941\u0901\u091A \u0915\u0947 \u0932\u093F\u090F \u092A\u094D\u0930\u0924\u093F\u092C\u0902\u0927\u093F\u0924 \u0939\u0948\u0964</p>
      <div class="actions">
        <a class="btn primary" href="/">Return to Homepage</a>
        <a class="btn secondary" href="/?view=tools">Open Safety Tools</a>
      </div>
      <nav class="links" aria-label="Quick links">
        <a href="/?view=academy">Academy</a>
        <a href="/?view=workbench">Workbench</a>
        <a href="/?view=report">Report Center</a>
        <a href="/?view=privacy">Privacy</a>
      </nav>
    </main>
  </body>
</html>
`;
function isHttpsRequest(req) {
  if (req.secure) return true;
  const protoHeader = req.headers["x-forwarded-proto"];
  if (!protoHeader) return false;
  const firstProto = (Array.isArray(protoHeader) ? protoHeader[0] : protoHeader).split(",")[0].trim().toLowerCase();
  return firstProto === "https";
}
function normalizeCookieAttributes(cookieHeader, secureContext) {
  const parts = cookieHeader.split(";").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return cookieHeader;
  const [nameValue, ...rest] = parts;
  const cookieName = nameValue.split("=")[0]?.trim().toLowerCase() ?? "";
  const hasAttr = (attr) => rest.some((p) => p.split("=")[0]?.trim().toLowerCase() === attr.toLowerCase());
  const updated = [nameValue, ...rest];
  if (secureContext && !hasAttr("Secure")) {
    updated.push("Secure");
  }
  if (!hasAttr("HttpOnly") && (cookieName === "gaesa" || cookieName.includes("session") || cookieName.includes("sid"))) {
    updated.push("HttpOnly");
  }
  if (!hasAttr("SameSite")) {
    updated.push(secureContext ? "SameSite=None" : "SameSite=Lax");
  }
  if (secureContext && updated.some((p) => p.toLowerCase() === "samesite=none") && !hasAttr("Partitioned")) {
    updated.push("Partitioned");
  }
  return updated.join("; ");
}
function buildContentSecurityPolicy(isDev, isHttps) {
  const scriptSrc = isDev ? "script-src 'self' 'unsafe-inline'" : "script-src 'self'";
  const styleSrc = isDev ? "style-src 'self' https://fonts.googleapis.com 'unsafe-inline'" : "style-src 'self' https://fonts.googleapis.com";
  const styleSrcElem = isDev ? "style-src-elem 'self' https://fonts.googleapis.com 'unsafe-inline'" : "style-src-elem 'self' https://fonts.googleapis.com";
  const connectSrc = isDev ? "connect-src 'self' ws: wss:" : "connect-src 'self'";
  const directives = [
    "default-src 'self'",
    scriptSrc,
    // Production disallows inline <script> and inline <style> tags; style-src-attr permits React/GSAP inline style attributes
    styleSrc,
    styleSrcElem,
    "style-src-attr 'unsafe-inline'",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    connectSrc,
    "worker-src 'self' blob:",
    "media-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    // Preserve AI Studio preview iframe compatibility while blocking untrusted framing
    "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com"
  ];
  if (isHttps) {
    directives.push("upgrade-insecure-requests");
  }
  return directives.join("; ");
}
function decodeAndCheckPath(rawPath) {
  let decoded = rawPath;
  try {
    decoded = decodeURIComponent(rawPath);
    const secondDecode = decodeURIComponent(decoded);
    if (secondDecode !== decoded) {
      decoded = secondDecode;
    }
  } catch {
    return { safe: false, decoded: "" };
  }
  if (decoded.includes("\0") || decoded.includes("\\") || decoded.includes("..")) {
    return { safe: false, decoded };
  }
  return { safe: true, decoded };
}
function isSensitiveBlockedPath(decodedPath, isDev) {
  const lower = decodedPath.toLowerCase();
  const segments = lower.split("/").filter(Boolean);
  if (segments.length === 0) return false;
  const baseName = segments[segments.length - 1];
  if (BLOCKED_EXACT_NAMES.has(baseName)) {
    return true;
  }
  for (const seg of segments) {
    if (seg.startsWith(".") && seg !== ".well-known") {
      if (isDev && seg === ".vite" && segments[0] === "node_modules") {
        continue;
      }
      return true;
    }
  }
  if (baseName.endsWith(".env") || baseName.startsWith(".env.") || /\.test\.(ts|tsx|js|mjs|cjs)$/.test(baseName)) {
    return true;
  }
  if (!isDev && baseName.endsWith(".map")) {
    return true;
  }
  if (!isDev) {
    if (segments[0] === "node_modules" || segments[0] === "dist" || segments[0] === "src" && segments[1] !== "assets") {
      return true;
    }
  } else {
    if (segments[0] === "node_modules" && segments[1] !== ".vite") {
      return true;
    }
  }
  return false;
}
function sendBranded404(req, res) {
  res.status(404);
  const accept = (req.headers.accept ?? "").toLowerCase();
  if (accept.includes("application/json") && !accept.includes("text/html")) {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Not Found", status: 404 }));
    return;
  }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(BRANDED_404_HTML);
}
function securityHeadersMiddleware(req, res, next) {
  const isHttps = isHttpsRequest(req);
  const isProd = !IS_DEV;
  const secureContext = isHttps || isProd;
  const originalSetHeader = res.setHeader.bind(res);
  res.setHeader = ((name, value) => {
    if (name.toLowerCase() === "set-cookie") {
      if (Array.isArray(value)) {
        const sanitized = value.map((v) => normalizeCookieAttributes(String(v), secureContext));
        return originalSetHeader(name, sanitized);
      }
      return originalSetHeader(name, normalizeCookieAttributes(String(value), secureContext));
    }
    return originalSetHeader(name, value);
  });
  const originalAppend = res.append.bind(res);
  res.append = ((field, val) => {
    if (field.toLowerCase() === "set-cookie" && val !== void 0) {
      if (Array.isArray(val)) {
        return originalAppend(
          field,
          val.map((v) => normalizeCookieAttributes(String(v), secureContext))
        );
      }
      return originalAppend(field, normalizeCookieAttributes(String(val), secureContext));
    }
    return originalAppend(field, val);
  });
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader("Content-Security-Policy", buildContentSecurityPolicy(IS_DEV, isHttps));
  if (isHttps || isProd) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000");
  }
  next();
}
async function startServer() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(securityHeadersMiddleware);
  app.use((req, res, next) => {
    const { safe, decoded } = decodeAndCheckPath(req.path);
    if (!safe || isSensitiveBlockedPath(decoded, IS_DEV)) {
      sendBranded404(req, res);
      return;
    }
    next();
  });
  if (IS_DEV) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom"
    });
    app.use(vite.middlewares);
    app.use(async (req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        next();
        return;
      }
      const isRoot = req.path === "/" || req.path === "/index.html";
      if (!isRoot) {
        sendBranded404(req, res);
        return;
      }
      const rawView = typeof req.query.view === "string" ? req.query.view.trim() : "";
      const isValidView = rawView === "" || VALID_VIEWS.has(rawView);
      const statusCode = isValidView ? 200 : 404;
      try {
        const template = fs.readFileSync(path.resolve(ROOT_DIR, "index.html"), "utf-8");
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(statusCode).setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err);
        next(err);
      }
    });
  } else {
    if (!fs.existsSync(DIST_DIR)) {
      console.error('Production build directory "dist/" not found. Run "npm run build" first.');
      process.exit(1);
    }
    app.use(
      express.static(DIST_DIR, {
        dotfiles: "ignore",
        index: false,
        redirect: false,
        maxAge: "1d",
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          }
        }
      })
    );
    const indexHtmlPath = path.resolve(DIST_DIR, "index.html");
    app.get(["/", "/index.html"], (req, res) => {
      const rawView = typeof req.query.view === "string" ? req.query.view.trim() : "";
      const isValidView = rawView === "" || VALID_VIEWS.has(rawView);
      res.status(isValidView ? 200 : 404);
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(indexHtmlPath);
    });
    app.use((req, res) => {
      sendBranded404(req, res);
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CyberShield AI server running on http://0.0.0.0:${PORT} (${IS_DEV ? "development" : "production"})`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
