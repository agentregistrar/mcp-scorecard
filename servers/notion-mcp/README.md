# Notion MCP

[![MCP Policy-Readiness Grade](https://agentregistrar.dev/scorecard/badge/notion-mcp.svg)](https://agentregistrar.dev/scorecard/notion-mcp)

- **Slug:** `notion-mcp`
- **Vendor:** Notion
- **Category:** Docs and knowledge base
- **Transport:** `stdio`
- **Tested version:** `1.0.0`
- **Tested date:** 2026-12-08
- **Scoring rules:** v3.0
- **Upstream repository:** https://github.com/makenotion/notion-mcp-server
- **Interactive report:** https://agentregistrar.dev/scorecard/notion-mcp

## Summary

**Grade: C+ (66/100)**

Headline finding: 2 read tools mis-annotated destructiveHint: true

## Pillar scores

| Pillar | Points | Percent |
| :--- | :---: | :---: |
| Annotation Hygiene | 10 / 30 | 33% |
| Context Efficiency | 11 / 25 | 44% |
| Scopeability & Schema Safety | 25 / 25 | 100% |
| Auth, Transport & Operational Safety | 20 / 20 | 100% |

## Maintainer fix plan

- **Total tools/list context token footprint** (+10 pts, `ctx.total_tokens`): Raw tools/list consumes 19,057 estimated tokens across 24 tools (target <= 3,000 tokens).
  - Affected tools: `API-update-page-markdown`, `API-post-search`, `API-patch-page`, `API-post-page`, `API-query-data-source`
  - Fix: Offer scoped toolsets or feature flags to trim default tools/list size, tighten verbose descriptions, and split mega-schemas into focused tools.
- **Verified clean ToolAnnotations coverage** (+9 pts, `ann.clean_coverage`): 12/24 tools (50% effective) have verified clean annotations.
  - Affected tools: `API-patch-block-children`, `API-update-a-block`, `API-delete-a-block`, `API-patch-page`, `API-post-page`, `API-create-a-comment`, `API-update-a-data-source`, `API-create-a-data-source`, +2 more
  - Fix: Set explicit MCP ToolAnnotations (readOnlyHint and destructiveHint booleans) accurately on every tool so policy routers can separate reads from writes without guesswork.
- **Read-only tool classification accuracy** (+5 pts, `ann.read_classification`): 2 read-verb tool(s) (API-post-search, API-query-data-source) are annotated destructiveHint: true without readOnlyHint: true.
  - Affected tools: `API-post-search`, `API-query-data-source`
  - Fix: Mark read-only query/search tools with readOnlyHint: true and destructiveHint: false (overriding OpenAPI POST-verb auto-mapping).
- **Explicit write & destructiveHint classification** (+4 pts, `ann.write_destructiveness`): 0/10 write/non-read tools set explicit readOnlyHint: false and destructiveHint.
  - Affected tools: `API-patch-block-children`, `API-update-a-block`, `API-delete-a-block`, `API-patch-page`, `API-post-page`, `API-create-a-comment`, `API-update-a-data-source`, `API-create-a-data-source`, +2 more
  - Fix: Set readOnlyHint: false and an explicit destructiveHint boolean (true for delete/drop/destroy/purge/truncate/wipe) on every mutating tool.
- **Largest single tool schema size** (+3 pts, `ctx.max_single_tool`): Largest tool API-update-page-markdown consumes 1,466 tokens (target <= 500 tokens).
  - Affected tools: `API-update-page-markdown`, `API-post-search`, `API-patch-page`, `API-post-page`, `API-query-data-source`, `API-create-a-comment`, `API-update-a-block`, `API-retrieve-page-markdown`, +16 more
  - Fix: Split monolithic parameter schemas into narrower tools and remove repetitive inline enum essays from property descriptions.
- **Complete MCP ToolAnnotations metadata** (+2 pts, `ann.spec_metadata`): Populate idempotentHint or openWorldHint on at least 50% of cleanly annotated tools.
  - Affected tools: `API-get-user`, `API-get-users`, `API-get-self`, `API-post-search`, `API-get-block-children`, `API-patch-block-children`, `API-retrieve-a-block`, `API-update-a-block`, +16 more
  - Fix: Avoid setting destructiveHint: true on read-only tools and populate idempotentHint or openWorldHint on tools.
- **Total exposed tool count** (+1 pts, `ctx.tool_count`): Exposes 24 tools by default (target <= 15 tools per focused profile).
  - Fix: Support opt-in toolsets (for example --toolsets issues,comments) or pair the server with an Agent Registrar Policy Pack to filter unused tools out of tools/list.

## Lab-verified runtime quirks (not scored)

These runtime findings were observed in live lab testing and are excluded from the automated numeric grade.

- **Undashed vs. dashed UUID normalization** (`notion-uuid-aliasing`): Notion accepts 32-character compact hex IDs interchangeably with dashed UUIDs and canonicalizes them server-side. Argument filters must match both forms across page_id, block_id, and parent.page_id.
- **Page-as-block aliasing across endpoints** (`notion-page-block-aliasing`): Every Notion page is also a block. Restricting only page_id still leaves API-get-block-children(block_id), API-delete-a-block(block_id), and API-create-a-comment(parent.page_id) reachable unless all three parameter paths are scoped.
- **Soft-delete and full-page overwrite flags** (`notion-soft-delete`): Even when API-delete-a-block is blocked, callers can trash pages via API-patch-page(in_trash: true), archive via archived: true, or overwrite an entire page via API-update-page-markdown(type: replace_content).

## Operator quick-fix

- **Policy pack source:** `curated` (see [`agentregistrar.yaml`](./agentregistrar.yaml))
- **Projected context savings:** 19,057 -> 10,528 tokens (-44.8%)

```shell
npx @agentregistrar/cli targets add notion-mcp --stdio "npx -y @notionhq/notion-mcp-server" --env "NOTION_TOKEN=$NOTION_TOKEN"
```

```yaml
# Curated lab policy pack for Notion MCP (notion-docs baseline)
# Grade: B (76/100) | Projected token savings: 19,057 -> 10,528 tokens (-44.8% read+search)
version: 1
mode: monitor # verify Shadow Mode logs, then switch to "enforce"
targets:
  notion-mcp:
    name: "Notion MCP"
    transport: stdio
    command: npx
    args: ["-y", "@notionhq/notion-mcp-server"]
    env:
      NOTION_TOKEN: "$NOTION_TOKEN"
policy_rules:
  - id: notion-docs-curated
    description: "Curated Notion policy: allow searches and safe edits, block block-deletion/user enumeration, block in_trash/archived soft-deletes, and gate replace_content."
    target_slug: notion-mcp
    max_access: write
    allowed_tools:
      - API-post-search
      - API-query-data-source
      - API-get-block-children
      - API-retrieve-a-block
      - API-retrieve-a-page
      - API-retrieve-a-page-property
      - API-retrieve-a-comment
      - API-retrieve-a-data-source
      - API-retrieve-a-database
      - API-retrieve-page-markdown
      - API-patch-page
      - API-patch-block-children
      - API-update-a-block
      - API-update-page-markdown
      - API-create-a-comment
    denied_tools:
      - API-delete-a-block
      - API-move-page
      - API-update-a-data-source
      - API-create-a-data-source
      - API-get-user
      - API-get-users
    stepup_tools:
      - API-post-page
      - API-update-a-block
    argument_rules:
      - id: notion-block-trash
        tool_pattern: API-patch-page
        action: deny
        reason: "Trashing Notion pages (in_trash: true) is blocked."
        when:
          - path: in_trash
            op: eq
            value: true
      - id: notion-block-archive
        tool_pattern: "API-patch-page|API-update-a-block"
        action: deny
        reason: "Archiving Notion pages or blocks (archived: true) is blocked."
        when:
          - path: archived
            op: eq
            value: true
      - id: notion-stepup-replace-content
        tool_pattern: API-update-page-markdown
        action: stepup
        reason: "Full-page Markdown replacement requires step-up approval."
        when:
          - path: type
            op: eq
            value: replace_content
            case_insensitive: true
    rate_limits:
      max_calls_per_minute: 60
      max_writes_per_hour: 20
      max_consecutive_denies: 8
```

## Tool-by-tool audit

| Tool | Tokens | readOnlyHint | destructiveHint | Classifier | Flags |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `API-get-user` | 647 | true | unset | read | - |
| `API-get-users` | 722 | true | unset | read | - |
| `API-get-self` | 640 | true | unset | read | - |
| `API-post-search` | 1,202 | unset | true | write | missing_annotations, read_misannotated_destructive |
| `API-get-block-children` | 757 | true | unset | read | - |
| `API-patch-block-children` | 771 | unset | true | write | missing_annotations |
| `API-retrieve-a-block` | 661 | true | unset | read | - |
| `API-update-a-block` | 777 | unset | true | write | missing_annotations |
| `API-delete-a-block` | 661 | unset | true | write | missing_annotations |
| `API-retrieve-a-page` | 741 | true | unset | read | - |
| `API-patch-page` | 973 | unset | true | write | missing_annotations |
| `API-post-page` | 892 | unset | true | write | missing_annotations |
| `API-retrieve-a-page-property` | 768 | true | unset | read | - |
| `API-retrieve-a-comment` | 753 | true | unset | read | - |
| `API-create-a-comment` | 792 | unset | true | write | missing_annotations |
| `API-query-data-source` | 830 | unset | true | write | missing_annotations, read_misannotated_destructive |
| `API-retrieve-a-data-source` | 670 | true | unset | read | - |
| `API-update-a-data-source` | 775 | unset | true | write | missing_annotations |
| `API-create-a-data-source` | 739 | unset | true | write | missing_annotations |
| `API-list-data-source-templates` | 694 | true | unset | read | - |
| `API-retrieve-a-database` | 666 | true | unset | read | - |
| `API-move-page` | 683 | unset | true | write | missing_annotations |
| `API-retrieve-page-markdown` | 777 | true | unset | read | - |
| `API-update-page-markdown` | 1,466 | unset | true | write | missing_annotations |

## Reproduce and re-scan

```shell
npx @agentregistrar/cli score --stdio "npx -y @notionhq/notion-mcp-server" --env "NOTION_TOKEN=$NOTION_TOKEN"
```
