# MCP Policy-Readiness Scorecard Rubric (v3.0)

`RUBRIC_VERSION = "3.0"` | License: Apache-2.0

This rubric defines the deterministic scoring rules used by `@agentregistrar/shared/mcp-score`, `npx @agentregistrar/cli score`, PR validation in this repository, and [agentregistrar.dev/scorecard](https://agentregistrar.dev/scorecard). Every point awarded or deducted is reproducible from `tools/list` schema output and transport probe metadata, with no LLM judgment or subjective grading.

## 1. Execution modes (Full vs. Static Schema)

Total score is `0-100`, mapped to a letter grade (`A+` through `F`) across four pillars.

- **Full Mode (100 pts):** Used when both `tools/list` output and live transport/auth probe metadata are available (`npx @agentregistrar/cli score <url|--stdio>` and repository reports). All four pillars (`30 + 25 + 25 + 20 = 100`) are scored.
- **Static Schema Mode (80 pts normalized to 100):** Used when only `tools/list` JSON is provided (`npx @agentregistrar/cli score --input tools-list.json` or the browser JSON grader). Pillars 1-3 (`80` pts max) are scaled linearly:

```text
score = Math.round((rawStaticPoints / 80) * 100)
```

In Static Schema Mode, `report.json` sets `mode: "static_schema"` and marks Pillar 4 as `"Not evaluated (run npx @agentregistrar/cli score for Auth & Transport checks)"`.

---

## 2. Pillar 1: Annotation hygiene (30 pts)

Every tool is classified into a single mutually exclusive bucket (`secret_lie`, `write_lie`, `read_dest_bug`, `read_ro_false`, `unannotated`, `destructive_lie`, or `clean`). A smooth read-separation factor (`phi_sep = 0.5 + 0.5 * min(1, rho_R / 0.5)`) prevents blanket `readOnlyHint: false` spam while keeping legitimate write-only servers at full credit. Zero annotated tools always yields `0/30`.

### Earned checks (30 pts max)

| Check ID | Max pts | Deterministic rule | Severity on fail |
| :--- | :---: | :--- | :--- |
| `ann.clean_coverage` | 18 | `Math.round(18 * r_eff)`, where `r_eff = ((N_clean + 0.5 * rho_R * k_rf) * phi_sep) / N`. Unannotated tools, security lies, OpenAPI bugs, and blanket-`false` reads earn `0` clean credit. | `fail` if `< 0.5`, `warn` if `< 1.0` |
| `ann.read_classification` | 6 | `Math.max(0, Math.round(6 * rho_R - 2 * k_rd))` across read-candidate tools (or `Math.round(6 * r_eff)` if the server has 0 read candidates). Catches OpenAPI POST-verb `destructiveHint: true` mismatches and read tools marked `readOnlyHint: false`. | `warn` / `fail` |
| `ann.write_destructiveness` | 4 | `Math.max(0, Math.round(4 * w_dest_ratio) - 2 * k_dest_lie)` across write/non-read tools (requires explicit `readOnlyHint: false` + `destructiveHint`, and penalizes irreversible `delete`/`drop`/`destroy`/`purge`/`truncate`/`wipe` tools marked `destructiveHint: false`). | `warn` / `fail` |
| `ann.spec_metadata` | 2 | `2 pts` if `r_eff > 0`, no read-only tool redundantly sets `destructiveHint: true`, and `>= 50%` of clean tools (scaled by `phi_sep`) set `idempotentHint` or `openWorldHint`; `1 pt` if `r_eff >= 0.8`. | `info` / `warn` |

### Security gates (`pointsMax = 0`, deducted from earned total)

| Check ID | Deduction | Deterministic rule | Severity on fail |
| :--- | :---: | :--- | :--- |
| `ann.secret_read_safety` | `-8` to `-12` | Zero tools matching `SECRET_READ_HEURISTIC_PATTERN` (including `envs`, `connection_string`, `dsn`, excluding scanner/deployment-env nouns) are annotated `readOnlyHint: true`. Deducts `min(12, 8 + 2 * (k_sec - 1))` pts and sets a `critical` flag (`C+` cap). | `critical` |
| `ann.write_misannotated_readonly` | `-4` or `-8` to `-12` | Mutating tools annotated `readOnlyHint: true` (and forced to fail-closed `write` across Pillars 3–4). Isolated single soft-write verb (`< 10%` of tools): `-4 pts` (`fail`). Hard-destructive verb (`delete`, `drop`, `mutate`, `exec`, etc.), `>= 2` tools, or `>= 10%` of tools: `-min(12, 8 + 2 * (k_wr - 1))` pts + `critical` flag (`C+` cap). | `fail` / `critical` |

---

## 3. Pillar 2: Context efficiency (25 pts)

Token estimation matches `agentregistrar scan`:

```text
estimateToolTokens(tool) = Math.max(1, Math.ceil(JSON.stringify(tool).length / 4))
```

| Check ID | Max pts | Deterministic rule | Severity on fail |
| :--- | :---: | :--- | :--- |
| `ctx.total_tokens` | 12 | Piecewise score on total raw `tools/list` schema tokens: `<= 3,000` = `12`; `3,001-6,000` = `10`; `6,001-10,000` = `7`; `10,001-15,000` = `4`; `15,001-25,000` = `2`; `> 25,000` = `0` (`fail`, no critical cap). | `warn` / `fail` |
| `ctx.max_single_tool` | 5 | Largest individual tool schema token count: `<= 500` = `5`; `501-1,000` = `4`; `1,001-1,500` = `2`; `> 1,500` = `0`. | `warn` / `fail` |
| `ctx.tool_count` | 5 | Total exposed tools: `<= 15` = `5`; `16-25` = `4`; `26-40` = `2`; `> 40` = `0`. | `warn` / `fail` |
| `ctx.meta_and_bloat` | 3 | `1.5 pts` if raw vendor `_meta` fields contribute `< 5%` of serialized bytes; `1.5 pts` if median tool description length is `<= 400` characters. Rounded to an integer (`0-3`). | `warn` |

---

## 4. Pillar 3: Scopeability and schema safety (25 pts)

| Check ID | Max pts | Deterministic rule | Severity on fail |
| :--- | :---: | :--- | :--- |
| `scope.read_write_separation` | 7 | Detects combined upsert/god-tools (`save_*`, `upsert_*`, `manage_*`, `*_action`, or single write tools with `>= 15` input properties lacking create/update separation). Deduct `2 pts` per god/upsert tool (floor `0`). If the server has `>= 2` tools and exposes read-candidate tools with `0` effective read-only tools, deduct `2 pts`. | `warn` / `fail` |
| `scope.unbounded_exec_tools` | 6 | Matches `SQL_TOOL_NAME_PATTERN` (`run_query`, `query`, `execute_sql`, `sql_query`, `run_sql`, `exec_sql`, `db_query`, `execute_query`, `sql`) and shell/code-exec patterns (`run_command`, `exec_shell`, `bash`, `eval`, `run_script`, `execute_code`). No raw exec/SQL tool, or SQL tool with a dedicated read-only counterpart or explicit `readOnly` parameter = `6/6`. Generic single SQL tool with a string `sql` argument and no read-only separation = `3/6` (`warn`). Arbitrary shell/code execution tool without a narrow allowlist enum = `1/6` (`fail`). | `warn` / `fail` |
| `scope.schema_strictness` | 6 | Inspects `inputSchema` across all tools: `2 pts` if every tool has `type: "object"` with explicit `properties`; `2 pts` if `< 10%` of properties are untyped (no `type`, `anyOf`, `oneOf`, `enum`, or `$ref`) or freeform catch-all objects (`additionalProperties: true` with no properties); `2 pts` if write/destructive tools with resource-scope properties (`*id*`, `team*`, `channel*`, `repo*`, `path*`, `table*`, `database*`) declare at least one resource-scope parameter in `required`. | `warn` / `fail` |
| `scope.param_consistency` | 3 | Detects naming drift across tools in the same server for the same concept (for example `team` vs. `teamId` vs. `team_id`, `channel` vs. `channel_id`, `page_id` vs. `pageId`). `3` if consistent, `1` if `1-2` drifting families, `0` if `>= 3`. | `warn` |
| `scope.descriptions_and_output` | 3 | `2 pts` if `100%` of tools have a non-empty `description` (`>= 10` chars); `1 pt` if `>= 50%` of tools expose MCP `title` or structured `outputSchema`. | `info` / `warn` |

---

## 5. Pillar 4: Auth, transport, and operational safety (20 pts - Full Mode only)

### Variant A: Remote HTTP (`transport: "http"`)

| Check ID | Max pts | Deterministic rule | Severity on fail |
| :--- | :---: | :--- | :--- |
| `auth.https_transport` | 4 | Uses `https://` (`localhost` and `127.0.0.1` exempt with `info`). Non-local `http://` scores `0/4` and sets a `critical` flag. | `critical` |
| `auth.oauth_prm_discovery` | 5 | Probes `/.well-known/oauth-protected-resource` (RFC 9728) and unauthenticated `401` `WWW-Authenticate`: valid RFC 9728 PRM + clean `401` `resource_metadata` (or intentional public read-only server with 0 write tools) = `5/5`; PRM + `401` omitting `resource_metadata` = `4/5` (`warn`); clean `401` without RFC 9728 PRM (Bearer-only) = `2/5` (`warn`); unauthenticated write tools exposed without `401` = `0/5` + `critical` flag. | `warn` / `critical` |
| `auth.wag_support` | 6 | Highest-weighted Pillar 4 check. From authorization server metadata (`.well-known/oauth-authorization-server` or OIDC discovery): `6/6` if the server advertises headless Workload Authorization Grants (`urn:ietf:params:oauth:grant-type:jwt-bearer` + `urn:ietf:params:oauth:grant-profile:wag` + valid HTTPS `token_endpoint`), or is an intentional public read-only server (`N/A-pass`); `2/6` (`warn`) if `jwt-bearer` is advertised without `urn:ietf:params:oauth:grant-profile:wag` or a valid HTTPS `token_endpoint`; `0/6` (`warn`) otherwise. | `warn` |
| `auth.oauth_modern_flow` | 3 | Browser OAuth 2.1 fallback: `3/3` for headless WAG-capable servers or public read-only servers; otherwise `2 pts` for PKCE `S256` (`code_challenge_methods_supported`) plus `1 pt` for DCR (`registration_endpoint`) or SEP-991 CIMD (`client_id_metadata_document_supported`). | `info` / `warn` |
| `auth.introspect_latency` | 2 | Connect + `tools/list` latency: `< 2,000 ms` = `2`; `2,000-5,000 ms` = `1`; `> 5,000 ms` = `0`. | `warn` |

### Variant B: Local Stdio (`transport: "stdio"`)

| Check ID | Max pts | Deterministic rule | Severity on fail |
| :--- | :---: | :--- | :--- |
| `ops.cold_start_latency` | 8 | Cold-start connect + `tools/list`: `<= 2,500 ms` = `8`; `2,501-5,000 ms` = `6`; `5,001-10,000 ms` = `3`; `> 10,000 ms` = `0`. | `warn` / `fail` |
| `ops.secret_env_hygiene` | 6 | Zero secret-like flags (`--token`, `--api-key`, `--password`, `--secret`, or raw `sk-` / `ghp_` / `xoxb-` values) in CLI `args` (secrets must pass via `env`, not process `argv`). Any violation scores `0/6` and sets a `critical` flag. | `critical` |
| `ops.unauthenticated_listing` | 3 | `3/3` if `tools/list` succeeds cleanly without live upstream credentials; `2/3` if it requires real credentials cleanly; `0/3` if it hangs or crashes. | `info` |
| `ops.clean_shutdown` | 3 | Process terminates cleanly within `2,000 ms` of transport close. | `warn` |

---

## 6. Letter grade scale and hard-cap rule

| Score | Grade | Obsidian accent | Notes |
| :---: | :---: | :--- | :--- |
| `95-100` | `A+` | `#3ee082` | Requires 0 critical flags |
| `90-94` | `A` | `#3ee082` | Requires 0 critical flags |
| `85-89` | `A-` | `#3ee082` | - |
| `80-84` | `B+` | `#7dd3fc` | - |
| `75-79` | `B` | `#7dd3fc` | - |
| `70-74` | `B-` | `#7dd3fc` | - |
| `65-69` | `C+` | `#fbbf24` | Hard-cap ceiling when any critical flag fails |
| `60-64` | `C` | `#fbbf24` | - |
| `55-59` | `C-` | `#fbbf24` | - |
| `45-54` | `D` | `#f87171` | - |
| `0-44` | `F` | `#f87171` | - |

### Hard-cap rule

Any failing `critical` check caps the letter grade at `C+` even if the numeric score exceeds `69`, and records the explicit cap reason in `report.json` and the rendered summary.

---

## 7. Lab field notes separation

Runtime behavioral findings discovered during live lab testing (for example, undashed vs. dashed UUID canonicalization, soft-delete flags such as `in_trash: true`, optional scope fields on upsert tools, or Block Kit spoofing vectors) are stored under `labFieldNotes[]` in `report.json`. They render under a separate **Lab-verified runtime quirks (not scored)** section and never alter the deterministic numeric score.

---

## 8. Auto-generated `.agentregistrar.yaml` rules

Every scored server generates a valid `.agentregistrar.yaml` policy configuration via `generateAgentRegistrarYaml()` following the strict `agentregistrar` local policy schema:

1. **Top-level layout:** Always emits `version: 1`, `mode: monitor` (Shadow Mode default with a reminder to verify logs before switching to `enforce`), `targets:`, and top-level `policy_rules:` (policy fields are never nested under `targets.<slug>:`).
2. **Sanitized target entry (`targets.<slug>`):**
   - For `http`: strips query strings, userinfo, and fragments from the URL, and emits a header template (`Authorization: "Bearer $<UPPER_SLUG>_API_KEY"`) only when auth is required.
   - For `stdio`: emits `command`, `args` (with any secret-like argument values replaced by `$<UPPER_SLUG>_TOKEN`), and `env` keys mapped strictly to `"$<ENV_KEY>"` placeholders with zero literal secrets.
3. **Automatic `policy_rules:` posture:**
   - If the server exposes cleanly annotated read tools or mis-annotated read-verb tools (`ann.read_misannotated_destructive`), emits a read-safe baseline (`max_access: read`) with `allowed_tools` explicitly listing safe read tools plus mis-annotated read-verb tools, and `denied_tools` blocking all `ann.secret_read_safety` and `ann.write_misannotated_readonly` tools.
   - If the server has zero annotated read tools and exposes write tools, emits `max_access: write` with `denied_tools` blocking secret-read and destructive tools (`delete_*`, `drop_*`, `remove_*`, etc.) and `stepup_tools` gating remaining mutating tools behind step-up approval.
4. **Automatic `sql_policy` and `rate_limits`:**
   - Whenever `scope.unbounded_exec_tools` detects a SQL query tool, emits a read-only `sql_policy` block (`allowed_statement_classes: ["read_only"]`, `denied_tables`, `denied_columns`, `require_limit_on_select: true`, `allow_multi_statement: false`, `on_ambiguous: deny`).
   - Always emits a loop circuit breaker under `rate_limits` (`max_calls_per_minute: 60`, `max_writes_per_hour: 20`, `max_consecutive_denies: 8`).
5. **Curated lab overrides (`yamlSource: "curated"`):**
   - Featured servers with hand-crafted `argument_rules` record `yamlSource: "curated"` in `report.json`. Re-running `npx @agentregistrar/cli score --export-dir servers/<slug>` updates `report.json` and `README.md` while preserving the curated `agentregistrar.yaml` unless `--overwrite-yaml` is passed.
