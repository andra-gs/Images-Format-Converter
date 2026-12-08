import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));
const pdfjsPackageRoot = resolve(projectRoot, "node_modules/pdfjs-dist");
const pdfjsPublicRoot = resolve(projectRoot, "public/pdfjs");

function copyPdfJsAssets() {
  mkdirSync(pdfjsPublicRoot, { recursive: true });

  for (const directory of ["cmaps", "standard_fonts", "wasm", "iccs"]) {
    const source = resolve(pdfjsPackageRoot, directory);
    const destination = resolve(pdfjsPublicRoot, directory);

    if (!existsSync(source)) continue;

    rmSync(destination, { recursive: true, force: true });
    cpSync(source, destination, { recursive: true });
  }
}

// PDF.js requests these files dynamically by filename. Copy them as static
// local assets so Vite includes them in both dev and production environments.
copyPdfJsAssets();

export default defineConfig({
  // GitHub Pages serves this project under /Images-Format-Converter/.
  // Keep the local development server rooted at /.
  base: process.env.GITHUB_ACTIONS === "true" ? "/Images-Format-Converter/" : "/",
  server: {
    host: "localhost"
  },
  worker: {
    format: "es"
  },
  build: {
    outDir: "dist",
    emptyOutDir: true
  }
});
