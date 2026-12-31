import fs from "fs";
import path from "path";

async function exportStatic() {
  console.log("Generating static files for GitHub Pages...");

  const ssrPath = path.resolve(".output/server/_ssr/ssr.mjs");
  if (!fs.existsSync(ssrPath)) {
    throw new Error("SSR build not found! Run 'npm run build' first.");
  }

  const { default: ssr } = await import(`file://${ssrPath.replace(/\\/g, "/")}`);
  const res = await ssr.fetch(new Request("http://localhost/"));
  let html = await res.text();

  // Adjust asset paths to work relative to any base path, repo subfolder, or YouTube Playables bundle
  html = html.replace(/href="\/assets\//g, 'href="./assets/');
  html = html.replace(/src="\/assets\//g, 'src="./assets/');
  html = html.replace(/"\/assets\//g, '"./assets/');
  html = html.replace(/href="\/favicon\.ico"/g, 'href="./favicon.ico"');

  // Guarantee the YouTube Playables SDK script is loaded in <head> BEFORE any modulepreload or game code
  const ytSdkTag = '<script src="https://www.youtube.com/game_api/v1"></script>';
  html = html.replace(/<script\b[^>]*src="https:\/\/www\.youtube\.com\/game_api\/v1"[^>]*><\/script>/gi, "");
  if (html.includes("<head>")) {
    html = html.replace("<head>", `<head>${ytSdkTag}`);
  } else {
    throw new Error("Generated HTML is missing <head> tag for YouTube Playables SDK injection.");
  }

  const headCloseIdx = html.indexOf("</head>");
  const sdkIdx = html.indexOf(ytSdkTag);
  const firstGameModuleIdx = html.search(/<link[^>]+rel="modulepreload"|<script[^>]+type="module"/i);
  if (sdkIdx === -1 || sdkIdx > headCloseIdx || (firstGameModuleIdx !== -1 && sdkIdx > firstGameModuleIdx)) {
    throw new Error("YouTube Playables SDK script must appear in <head> before any game module scripts.");
  }

  const distDir = path.resolve("dist");
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
  }
  fs.mkdirSync(distDir, { recursive: true });

  // Copy assets folder from .output/public/assets to dist/assets
  const srcAssetsDir = path.resolve(".output/public/assets");
  const destAssetsDir = path.resolve(distDir, "assets");
  if (!fs.existsSync(destAssetsDir)) {
    fs.mkdirSync(destAssetsDir, { recursive: true });
  }

  const assetFiles = fs.readdirSync(srcAssetsDir);
  for (const file of assetFiles) {
    fs.copyFileSync(path.resolve(srcAssetsDir, file), path.resolve(destAssetsDir, file));
  }

  // Patch client JS bundles so TanStack Router dynamically resolves basepath on GitHub Pages subpaths
  // and asset URLs (e.g. CSS preloads in route manifests) use relative ./assets/ paths
  const jsFiles = fs.readdirSync(destAssetsDir).filter((f) => f.endsWith(".js"));
  for (const jsFile of jsFiles) {
    const fullPath = path.resolve(destAssetsDir, jsFile);
    let code = fs.readFileSync(fullPath, "utf-8");
    let changed = false;
    if (code.includes("basepath:``")) {
      code = code.replace(
        /basepath:``/g,
        'basepath:(typeof window<"u"&&/pixel-pulse-rush/i.test(window.location.pathname)?window.location.pathname.match(/^\\/[^/]+/)[0]:"")'
      );
      changed = true;
      console.log(`Patched dynamic basepath in ${jsFile}`);
    }
    const relPatched = code.replace(/(["'`])\/assets\//g, "$1./assets/");
    if (relPatched !== code) {
      code = relPatched;
      changed = true;
      console.log(`Patched relative ./assets/ paths in ${jsFile}`);
    }
    if (changed) {
      fs.writeFileSync(fullPath, code, "utf-8");
    }
  }

  // Write index.html and 404.html (for GitHub Pages SPA routing fallback)
  fs.writeFileSync(path.resolve(distDir, "index.html"), html, "utf-8");
  fs.writeFileSync(path.resolve(distDir, "404.html"), html, "utf-8");

  // Create .nojekyll so GitHub Pages doesn't ignore files or folders with underscores
  fs.writeFileSync(path.resolve(distDir, ".nojekyll"), "", "utf-8");

  // Write vercel.json and package.json to prevent Vercel preview build failures on gh-pages
  const vercelConfig = {
    $schema: "https://openapi.vercel.sh/vercel.json",
    cleanUrls: true,
    git: {
      deploymentEnabled: false,
    },
    buildCommand: "echo 'Static arcade assets ready'",
    outputDirectory: ".",
  };
  fs.writeFileSync(
    path.resolve(distDir, "vercel.json"),
    JSON.stringify(vercelConfig, null, 2),
    "utf-8"
  );

  const ghPagesPackage = {
    name: "pixel-pulse-rush-arcade-gh-pages",
    private: true,
    version: "1.0.0",
    scripts: {
      build: "echo 'Static arcade assets ready'",
    },
  };
  fs.writeFileSync(
    path.resolve(distDir, "package.json"),
    JSON.stringify(ghPagesPackage, null, 2),
    "utf-8"
  );

  // Copy favicon.ico if it exists
  const faviconPath = path.resolve(".output/public/favicon.ico");
  if (fs.existsSync(faviconPath)) {
    fs.copyFileSync(faviconPath, path.resolve(distDir, "favicon.ico"));
  }

  console.log(`Successfully generated static build in ${distDir}!`);
  console.log("Files generated:");
  fs.readdirSync(distDir).forEach((f) => console.log(` - ${f}`));
}

exportStatic().catch((err) => {
  console.error("Export static failed:", err);
  process.exit(1);
});
