#!/usr/bin/env node
import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
const command = args[0] ?? "help";
function option(name, fallback) {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}
const root = path.resolve(option("--directory", "skills"));
const validName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function help() {
  console.log(`Omni Skills CLI
Usage:
  node bin/omni-skills.mjs init <name> [--directory path]
  node bin/omni-skills.mjs list [--directory path]
  node bin/omni-skills.mjs validate [--directory path]
  node bin/omni-skills.mjs --help
`);
}
function parseMetadata(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const item = line.match(/^(name|description):\s*(.*?)\s*$/);
    if (item) fields[item[1]] = item[2].replace(/^["']|["']$/g, "");
  }
  return fields;
}
async function entries() {
  try { return (await readdir(root, { withFileTypes: true })).filter(x => x.isDirectory()).map(x => x.name).sort(); }
  catch (error) { if (error.code === "ENOENT") return []; throw error; }
}
async function inspect(name) {
  try {
    const source = await readFile(path.join(root, name, "SKILL.md"), "utf8");
    const metadata = parseMetadata(source);
    const errors = [];
    if (!metadata) errors.push("missing YAML front matter");
    else {
      if (!validName.test(metadata.name ?? "")) errors.push("invalid or missing name");
      if (metadata.name !== name) errors.push("metadata name must match directory name");
      if (!metadata.description?.trim()) errors.push("missing description");
      const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").trim();
      if (!body) errors.push("missing instruction body");
    }
    return { name, description: metadata?.description ?? "", errors };
  } catch (error) {
    return { name, description: "", errors: [error.code === "ENOENT" ? "missing SKILL.md" : error.message] };
  }
}
async function main() {
  if (["--help", "help", "-h"].includes(command)) return help();
  if (command === "init") {
    const name = args[1];
    if (!name || name.startsWith("--") || !validName.test(name)) throw new Error("Provide a name using lowercase letters, digits and hyphens.");
    const directory = path.join(root, name);
    await mkdir(directory, { recursive: false });
    const content = `---
name: ${name}
description: Explain when this skill should be used and what it accomplishes.
---

# ${name}

## Purpose
Describe the specific task this skill supports.

## Instructions
1. State the expected inputs.
2. Explain the steps in a clear, testable order.
3. Identify permissions and safety constraints.
4. Define the expected output and how to verify it.

## Limitations
Document unsupported cases and assumptions.
`;
    await writeFile(path.join(directory, "SKILL.md"), content, { flag: "wx" });
    console.log(`Created ${path.join(directory, "SKILL.md")}`);
    return;
  }
  if (command === "list" || command === "validate") {
    const results = await Promise.all((await entries()).map(inspect));
    if (command === "list") {
      if (!results.length) console.log("No skills found.");
      for (const item of results) console.log(`${item.name}${item.description ? " — " + item.description : ""}${item.errors.length ? " [invalid]" : ""}`);
      return;
    }
    let failed = false;
    for (const item of results) {
      console.log(`${item.errors.length ? "FAIL" : "PASS"} ${item.name}`);
      for (const issue of item.errors) console.log(`  - ${issue}`);
      failed ||= item.errors.length > 0;
    }
    if (!results.length) console.log("No skill directories found.");
    if (failed) process.exitCode = 1;
    return;
  }
  throw new Error(`Unknown command: ${command}. Run with --help.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
