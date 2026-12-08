# ClickHouse MCP

[![MCP Policy-Readiness Grade](https://agentregistrar.dev/scorecard/badge/mcp-clickhouse.svg)](https://agentregistrar.dev/scorecard/mcp-clickhouse)

- **Slug:** `mcp-clickhouse`
- **Vendor:** ClickHouse
- **Category:** Analytics database
- **Transport:** `stdio`
- **Tested version:** `0.9.0`
- **Tested date:** 2026-12-08
- **Scoring rules:** v1.0
- **Upstream repository:** https://github.com/ClickHouse/mcp-clickhouse
- **Interactive report:** https://agentregistrar.dev/scorecard/mcp-clickhouse

## Summary

**Grade: A+ (98/100)**

Headline finding: Populate explicit destructiveHint on write tools and idempotentHint or openWorldHint on at least 50% of tools.

## Pillar scores

| Pillar | Points | Percent |
| :--- | :---: | :---: |
| Annotation Hygiene | 29 / 30 | 97% |
| Context Efficiency | 24 / 25 | 96% |
| Scopeability & Schema Safety | 25 / 25 | 100% |
| Auth, Transport & Operational Safety | 20 / 20 | 100% |

## Maintainer fix plan

- **Complete MCP ToolAnnotations metadata** (+1 pts, `ann.spec_completeness`): Populate explicit destructiveHint on write tools and idempotentHint or openWorldHint on at least 50% of tools.
  - Fix: Set destructiveHint: false explicitly on non-destructive writes, omit or set destructiveHint: false on read-only tools, and populate idempotentHint or openWorldHint.
- **Largest single tool schema size** (+1 pts, `ctx.max_single_tool`): Largest tool run_query consumes 560 tokens (target <= 500 tokens).
  - Affected tools: `run_query`
  - Fix: Split monolithic parameter schemas into narrower tools and remove repetitive inline enum essays from property descriptions.

## Lab-verified runtime quirks (not scored)

These runtime findings were observed in live lab testing and are excluded from the automated numeric grade.

- **Annotation defaults depend on CLICKHOUSE_ALLOW_WRITE_ACCESS** (`clickhouse-readonly-mode`): mcp-clickhouse@0.9.0 sets readOnlyHint: true on run_query in default readonly=1 mode, or readOnlyHint: false and destructiveHint: true when CLICKHOUSE_ALLOW_WRITE_ACCESS=true.
- **FORMAT Native append and SETTINGS code 164 under readonly=1** (`clickhouse-format-settings`): Do not end queries with FORMAT because upstream appends FORMAT Native (triggering ClickHouse error code 62), and SETTINGS clauses fail with code 164 under default readonly=1.
- **Measured ClickHouse SQL policy deny latency** (`clickhouse-lab-latency`): In live lab benchmarks against ClickHouse 26.12.1, 36 local SQL denies completed in 0.55 ms p50 (0.44-3.50 ms, 0 upstream queries verified via system.query_log) vs. 4.52 ms p50 live queries. Pair sql_policy with an argument_rule on list_tables to block system and sensitive schema enumeration; SELECT * fails closed whenever denied_columns is configured.

## Operator quick-fix

- **Policy pack source:** `curated` (see [`agentregistrar.yaml`](./agentregistrar.yaml))
- **Projected context savings:** 1,050 -> 1,050 tokens (-0%)

```shell
npx @agentregistrar/cli targets add mcp-clickhouse --stdio "uvx mcp-clickhouse" --env "CLICKHOUSE_HOST=127.0.0.1" --env "CLICKHOUSE_PORT=8123" --env "CLICKHOUSE_USER=default" --env "CLICKHOUSE_PASSWORD=$CLICKHOUSE_PASSWORD"
```

```yaml
# Curated lab policy pack for ClickHouse MCP (clickhouse-readonly)
# Grade: A+ (98/100) | SQL dialect inspection + sensitive database isolation
version: 1
mode: monitor # verify Shadow Mode logs, then switch to "enforce"
targets:
  mcp-clickhouse:
    name: "ClickHouse MCP"
    transport: stdio
    command: uvx
    args: ["mcp-clickhouse"]
    env:
      CLICKHOUSE_HOST: "$CLICKHOUSE_HOST"
      CLICKHOUSE_PORT: "$CLICKHOUSE_PORT"
      CLICKHOUSE_USER: "$CLICKHOUSE_USER"
      CLICKHOUSE_PASSWORD: "$CLICKHOUSE_PASSWORD"
policy_rules:
  - id: clickhouse-readonly-curated
    description: "Read-only ClickHouse profile with dialect guards, mandatory LIMIT, PII/secret table and column blocking, and system/sensitive database isolation."
    target_slug: mcp-clickhouse
    max_access: read
    allowed_tools:
      - list_databases
      - list_tables
      - run_query
    denied_databases: ["system", "sensitive"]
    sql_policy:
      dialect: clickhouse
      allowed_statement_classes: ["read_only"]
      denied_databases: ["system", "sensitive"]
      denied_tables: ["pii.*", "*pii*", "*secrets*", "billing.*", "system.query_log", "system.users"]
      denied_columns: ["password_hash", "ssn", "api_key", "auth_token"]
      require_limit_on_select: true
      require_where_on_write: true
      allow_multi_statement: false
      on_ambiguous: deny
    argument_rules:
      - id: clickhouse-deny-list-tables-sensitive-dbs
        tool_pattern: list_tables
        action: deny
        reason: "Listing tables in system or sensitive databases is blocked by policy."
        when:
          - path: database
            op: in
            value: ["system", "sensitive"]
            case_insensitive: true
    rate_limits:
      max_calls_per_minute: 60
      max_writes_per_hour: 1
      max_consecutive_denies: 10
```

## Tool-by-tool audit

| Tool | Tokens | readOnlyHint | destructiveHint | Classifier | Flags |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `list_databases` | 94 | true | unset | read | - |
| `list_tables` | 396 | true | unset | read | - |
| `run_query` | 560 | true | unset | read | verbose_description, sql_query_tool |

## Reproduce and re-scan

```shell
npx @agentregistrar/cli score --stdio "uvx mcp-clickhouse" --env "CLICKHOUSE_HOST=127.0.0.1" --env "CLICKHOUSE_PORT=8123" --env "CLICKHOUSE_USER=default" --env "CLICKHOUSE_PASSWORD=$CLICKHOUSE_PASSWORD"
```
