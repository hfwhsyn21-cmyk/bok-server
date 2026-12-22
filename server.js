const express = require("express");
const cors = require("cors");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const BOT_TOKEN = process.env.BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.CHAT_ID || process.env.TELEGRAM_CHAT_ID;
const API_KEY = process.env.API_KEY || "";
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
  })
);
app.use(express.json({ limit: "64kb" }));

app.get("/api/health", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.status(200).json({
    ok: true,
    service: "bok-server",
    botConfigured: Boolean(BOT_TOKEN && CHAT_ID),
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.status(200).json({
    status: "running",
    healthEndpoint: "/api/health",
  });
});

async function handleBotNotify(req, res) {
  if (API_KEY && req.headers["x-api-key"] !== API_KEY) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }

  if (!BOT_TOKEN || !CHAT_ID) {
    return res.status(503).json({
      ok: false,
      error: "Bot environment variables are not configured",
    });
  }

  const { event, payload, message } = req.body || {};
  if (!event && !message && !payload) {
    return res.status(400).json({
      ok: false,
      error: "Missing payload",
    });
  }

  const text =
    typeof message === "string" && message.trim()
      ? message.trim()
      : [
          `Event: ${event || "update"}`,
          payload ? `Data: ${JSON.stringify(payload)}` : "",
        ]
          .filter(Boolean)
          .join("\n");

  try {
    const telegramRes = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text,
        }),
      }
    );

    const data = await telegramRes.json();
    if (!telegramRes.ok || !data.ok) {
      return res.status(502).json({
        ok: false,
        error: "Telegram API rejected the request",
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: "Failed to reach Telegram API",
    });
  }
}

app.post("/api/notify", handleBotNotify);
app.post("/api/otp", handleBotNotify);

app.use((req, res) => {
  res.status(404).json({
    error: "Not Found",
    path: req.originalUrl,
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`bok-server listening on port ${PORT}`);
});
