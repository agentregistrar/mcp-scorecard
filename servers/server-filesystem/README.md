# Filesystem MCP

[![MCP Policy-Readiness Grade](https://agentregistrar.dev/scorecard/badge/server-filesystem.svg)](https://agentregistrar.dev/scorecard/server-filesystem)

- **Slug:** `server-filesystem`
- **Vendor:** Anthropic / MCP Reference
- **Category:** Local utilities and filesystem
- **Transport:** `stdio`
- **Tested version:** `1.0.0`
- **Tested date:** 2026-12-08
- **Rubric version:** v1.0
- **Upstream repository:** https://github.com/modelcontextprotocol/servers
- **Interactive report:** https://agentregistrar.dev/scorecard/server-filesystem

## Summary

**Grade: A+ (98/100)**

Headline finding: Raw tools/list consumes 3,279 estimated tokens across 14 tools (target <= 3,000 tokens).

## Pillar scores

| Pillar | Points | Percent |
| :--- | :---: | :---: |
| Annotation Hygiene | 30 / 30 | 100% |
| Context Efficiency | 23 / 25 | 92% |
| Scopeability & Schema Safety | 25 / 25 | 100% |
| Auth, Transport & Operational Safety | 20 / 20 | 100% |

## Maintainer fix plan

- **Total tools/list context token footprint** (+2 pts, `ctx.total_tokens`): Raw tools/list consumes 3,279 estimated tokens across 14 tools (target <= 3,000 tokens).
  - Affected tools: `read_media_file`, `read_text_file`, `edit_file`, `search_files`, `read_multiple_files`
  - Fix: Offer scoped toolsets or feature flags to trim default tools/list size, tighten verbose descriptions, and split mega-schemas into focused tools.

## Lab-verified runtime quirks (not scored)

These runtime findings were observed in live lab testing and are excluded from the automated numeric grade.

- **Workspace path argument confinement** (`fs-path-boundary`): Read-only profiles inherit all 10 read tools and hide 4 write tools automatically. Pairing with a path not_glob argument rule blocked /etc/passwd locally in 1.4 ms vs. 5.0 ms allowed workspace reads.

## Operator quick-fix

- **Policy pack source:** `curated` (see [`agentregistrar.yaml`](./agentregistrar.yaml))
- **Projected context savings:** 3,279 -> 2,364 tokens (-27.9%)

```shell
npx @agentregistrar/cli targets add server-filesystem --stdio "npx -y @modelcontextprotocol/server-filesystem /tmp"
```

```yaml
# Curated lab policy pack for Filesystem MCP
# Grade: A+ (98/100) | Projected context savings: 3,279 -> 2,364 tokens (-27.9%, 14 -> 10 tools)
version: 1
mode: monitor # verify Shadow Mode logs, then switch to "enforce"
targets:
  server-filesystem:
    name: "Filesystem MCP"
    transport: stdio
    command: npx
    args: ["-y", "@modelcontextprotocol/server-filesystem", "/tmp"]
policy_rules:
  - id: server-filesystem-curated
    description: "Read-safe baseline for Filesystem MCP with path argument confinement to /tmp."
    target_slug: server-filesystem
    max_access: read
    allowed_tools:
      - read_file
      - read_text_file
      - read_media_file
      - read_multiple_files
      - list_directory
      - list_directory_with_sizes
      - directory_tree
      - search_files
      - get_file_info
      - list_allowed_directories
    argument_rules:
      - id: deny-outside-workspace
        tool_pattern: "*"
        action: deny
        reason: "Only paths under the configured workspace directory may be read."
        when:
          - path: path
            op: not_glob
            value: "/tmp/**"
    rate_limits:
      max_calls_per_minute: 60
      max_writes_per_hour: 20
      max_consecutive_denies: 8
```

## Tool-by-tool audit

| Tool | Tokens | readOnlyHint | destructiveHint | Classifier | Flags |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `read_file` | 195 | true | unset | read | - |
| `read_text_file` | 288 | true | unset | read | verbose_description |
| `read_media_file` | 318 | true | unset | read | - |
| `read_multiple_files` | 250 | true | unset | read | - |
| `write_file` | 201 | false | true | write | - |
| `edit_file` | 271 | false | true | write | - |
| `create_directory` | 215 | false | false | write | - |
| `list_directory` | 202 | true | unset | read | - |
| `list_directory_with_sizes` | 239 | true | unset | read | - |
| `directory_tree` | 234 | true | unset | read | - |
| `move_file` | 228 | false | true | write | - |
| `search_files` | 258 | true | unset | read | verbose_description |
| `get_file_info` | 199 | true | unset | read | - |
| `list_allowed_directories` | 181 | true | unset | read | - |

## Reproduce and re-scan

```shell
npx @agentregistrar/cli score --stdio "npx -y @modelcontextprotocol/server-filesystem /tmp"
```
