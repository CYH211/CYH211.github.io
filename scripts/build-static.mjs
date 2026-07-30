import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const client = path.join(dist, "client");

if (!dist.startsWith(`${root}${path.sep}`)) {
  throw new Error("Refusing to build outside the project directory.");
}

await rm(dist, { recursive: true, force: true });
await mkdir(client, { recursive: true });
await mkdir(path.join(dist, "server"), { recursive: true });

await cp(path.join(root, "assets"), path.join(client, "assets"), {
  recursive: true,
});

for (const file of ["index.html", "favicon.svg", "icons.svg"]) {
  await cp(path.join(root, file), path.join(client, file));
}

const worker = `export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
`;

await writeFile(path.join(dist, "server", "index.js"), worker);

const hostingPath = path.join(root, ".openai", "hosting.json");
try {
  const hosting = await readFile(hostingPath);
  await mkdir(path.join(dist, ".openai"), { recursive: true });
  await writeFile(path.join(dist, ".openai", "hosting.json"), hosting);
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

console.log("Static portfolio build complete.");
