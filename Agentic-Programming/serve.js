import { createServer } from "node:http";
import { access, readFile } from "node:fs/promises";

const host = "127.0.0.1";
const port = Number(process.env.PORT ?? 8000);
const phaserPath = "/node_modules/phaser/dist/phaser.esm.js";
const javaScript = "text/javascript; charset=utf-8";
const assets = new Map([
  ["/index.html", "text/html; charset=utf-8"],
  ["/styles.css", "text/css; charset=utf-8"],
  ["/src/main.js", javaScript],
  ["/src/MenuScene.js", javaScript],
  ["/src/ColorFloodScene.js", javaScript],
  ["/src/DifficultySettings.js", javaScript],
  ["/src/GameResultPopup.js", javaScript],
  ["/src/GameUI.js", javaScript],
  ["/src/GameController.js", javaScript],
  ["/src/Board.js", javaScript],
  ["/src/Tile.js", javaScript],
  ["/src/FloodFill.js", javaScript],
  ["/src/MoveManager.js", javaScript],
  [phaserPath, javaScript],
]);

function assetUrl(path) {
  return new URL(`.${path}`, import.meta.url);
}

try {
  await access(assetUrl(phaserPath));
} catch {
  console.error("Phaser is missing. Run npm install before starting Color Flood.");
  process.exit(1);
}

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const [path] = request.url.split("?", 1);
  const asset = path === "/" ? "/index.html" : path;
  const contentType = assets.get(asset);

  if (!contentType) {
    response.writeHead(404).end();
    return;
  }

  try {
    const content = await readFile(assetUrl(asset));
    response.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": content.length,
    });
    response.end(request.method === "HEAD" ? undefined : content);
  } catch (error) {
    console.error(`Could not read ${asset}: ${error.message}`);
    response.writeHead(500).end();
  }
});

server.listen(port, host, () => {
  console.log(`Color Flood is running at http://${host}:${server.address().port}`);
});
