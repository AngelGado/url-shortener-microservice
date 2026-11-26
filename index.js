const express = require("express");
const cors = require("cors");
const dns = require("dns");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use("/public", express.static(__dirname + "/public"));

const urls = new Map();
let counter = 1;

// Homepage
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

// Sample API
app.get("/api/hello", (req, res) => {
  res.json({ greeting: "hello API" });
});

// Create Short URL
app.post("/api/shorturl", (req, res) => {
  const originalUrl = req.body.url;

  try {
    if (!/^https?:\/\//i.test(originalUrl)) {
      return res.json({ error: "invalid url" });
    }

    const parsedUrl = new URL(originalUrl);

    dns.lookup(parsedUrl.hostname, (err) => {
      if (err) {
        return res.json({ error: "invalid url" });
      }

      for (const [id, url] of urls) {
        if (url === originalUrl) {
          return res.json({
            original_url: originalUrl,
            short_url: id
          });
        }
      }

      const shortUrl = counter++;
      urls.set(shortUrl, originalUrl);

      res.json({
        original_url: originalUrl,
        short_url: shortUrl
      });
    });

  } catch {
    res.json({ error: "invalid url" });
  }
});

// Redirect Short URL
app.get("/api/shorturl/:short_url", (req, res) => {
  const originalUrl = urls.get(Number(req.params.short_url));

  if (!originalUrl) {
    return res.json({ error: "No short URL found" });
  }

  res.redirect(originalUrl);
});

// Start Server
app.listen(port, () => {
  console.log("Your app is listening on port " + port);
});