# Contributing to MCP Policy-Readiness Scorecard

Contributions of new MCP server evaluations, upstream re-scans, and curated `agentregistrar.yaml` policy improvements are welcome under the Apache-2.0 license.

If you prefer not to open a pull request, use the repository issue forms instead:
- [Submit an MCP server for grading](.github/ISSUE_TEMPLATE/submit-server.yml)
- [Request a re-scan after an upstream fix](.github/ISSUE_TEMPLATE/request-rescan.yml)

---

## 3-step PR guide

### Step 1: Run the local scorer and export artifacts

Run `npx @agentregistrar/cli score` against your MCP server locally. Upstream credentials, env vars, and OAuth tokens stay on your machine; `--export-dir` strips sensitive values and writes only scrubbed artifacts.

For a local stdio server:

```shell
npx @agentregistrar/cli score --stdio "npx -y @org/mcp-server" \
  --slug org-mcp \
  --name "Org MCP" \
  --vendor "Org" \
  --category "Developer tools" \
  --repo-url "https://github.com/org/mcp-server" \
  --export-dir servers/org-mcp
```

For a remote Streamable HTTP server:

```shell
npx @agentregistrar/cli score https://mcp.example.com/mcp \
  --oauth \
  --slug example-mcp \
  --name "Example MCP" \
  --vendor "Example" \
  --category "Developer tools" \
  --repo-url "https://github.com/example/mcp" \
  --export-dir servers/example-mcp
```

This creates three required files in `servers/<slug>/`:

- `servers/<slug>/report.json` - deterministic v1.0 score report, check results, tool table, and metadata
- `servers/<slug>/agentregistrar.yaml` - Shadow Mode (`mode: monitor`) guardrail policy generated from the report
- `servers/<slug>/README.md` - human-readable summary with findings and fix steps

### Step 2: Check schema and secret scrubbing

Verify that every file under `servers/<slug>/` is free of credentials and private endpoints:

- Use `$ENV_VAR` placeholders in `agentregistrar.yaml` (never literal API keys, Bearer tokens, or passwords).
- Keep URLs free of query strings, userinfo (`user:pass@`), and private tenant identifiers.
- Pin the exact tested package version or release tag and ISO test date in `report.json`.
- Confirm `report.json` uses `rubricVersion: "1.0"` and passes all math, grade, and hard-cap checks.

Run the local validation and README generator before committing:

```shell
node scripts/validate.mjs
node scripts/render-readme.mjs
```

### Step 3: Open a pull request

Commit `servers/<slug>/` and any updated `README.md` leaderboard table, then open a pull request. CI automatically runs `node scripts/validate.mjs` on every pull request and push to `main`.

---

## Maintainer re-scan workflow

When an upstream server releases annotation fixes, schema reductions, or OAuth updates:

1. Re-run `npx @agentregistrar/cli score ... --export-dir servers/<slug>` against the new version.
2. If `servers/<slug>/report.json` marks `yamlSource: "curated"`, `--export-dir` updates `report.json` and `README.md` while preserving curated `argument_rules` in `agentregistrar.yaml` (pass `--overwrite-yaml` only when intentionally replacing a curated policy).
3. Run `node scripts/validate.mjs` and `node scripts/render-readme.mjs`, then link the upstream PR or release tag in your pull request description.
