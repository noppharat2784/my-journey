import { copyFile, lstat, mkdir, readFile, rm } from "node:fs/promises";
import { dirname, extname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = resolve(projectRoot, "dist");

const productionRoutes = Object.freeze([
  "index.html",
  "about.html",
  "typing.html",
  "journey.html",
  "dynamics.html",
  "apply.html",
  "reflect.html",
  "types.html",
  "type-detail.html",
  "compare.html",
  "careers.html",
  "career-detail.html",
  "career-interests.html"
]);

function isInsideProject(path) {
  const pathFromRoot = relative(projectRoot, path);
  return pathFromRoot !== "" && pathFromRoot !== ".." && !pathFromRoot.startsWith(`..${sep}`) && !isAbsolute(pathFromRoot);
}

function cleanReference(reference) {
  const value = reference.trim();
  if (!value || value.startsWith("#") || value.startsWith("//") || /^[a-z][a-z0-9+.-]*:/i.test(value)) return null;
  return value.split(/[?#]/, 1)[0] || null;
}

function resolveReference(reference, sourcePath, fromProjectRoot = false) {
  const cleaned = cleanReference(reference);
  if (!cleaned) return null;
  const resolved = resolve(fromProjectRoot ? projectRoot : dirname(sourcePath), cleaned.replace(/^[/\\]+/, ""));
  if (!isInsideProject(resolved)) throw new Error(`Dependency leaves the project root: ${reference}`);
  return resolved;
}

function htmlReferences(content) {
  return [...content.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)].map((match) => match[1]);
}

function cssReferences(content) {
  return [...content.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)].map((match) => match[1]);
}

function javascriptReferences(content) {
  return [...content.matchAll(/["'`]((?:assets\/[A-Za-z0-9._/-]+|[A-Za-z0-9_-]+\.html)(?:[?#][^"'`]*)?)["'`]/g)].map((match) => match[1]);
}

async function sourceIsFile(path) {
  const status = await lstat(path);
  if (status.isSymbolicLink()) throw new Error(`Refusing to package a symbolic link: ${relative(projectRoot, path)}`);
  return status.isFile();
}

async function collectDependencies() {
  const pending = productionRoutes.map((route) => resolve(projectRoot, route));
  const collected = new Set();

  while (pending.length) {
    const sourcePath = pending.pop();
    const projectPath = relative(projectRoot, sourcePath).split(sep).join("/");
    if (collected.has(projectPath)) continue;
    if (!(await sourceIsFile(sourcePath))) throw new Error(`Required deployment file is not a file: ${projectPath}`);
    collected.add(projectPath);

    const extension = extname(sourcePath).toLowerCase();
    if (![".html", ".css", ".js"].includes(extension)) continue;
    const content = await readFile(sourcePath, "utf8");
    const references = extension === ".html"
      ? htmlReferences(content)
      : (extension === ".css" ? cssReferences(content) : javascriptReferences(content));

    for (const reference of references) {
      const dependency = resolveReference(reference, sourcePath, extension === ".js");
      if (dependency) pending.push(dependency);
    }
  }

  return [...collected].sort();
}

async function resetOutput() {
  if (relative(projectRoot, outputRoot) !== "dist") throw new Error("Unexpected deployment output path");
  try {
    const status = await lstat(outputRoot);
    if (status.isSymbolicLink()) throw new Error("Refusing to replace a symbolic-link dist directory");
    if (!status.isDirectory()) throw new Error("Refusing to replace a non-directory dist path");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  await rm(outputRoot, { recursive: true, force: true });
  await mkdir(outputRoot, { recursive: true });
}

async function build() {
  const files = await collectDependencies();
  await resetOutput();

  for (const projectPath of files) {
    const sourcePath = resolve(projectRoot, projectPath);
    const destinationPath = resolve(outputRoot, projectPath);
    await mkdir(dirname(destinationPath), { recursive: true });
    await copyFile(sourcePath, destinationPath);
  }

  console.log(`Copied ${files.length} production files to dist/.`);
  console.log(`Production HTML routes: ${productionRoutes.length}.`);
}

await build();
