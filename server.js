const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const { createServer } = require("http");
const { parse } = require("url");

const dev = process.env.NODE_ENV === "development";
const hostname = process.env.HOSTNAME || "0.0.0.0";
const port = parseInt(process.env.PORT || "3000", 10);

// Auto-install dependencies if node_modules/next is missing
if (!fs.existsSync(path.join(__dirname, "node_modules", "next"))) {
  console.log("> node_modules/next missing — running npm install...");
  execSync("npm install --no-audit --no-fund", {
    stdio: "inherit",
    cwd: __dirname,
  });
}

const next = require("next");

const app = next({
  dev,
  dir: __dirname,
  hostname,
  port,
});
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer(async (req, res) => {
      try {
        const parsedUrl = parse(req.url || "/", true);
        await handle(req, res, parsedUrl);
      } catch (err) {
        console.error("Error occurred handling", req.url, err);
        res.statusCode = 500;
        res.end("Internal Server Error");
      }
    }).listen(port, hostname, (err) => {
      if (err) throw err;
      console.log(`> Server ready on http://${hostname}:${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start Next.js server:", err);
    process.exit(1);
  });
