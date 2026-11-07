/**
 * Short-lived basic-auth reverse proxy for phone previews.
 * Forwards HTTP + WebSocket (Vite HMR) to the Astro/Vite target.
 *
 * Usage:
 *   PREVIEW_USER=… PREVIEW_PASS=… PREVIEW_PORT=4322 PREVIEW_TARGET=http://127.0.0.1:4321 \
 *     node scripts/preview-auth-proxy.mjs
 */
import http from "node:http";
import { Buffer } from "node:buffer";
import { timingSafeEqual } from "node:crypto";

const user = process.env.PREVIEW_USER || "donaid";
const pass = process.env.PREVIEW_PASS;
const listenPort = Number(process.env.PREVIEW_PORT || 4322);
const targetUrl = new URL(
  process.env.PREVIEW_TARGET || "http://127.0.0.1:4321",
);

if (!pass) {
  console.error("PREVIEW_PASS is required");
  process.exit(1);
}

const expected = Buffer.from(`${user}:${pass}`).toString("base64");

function unauthorized(res) {
  res.writeHead(401, {
    "WWW-Authenticate": 'Basic realm="DonAid preview"',
    "Cache-Control": "no-store",
  });
  res.end("Authentication required");
}

function isAuthed(req) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Basic ")) return false;
  const got = header.slice(6).trim();
  const a = Buffer.from(got);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function proxyHeaders(req) {
  const headers = { ...req.headers, host: targetUrl.host };
  delete headers["authorization"];
  return headers;
}

const server = http.createServer((req, res) => {
  if (!isAuthed(req)) return unauthorized(res);

  const upstream = http.request(
    {
      protocol: targetUrl.protocol,
      hostname: targetUrl.hostname,
      port: targetUrl.port,
      path: req.url,
      method: req.method,
      headers: proxyHeaders(req),
    },
    (up) => {
      res.writeHead(up.statusCode || 502, up.headers);
      up.pipe(res);
    },
  );

  upstream.on("error", (err) => {
    res.writeHead(502, { "Content-Type": "text/plain" });
    res.end(`Upstream error: ${err.message}`);
  });

  req.pipe(upstream);
});

server.on("upgrade", (req, socket, head) => {
  if (!isAuthed(req)) {
    socket.write(
      'HTTP/1.1 401 Unauthorized\r\nWWW-Authenticate: Basic realm="DonAid preview"\r\nConnection: close\r\n\r\n',
    );
    socket.destroy();
    return;
  }

  const upstream = http.request({
    protocol: targetUrl.protocol,
    hostname: targetUrl.hostname,
    port: targetUrl.port,
    path: req.url,
    method: req.method,
    headers: proxyHeaders(req),
  });

  upstream.on("upgrade", (upRes, upSocket, upHead) => {
    socket.write(
      `HTTP/1.1 101 Switching Protocols\r\n${Object.entries(upRes.headers)
        .map(([k, v]) => `${k}: ${v}`)
        .join("\r\n")}\r\n\r\n`,
    );
    if (upHead.length) socket.write(upHead);
    upSocket.pipe(socket);
    socket.pipe(upSocket);
  });

  upstream.on("error", () => socket.destroy());
  upstream.end(head);
});

server.listen(listenPort, "127.0.0.1", () => {
  console.log(
    `Auth preview proxy on http://127.0.0.1:${listenPort} → ${targetUrl.origin} (user: ${user})`,
  );
});
