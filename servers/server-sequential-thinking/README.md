# Sequential Thinking MCP

[![MCP Policy-Readiness Grade](https://agentregistrar.dev/scorecard/badge/server-sequential-thinking.svg)](https://agentregistrar.dev/scorecard/server-sequential-thinking)

- **Slug:** `server-sequential-thinking`
- **Vendor:** Anthropic / MCP Reference
- **Category:** Local utilities and filesystem
- **Transport:** `stdio`
- **Tested version:** `1.0.0`
- **Tested date:** 2026-12-08
- **Scoring rules:** v1.0
- **Upstream repository:** https://github.com/modelcontextprotocol/servers
- **Interactive report:** https://agentregistrar.dev/scorecard/server-sequential-thinking

## Summary

**Grade: A (94/100)**

Headline finding: Largest tool sequentialthinking consumes 1,160 tokens (target <= 500 tokens).

## Pillar scores

| Pillar | Points | Percent |
| :--- | :---: | :---: |
| Annotation Hygiene | 30 / 30 | 100% |
| Context Efficiency | 21 / 25 | 84% |
| Scopeability & Schema Safety | 23 / 25 | 92% |
| Auth, Transport & Operational Safety | 20 / 20 | 100% |

## Maintainer fix plan

- **Largest single tool schema size** (+3 pts, `ctx.max_single_tool`): Largest tool sequentialthinking consumes 1,160 tokens (target <= 500 tokens).
  - Affected tools: `sequentialthinking`
  - Fix: Split monolithic parameter schemas into narrower tools and remove repetitive inline enum essays from property descriptions.
- **Typed inputSchema and required resource scope on writes** (+2 pts, `scope.schema_strictness`): 1 write tool(s) (sequentialthinking) leave resource-scope parameters optional.
  - Affected tools: `sequentialthinking`
  - Fix: Declare type: "object" with typed properties on every tool, avoid catch-all additionalProperties: true objects, and mark resource-scope keys (such as team, repo, channel_id, path, or id) as required on write tools.
- **Vendor _meta overhead and description brevity** (+1 pts, `ctx.meta_and_bloat`): Overhead detected: _meta is 0% of payload bytes; median description is 2781 chars (target < 5% _meta and <= 400 chars).
  - Affected tools: `sequentialthinking`
  - Fix: Keep tool descriptions concise (<= 400 chars median) and move bulky vendor _meta blobs out of tools/list responses.

## Lab-verified runtime quirks (not scored)

These runtime findings were observed in live lab testing and are excluded from the automated numeric grade.

- **In-memory reasoning tool marked non-read-only** (`sequential-thinking-write-default`): sequentialthinking performs pure in-memory reasoning with no external side effects, yet sets readOnlyHint: false (and earlier releases omitted ToolAnnotations entirely). Strict read-only profiles hide it unless sequentialthinking is explicitly allowlisted.

## Operator quick-fix

- **Policy pack source:** `curated` (see [`agentregistrar.yaml`](./agentregistrar.yaml))
- **Projected context savings:** 1,160 -> 1,160 tokens (-0%)

```shell
npx @agentregistrar/cli targets add server-sequential-thinking --stdio "npx -y @modelcontextprotocol/server-sequential-thinking"
```

```yaml
# Curated lab policy pack for Sequential Thinking MCP
# Grade: A (94/100) | Explicit read-only allowlist for in-memory reasoning tool
version: 1
mode: monitor # verify Shadow Mode logs, then switch to "enforce"
targets:
  server-sequential-thinking:
    name: "Sequential Thinking MCP"
    transport: stdio
    command: npx
    args: ["-y", "@modelcontextprotocol/server-sequential-thinking"]
policy_rules:
  - id: server-sequential-thinking-curated
    description: "Allow sequentialthinking in read-only profiles without granting global write access."
    target_slug: server-sequential-thinking
    max_access: read
    allowed_tools:
      - sequentialthinking
    rate_limits:
      max_calls_per_minute: 60
      max_writes_per_hour: 20
      max_consecutive_denies: 8
```

## Tool-by-tool audit

| Tool | Tokens | readOnlyHint | destructiveHint | Classifier | Flags |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `sequentialthinking` | 1,160 | false | false | write | verbose_description, optional_scope_on_write |

## Reproduce and re-scan

```shell
npx @agentregistrar/cli score --stdio "npx -y @modelcontextprotocol/server-sequential-thinking"
```
