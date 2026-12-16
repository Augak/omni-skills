![OMNI SKILLS project banner](docs/presentation-banner.svg)

> A small CLI for working with skill directories.

**Technology:** Node.js • Agent skills.

---

# Omni Skills

Omni Skills is a small, open specification and command-line utility for organizing portable agent skills in a predictable folder structure.

A skill is a directory containing a human-readable `SKILL.md`, optional references and optional scripts. The core format does not require a particular AI provider, runtime, editor or hosted service.

## Current scope

- A documented, minimal skill directory format.
- A dependency-free Node.js CLI for initializing, listing and validating skill directories.
- Portable Markdown instructions and optional supporting files.
- Explicit guidance for safe, auditable tool use.

This is an early implementation, not a claim of compatibility with every agent platform. Platform-specific adapters remain separate work.

## Requirements

Node.js 18 or newer. No third-party runtime dependencies.

## Install and use

```sh
git clone https://github.com/Augak/omni-skills.git
cd omni-skills
node bin/omni-skills.mjs --help
```

Initialize a skill:

```sh
node bin/omni-skills.mjs init greeting
```

By default this creates `skills/greeting/SKILL.md`. Choose another directory with `--directory`:

```sh
node bin/omni-skills.mjs init greeting --directory ./my-skills
```

List and validate:

```sh
node bin/omni-skills.mjs list
node bin/omni-skills.mjs validate
npm test
```

## Format

```text
skills/
  skill-name/
    SKILL.md
    references/       # optional
    scripts/          # optional
```

Required `SKILL.md` metadata:

```yaml
---
name: skill-name
description: A concise explanation of when this skill should be used.
---

# Skill instructions

Describe the task, constraints, steps and expected output.
```

Names use lowercase letters, digits and hyphens. The directory name and metadata name must match. The description must be a single non-empty line. Keep instructions specific, testable and provider-neutral.

## Design principles

1. Human-readable Markdown is the source of truth.
2. Scripts are optional and must be invoked deliberately by the host.
3. Document required permissions; use least privilege.
4. Keep the core format provider-neutral.
5. Document platform compatibility honestly.

## Security

Treat skill files and referenced content as untrusted input. Review instructions before enabling a skill. Never store credentials, access tokens, private keys or personal data in a skill directory. The CLI validates structure only; it does not certify a skill as safe.

## Roadmap

- [x] Initial format and directory convention.
- [x] Dependency-free init, list and validate commands.
- [x] Automated tests for core CLI behaviour.
- [ ] JSON output for automation.
- [ ] Platform adapters with compatibility tests.
- [ ] Signed release artifacts and a published format version.

## Contributing

Keep changes small and explain compatibility impact. Add tests for CLI behaviour and update the specification when changing the file format.

## Maintainer

Kastine Augak — https://augak.github.io/kastineaugak.github.io/
