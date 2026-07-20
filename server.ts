import express from "express";
import path from "path";
import https from "https";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Serve API route to proxy the CSV data from Google Drive
  app.get("/api/drive-data", (req, res) => {
    // New Google Sheets link provided by the user exported as CSV
    const url = "https://docs.google.com/spreadsheets/d/1oKVW_vmA7nKJN6OsY3MQsovk5M4tckpo/export?format=csv";
    
    function fetchUrl(targetUrl: string) {
      https.get(targetUrl, (driveRes) => {
        // Follow redirect if 302/301/307/308
        if ([301, 302, 307, 308].includes(driveRes.statusCode || 0)) {
          const redirectUrl = driveRes.headers.location;
          if (redirectUrl) {
            fetchUrl(redirectUrl);
            return;
          }
        }

        // Return error if response was not successful
        if (driveRes.statusCode && driveRes.statusCode >= 400) {
          res.status(driveRes.statusCode).json({ error: `Drive responded with status code ${driveRes.statusCode}` });
          return;
        }

        let body = "";
        driveRes.on("data", (chunk) => {
          body += chunk;
        });
        driveRes.on("end", () => {
          res.setHeader("Content-Type", "text/csv; charset=utf-8");
          res.setHeader("Access-Control-Allow-Origin", "*");
          // Set cache-control headers to prevent browser/proxy caching, ensuring real-time dynamic updates
          res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
          res.setHeader("Pragma", "no-cache");
          res.setHeader("Expires", "0");
          res.send(body);
        });
      }).on("error", (err) => {
        res.status(500).json({ error: "Failed to fetch from Google Drive: " + err.message });
      });
    }

    fetchUrl(url);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
