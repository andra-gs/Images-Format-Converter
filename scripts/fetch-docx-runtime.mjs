import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = resolve(ROOT, "public");
const TARGET_DIR = resolve(PUBLIC_DIR, "docx-runtime");
const STAGING_DIR = resolve(PUBLIC_DIR, ".docx-runtime-v0.2.0.tmp");
const VERSION = "v0.2.0";
const TAG_COMMIT = "f01a1827a39d4d9edede31a3512b9c9151ca31b9";
const RAW_BASE = `https://raw.githubusercontent.com/eze-paz/libreoffice-wasm/${VERSION}`;
const RELEASE_BASE = `https://github.com/eze-paz/libreoffice-wasm/releases/download/${VERSION}`;

const sourceFiles = [
  "engine.html",
  "coop.js",
  "libreoffice.js",
  "LICENSE",
  "licenses/LibreOffice-LICENSE.txt",
  "licenses/LibreOffice-NOTICE.txt"
];

const binaryAssets = [
  {
    compressed: "soffice.js.gz",
    output: "soffice.js",
    sha256: "edac977a054d0368bcb888dde14dd0316dd7b3239b893f1477996d8f44ea1fb6"
  },
  {
    compressed: "soffice.wasm.gz",
    output: "soffice.wasm",
    sha256: "e1c64d5c9b6064165c5db990f4ec7906c33808dab7e1e54a77e1f77d7f4b91d4"
  },
  {
    compressed: "soffice.data.gz",
    output: "soffice.data",
    sha256: "853808776c063a5a9d3268edeef8b935c2e8642cb1b39f69136b1c75f72876eb"
  },
  {
    compressed: "soffice.data.js.metadata.gz",
    output: "soffice.data.js.metadata",
    sha256: "3fd87295c32661396afe619810b604761520c1c56061f7a90d1690546c587c30"
  }
];

async function fetchBytes(url) {
  const response = await fetch(url, { redirect: "follow" });
  if (!response.ok) {
    throw new Error(`Download failed (${response.status}): ${url}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

async function downloadText(url, destination) {
  const response = await fetch(url, { redirect: "follow" });
  if (!response.ok) {
    throw new Error(`Download failed (${response.status}): ${url}`);
  }
  await writeFile(destination, await response.text(), "utf8");
}

async function main() {
  await rm(STAGING_DIR, { recursive: true, force: true });
  await mkdir(STAGING_DIR, { recursive: true });

  try {
    for (const path of sourceFiles) {
      const destination = resolve(STAGING_DIR, path);
      await mkdir(dirname(destination), { recursive: true });
      await downloadText(`${RAW_BASE}/${path}`, destination);
      console.log(`Downloaded source: ${path}`);
    }

    const binDir = resolve(STAGING_DIR, "bin");
    await mkdir(binDir, { recursive: true });

    for (const asset of binaryAssets) {
      const compressed = await fetchBytes(`${RELEASE_BASE}/${asset.compressed}`);
      const actualHash = createHash("sha256").update(compressed).digest("hex");
      if (actualHash !== asset.sha256) {
        throw new Error(
          `SHA-256 mismatch for ${asset.compressed}. Expected ${asset.sha256}, received ${actualHash}.`
        );
      }

      const output = gunzipSync(compressed);
      await writeFile(resolve(binDir, asset.output), output);
      console.log(
        `Verified and extracted ${asset.compressed} (${compressed.length.toLocaleString()} compressed bytes).`
      );
    }

    await downloadText(`${RELEASE_BASE}/SHA256SUMS`, resolve(STAGING_DIR, "SHA256SUMS"));
    await writeFile(
      resolve(STAGING_DIR, "UPSTREAM_VERSION.json"),
      JSON.stringify({
        repository: "https://github.com/eze-paz/libreoffice-wasm",
        version: VERSION,
        tagCommit: TAG_COMMIT,
        libreOfficeCoreCommit: "7528c0d406012e10c6ce34c3f24bf277302ec695",
        emscripten: "4.0.10",
        runtimeAssetsVerified: binaryAssets.map(({ compressed, output, sha256 }) => ({
          compressed,
          output,
          sha256
        }))
      }, null, 2) + "\n",
      "utf8"
    );

    await rm(TARGET_DIR, { recursive: true, force: true });
    await rename(STAGING_DIR, TARGET_DIR);
    console.log(`LibreOffice WASM ${VERSION} is ready in public/docx-runtime/.`);
    console.log("The runtime is ignored by Git and is not part of the production app entry point.");
  } catch (error) {
    await rm(STAGING_DIR, { recursive: true, force: true });
    throw error;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
