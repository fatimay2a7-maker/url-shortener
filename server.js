const express = require("express");
const path = require("path");
const { nanoid } = require("nanoid");
const { readUrls, writeUrls } = require("./utils/storage");
const { isValidUrl } = require("./utils/validateUrl");

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "URL Shortener API is running" });
});

// Return all saved links
app.get("/api/urls", async (req, res, next) => {
  try {
    const urls = await readUrls();
    const result = urls.map(({ id, originalUrl, clicks, createdAt }) => ({
      id,
      originalUrl,
      shortUrl: `${BASE_URL}/${id}`,
      clicks,
      createdAt
    }));
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Create a short link
app.post("/api/urls", async (req, res, next) => {
  try {
    const { originalUrl } = req.body;

    if (!originalUrl || typeof originalUrl !== "string") {
      return res.status(400).json({ error: "لطفاً آدرس اصلی را وارد کنید." });
    }

    const trimmedUrl = originalUrl.trim();
    if (!isValidUrl(trimmedUrl)) {
      return res.status(400).json({
        error: "آدرس معتبر نیست. آدرس باید با http:// یا https:// شروع شود."
      });
    }

    const urls = await readUrls();
    const existing = urls.find((item) => item.originalUrl === trimmedUrl);

    if (existing) {
      return res.status(200).json({
        message: "این آدرس قبلاً کوتاه شده است.",
        id: existing.id,
        originalUrl: existing.originalUrl,
        shortUrl: `${BASE_URL}/${existing.id}`,
        clicks: existing.clicks,
        createdAt: existing.createdAt
      });
    }

    const newUrl = {
      id: nanoid(7),
      originalUrl: trimmedUrl,
      clicks: 0,
      createdAt: new Date().toISOString()
    };

    urls.push(newUrl);
    await writeUrls(urls);

    res.status(201).json({
      message: "لینک با موفقیت کوتاه شد.",
      ...newUrl,
      shortUrl: `${BASE_URL}/${newUrl.id}`
    });
  } catch (error) {
    next(error);
  }
});

// Redirect and increase click count
app.get("/:id", async (req, res, next) => {
  try {
    const urls = await readUrls();
    const url = urls.find((item) => item.id === req.params.id);

    if (!url) {
      return res.status(404).sendFile(path.join(__dirname, "public", "404.html"));
    }

    url.clicks += 1;
    await writeUrls(urls);
    return res.redirect(url.originalUrl);
  } catch (error) {
    next(error);
  }
});

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "خطای داخلی سرور رخ داد." });
});

app.listen(PORT, () => {
  console.log(`URL Shortener is running at ${BASE_URL}`);
});