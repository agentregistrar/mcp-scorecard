# PostgreSQL MCP

[![MCP Policy-Readiness Grade](https://agentregistrar.dev/scorecard/badge/server-postgres.svg)](https://agentregistrar.dev/scorecard/server-postgres)

- **Slug:** `server-postgres`
- **Vendor:** Anthropic / MCP Reference
- **Category:** Databases and data warehouses
- **Transport:** `stdio`
- **Tested version:** `0.1.0`
- **Tested date:** 2026-12-08
- **Scoring rules:** v2.0
- **Upstream repository:** https://github.com/modelcontextprotocol/servers-archived
- **Interactive report:** https://agentregistrar.dev/scorecard/server-postgres

## Summary

**Grade: C+ (66/100)**

Headline finding: Omits ToolAnnotations on all 1 tools (fail-closed write)

## Pillar scores

| Pillar | Points | Percent |
| :--- | :---: | :---: |
| Annotation Hygiene | 0 / 30 | 0% |
| Context Efficiency | 25 / 25 | 100% |
| Scopeability & Schema Safety | 21 / 25 | 84% |
| Auth, Transport & Operational Safety | 20 / 20 | 100% |

## Maintainer fix plan

- **Verified clean ToolAnnotations coverage** (+18 pts, `ann.clean_coverage`): Omits ToolAnnotations on all 1 tools, causing fail-closed routers to classify every tool as write.
  - Affected tools: `query`
  - Fix: Set explicit MCP ToolAnnotations (readOnlyHint and destructiveHint booleans) accurately on every tool so policy routers can separate reads from writes without guesswork.
- **Read-only tool classification accuracy** (+6 pts, `ann.read_classification`): 0/1 read-candidate tools are cleanly marked readOnlyHint: true.
  - Affected tools: `query`
  - Fix: Mark read-only query/search tools with readOnlyHint: true and destructiveHint: false (overriding OpenAPI POST-verb auto-mapping).
- **Explicit write & destructiveHint classification** (+4 pts, `ann.write_destructiveness`): 0/0 write/non-read tools set explicit readOnlyHint: false and destructiveHint.
  - Fix: Set readOnlyHint: false and an explicit destructiveHint boolean (true for delete/drop/destroy/purge/truncate/wipe) on every mutating tool.
- **SQL and arbitrary code execution containment** (+3 pts, `scope.unbounded_exec_tools`): Generic SQL tool (query) accepts raw SQL strings without a dedicated read-only counterpart or readOnly parameter.
  - Affected tools: `query`
  - Fix: Expose a dedicated read-only SELECT tool (or explicit readOnly boolean parameter), and pair with Agent Registrar sql_policy to enforce read-only statement classes and LIMIT guards.
- **Complete MCP ToolAnnotations metadata** (+2 pts, `ann.spec_metadata`): Populate idempotentHint or openWorldHint on at least 50% of cleanly annotated tools.
  - Affected tools: `query`
  - Fix: Avoid setting destructiveHint: true on read-only tools and populate idempotentHint or openWorldHint on tools.
- **Tool descriptions and structured title/outputSchema** (+1 pts, `scope.descriptions_and_output`): All tools have descriptions, but only 0/1 expose MCP title or outputSchema (< 50%).
  - Fix: Add concise descriptions (>= 10 chars) to every tool and expose MCP title or outputSchema metadata.

## Lab-verified runtime quirks (not scored)

These runtime findings were observed in live lab testing and are excluded from the automated numeric grade.

- **Single unannotated query tool accepts arbitrary SQL** (`postgres-sql-inspection`): Exposes a single unannotated query tool taking a raw SQL string. Tool-name allowlists alone cannot distinguish SELECT from INSERT or DROP; enforce read-only access with SQL statement-class inspection that blocks multi-statement queries and writable CTEs.

## Operator quick-fix

- **Policy pack source:** `curated` (see [`agentregistrar.yaml`](./agentregistrar.yaml))
- **Projected context savings:** 33 -> 33 tokens (-0%)

```shell
npx @agentregistrar/cli targets add server-postgres --stdio "npx -y @modelcontextprotocol/server-postgres postgresql://127.0.0.1:5432/postgres"
```

```yaml
# Curated lab policy pack for PostgreSQL MCP
# Grade: B+ (84/100) | SQL dialect inspection enabled
version: 1
mode: monitor # verify Shadow Mode logs, then switch to "enforce"
targets:
  server-postgres:
    name: "PostgreSQL MCP"
    transport: stdio
    command: npx
    args: ["-y", "@modelcontextprotocol/server-postgres", "$DATABASE_URL"]
policy_rules:
  - id: server-postgres-curated
    description: "Read-only Postgres SQL policy with mandatory LIMIT, PII/secret table and column denies, and multi-statement SQLi blocking."
    target_slug: server-postgres
    max_access: read
    allowed_tools:
      - query
    sql_policy:
      dialect: postgres
      allowed_statement_classes: ["read_only"]
      denied_tables: ["billing.*", "pii.*", "*_pii", "*_secrets", "audit_secrets"]
      denied_columns: ["password", "password_hash", "ssn", "api_key", "secret_key", "access_token", "refresh_token"]
      require_limit_on_select: true
      require_where_on_write: true
      allow_multi_statement: false
      on_ambiguous: deny
    rate_limits:
      max_calls_per_minute: 60
      max_writes_per_hour: 20
      max_consecutive_denies: 8
```

## Tool-by-tool audit

| Tool | Tokens | readOnlyHint | destructiveHint | Classifier | Flags |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `query` | 33 | unset | unset | write | sql_query_tool, unbounded_sql_tool, missing_annotations |

## Reproduce and re-scan

```shell
npx @agentregistrar/cli score --stdio "npx -y @modelcontextprotocol/server-postgres $DATABASE_URL"
```
