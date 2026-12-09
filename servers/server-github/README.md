# GitHub MCP

[![MCP Policy-Readiness Grade](https://agentregistrar.dev/scorecard/badge/server-github.svg)](https://agentregistrar.dev/scorecard/server-github)

- **Slug:** `server-github`
- **Vendor:** Anthropic / MCP Reference
- **Category:** Developer tools
- **Transport:** `stdio`
- **Tested version:** `0.6.2`
- **Tested date:** 2026-12-08
- **Scoring rules:** v3.0
- **Upstream repository:** https://github.com/modelcontextprotocol/servers-archived
- **Interactive report:** https://agentregistrar.dev/scorecard/server-github

## Summary

**Grade: C (60/100)**

Headline finding: Omits ToolAnnotations on all 26 tools (fail-closed write)

## Pillar scores

| Pillar | Points | Percent |
| :--- | :---: | :---: |
| Annotation Hygiene | 0 / 30 | 0% |
| Context Efficiency | 20 / 25 | 80% |
| Scopeability & Schema Safety | 20 / 25 | 80% |
| Auth, Transport & Operational Safety | 20 / 20 | 100% |

## Maintainer fix plan

- **Verified clean ToolAnnotations coverage** (+18 pts, `ann.clean_coverage`): Omits ToolAnnotations on all 26 tools, causing fail-closed routers to classify every tool as write.
  - Affected tools: `create_or_update_file`, `search_repositories`, `create_repository`, `get_file_contents`, `push_files`, `create_issue`, `create_pull_request`, `fork_repository`, +18 more
  - Fix: Set explicit MCP ToolAnnotations (readOnlyHint and destructiveHint booleans) accurately on every tool so policy routers can separate reads from writes without guesswork.
- **Read-only tool classification accuracy** (+6 pts, `ann.read_classification`): 0/14 read-candidate tools are cleanly marked readOnlyHint: true.
  - Affected tools: `search_repositories`, `get_file_contents`, `list_commits`, `list_issues`, `search_code`, `search_issues`, `search_users`, `get_issue`, +6 more
  - Fix: Mark read-only query/search tools with readOnlyHint: true and destructiveHint: false (overriding OpenAPI POST-verb auto-mapping).
- **Explicit write & destructiveHint classification** (+4 pts, `ann.write_destructiveness`): 0/12 write/non-read tools set explicit readOnlyHint: false and destructiveHint.
  - Affected tools: `create_or_update_file`, `create_repository`, `push_files`, `create_issue`, `create_pull_request`, `fork_repository`, `create_branch`, `update_issue`, +4 more
  - Fix: Set readOnlyHint: false and an explicit destructiveHint boolean (true for delete/drop/destroy/purge/truncate/wipe) on every mutating tool.
- **Total exposed tool count** (+3 pts, `ctx.tool_count`): Exposes 26 tools by default (target <= 15 tools per focused profile).
  - Fix: Support opt-in toolsets (for example --toolsets issues,comments) or pair the server with an Agent Registrar Policy Pack to filter unused tools out of tools/list.
- **Complete MCP ToolAnnotations metadata** (+2 pts, `ann.spec_metadata`): Populate idempotentHint or openWorldHint on at least 50% of cleanly annotated tools.
  - Affected tools: `create_or_update_file`, `search_repositories`, `create_repository`, `get_file_contents`, `push_files`, `create_issue`, `create_pull_request`, `fork_repository`, +18 more
  - Fix: Avoid setting destructiveHint: true on read-only tools and populate idempotentHint or openWorldHint on tools.
- **Total tools/list context token footprint** (+2 pts, `ctx.total_tokens`): Raw tools/list consumes 3,967 estimated tokens across 26 tools (target <= 3,000 tokens).
  - Affected tools: `create_pull_request_review`, `list_pull_requests`, `create_pull_request`, `create_or_update_file`, `push_files`
  - Fix: Offer scoped toolsets or feature flags to trim default tools/list size, tighten verbose descriptions, and split mega-schemas into focused tools.
- **Parameter naming consistency across tools** (+2 pts, `scope.param_consistency`): Parameter naming drift detected across 1 concept(s): perPage vs per_page.
  - Fix: Standardize shared resource identifier keys across tools (for example use teamId or team_id consistently) so argument policies do not require duplicate rules.
- **Read/write separation and focused mutation tools** (+2 pts, `scope.read_write_separation`): Server exposes 26 write tools with 0 effective read-only tools.
  - Fix: Split combined save_*/upsert_*/manage_* tools into separate create and update actions, and annotate read tools so read-only profiles work without granting write access.
- **Tool descriptions and structured title/outputSchema** (+1 pts, `scope.descriptions_and_output`): All tools have descriptions, but only 0/26 expose MCP title or outputSchema (< 50%).
  - Fix: Add concise descriptions (>= 10 chars) to every tool and expose MCP title or outputSchema metadata.

## Operator quick-fix

- **Policy pack source:** `auto-generated` (see [`agentregistrar.yaml`](./agentregistrar.yaml))
- **Projected context savings:** 3,967 -> 3,967 tokens (-0%)

```shell
npx @agentregistrar/cli targets add server-github --stdio "npx -y @modelcontextprotocol/server-github" --env "GITHUB_PERSONAL_ACCESS_TOKEN=$GITHUB_PERSONAL_ACCESS_TOKEN"
```

```yaml
# Auto-generated by Agent Registrar MCP Policy-Readiness Scorecard (scoring rules v1.0)
# Server: GitHub MCP (server-github) | Grade: B (78/100)
# Projected context savings: 3,967 -> 3,967 tokens (-0%, 26 -> 26 tools)
version: 1
mode: monitor # verify Shadow Mode logs, then switch to "enforce"
targets:
  server-github:
    name: "GitHub MCP"
    transport: stdio
    command: npx
    args: ["-y", "@modelcontextprotocol/server-github"]
    env:
      GITHUB_PERSONAL_ACCESS_TOKEN: "$GITHUB_PERSONAL_ACCESS_TOKEN"
policy_rules:
  - id: server-github-baseline
    description: "Guarded write baseline for GitHub MCP: block destructive and secret-read tools, require step-up approval for remaining writes."
    target_slug: server-github
    max_access: write
    stepup_tools:
      - create_or_update_file
      - create_repository
      - push_files
      - create_issue
      - create_pull_request
      - fork_repository
      - create_branch
      - update_issue
      - add_issue_comment
      - create_pull_request_review
      - merge_pull_request
      - update_pull_request_branch
    rate_limits:
      max_calls_per_minute: 60
      max_writes_per_hour: 20
      max_consecutive_denies: 8
```

## Tool-by-tool audit

| Tool | Tokens | readOnlyHint | destructiveHint | Classifier | Flags |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `create_or_update_file` | 207 | unset | unset | write | missing_annotations |
| `search_repositories` | 121 | unset | unset | write | missing_annotations |
| `create_repository` | 132 | unset | unset | write | missing_annotations |
| `get_file_contents` | 140 | unset | unset | write | missing_annotations |
| `push_files` | 198 | unset | unset | write | missing_annotations |
| `create_issue` | 121 | unset | unset | write | missing_annotations |
| `create_pull_request` | 235 | unset | unset | write | missing_annotations |
| `fork_repository` | 132 | unset | unset | write | missing_annotations |
| `create_branch` | 148 | unset | unset | write | missing_annotations |
| `list_commits` | 95 | unset | unset | write | missing_annotations |
| `list_issues` | 153 | unset | unset | write | missing_annotations |
| `update_issue` | 146 | unset | unset | write | missing_annotations |
| `add_issue_comment` | 92 | unset | unset | write | missing_annotations |
| `search_code` | 97 | unset | unset | write | missing_annotations |
| `search_issues` | 153 | unset | unset | write | missing_annotations |
| `search_users` | 111 | unset | unset | write | missing_annotations |
| `get_issue` | 87 | unset | unset | write | missing_annotations |
| `get_pull_request` | 116 | unset | unset | write | missing_annotations |
| `list_pull_requests` | 255 | unset | unset | write | missing_annotations |
| `create_pull_request_review` | 409 | unset | unset | write | missing_annotations |
| `merge_pull_request` | 186 | unset | unset | write | missing_annotations |
| `get_pull_request_files` | 120 | unset | unset | write | missing_annotations |
| `get_pull_request_status` | 124 | unset | unset | write | missing_annotations |
| `update_pull_request_branch` | 153 | unset | unset | write | missing_annotations |
| `get_pull_request_comments` | 119 | unset | unset | write | missing_annotations |
| `get_pull_request_reviews` | 117 | unset | unset | write | missing_annotations |

## Reproduce and re-scan

```shell
npx @agentregistrar/cli score --stdio "npx -y @modelcontextprotocol/server-github" --env "GITHUB_PERSONAL_ACCESS_TOKEN=$GITHUB_PERSONAL_ACCESS_TOKEN"
```
