import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const cli = path.resolve("bin/omni-skills.mjs");
test("init creates a skill in a selected directory", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "omni-skills-"));
  try {
    const run = spawnSync(process.execPath, [cli, "init", "hello-world", "--directory", temp], { encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
    const source = await readFile(path.join(temp, "hello-world", "SKILL.md"), "utf8");
    assert.match(source, /^---\nname: hello-world\ndescription: .+\n---/);
    assert.match(source, /## Instructions/);
  } finally { await rm(temp, { recursive: true, force: true }); }
});
test("init rejects unsafe names", () => {
  const run = spawnSync(process.execPath, [cli, "init", "../escape"], { encoding: "utf8" });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /lowercase letters/);
});
test("help exits successfully", () => {
  const run = spawnSync(process.execPath, [cli, "--help"], { encoding: "utf8" });
  assert.equal(run.status, 0);
  assert.match(run.stdout, /validate/);
});
