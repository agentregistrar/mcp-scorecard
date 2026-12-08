# Slack MCP

[![MCP Policy-Readiness Grade](https://agentregistrar.dev/scorecard/badge/slack-mcp.svg)](https://agentregistrar.dev/scorecard/slack-mcp)

- **Slug:** `slack-mcp`
- **Vendor:** Anthropic / MCP Reference
- **Category:** Messaging and notifications
- **Transport:** `stdio`
- **Tested version:** `1.0.0`
- **Tested date:** 2026-12-08
- **Scoring rules:** v2.0
- **Upstream repository:** https://github.com/modelcontextprotocol/servers-archived
- **Interactive report:** https://agentregistrar.dev/scorecard/slack-mcp

## Summary

**Grade: C+ (66/100)**

Headline finding: Omits ToolAnnotations on all 8 tools (fail-closed write)

## Pillar scores

| Pillar | Points | Percent |
| :--- | :---: | :---: |
| Annotation Hygiene | 0 / 30 | 0% |
| Context Efficiency | 25 / 25 | 100% |
| Scopeability & Schema Safety | 22 / 25 | 88% |
| Auth, Transport & Operational Safety | 19 / 20 | 95% |

## Maintainer fix plan

- **Verified clean ToolAnnotations coverage** (+18 pts, `ann.clean_coverage`): Omits ToolAnnotations on all 8 tools, causing fail-closed routers to classify every tool as write.
  - Affected tools: `slack_list_channels`, `slack_post_message`, `slack_reply_to_thread`, `slack_add_reaction`, `slack_get_channel_history`, `slack_get_thread_replies`, `slack_get_users`, `slack_get_user_profile`
  - Fix: Set explicit MCP ToolAnnotations (readOnlyHint and destructiveHint booleans) accurately on every tool so policy routers can separate reads from writes without guesswork.
- **Read-only tool classification accuracy** (+6 pts, `ann.read_classification`): 0/5 read-candidate tools are cleanly marked readOnlyHint: true.
  - Affected tools: `slack_list_channels`, `slack_get_channel_history`, `slack_get_thread_replies`, `slack_get_users`, `slack_get_user_profile`
  - Fix: Mark read-only query/search tools with readOnlyHint: true and destructiveHint: false (overriding OpenAPI POST-verb auto-mapping).
- **Explicit write & destructiveHint classification** (+4 pts, `ann.write_destructiveness`): 0/3 write/non-read tools set explicit readOnlyHint: false and destructiveHint.
  - Affected tools: `slack_post_message`, `slack_reply_to_thread`, `slack_add_reaction`
  - Fix: Set readOnlyHint: false and an explicit destructiveHint boolean (true for delete/drop/destroy/purge/truncate/wipe) on every mutating tool.
- **Complete MCP ToolAnnotations metadata** (+2 pts, `ann.spec_metadata`): Populate idempotentHint or openWorldHint on at least 50% of cleanly annotated tools.
  - Affected tools: `slack_list_channels`, `slack_post_message`, `slack_reply_to_thread`, `slack_add_reaction`, `slack_get_channel_history`, `slack_get_thread_replies`, `slack_get_users`, `slack_get_user_profile`
  - Fix: Avoid setting destructiveHint: true on read-only tools and populate idempotentHint or openWorldHint on tools.
- **Read/write separation and focused mutation tools** (+2 pts, `scope.read_write_separation`): Server exposes 8 write tools with 0 effective read-only tools.
  - Fix: Split combined save_*/upsert_*/manage_* tools into separate create and update actions, and annotate read tools so read-only profiles work without granting write access.
- **Tool discovery behavior without live credentials** (+1 pts, `ops.unauthenticated_listing`): Server requires live upstream credentials before listing tools (clean error).
  - Fix: Allow static tools/list inspection without live upstream tokens so policy tooling can audit schemas in CI.
- **Tool descriptions and structured title/outputSchema** (+1 pts, `scope.descriptions_and_output`): All tools have descriptions, but only 0/8 expose MCP title or outputSchema (< 50%).
  - Fix: Add concise descriptions (>= 10 chars) to every tool and expose MCP title or outputSchema metadata.

## Lab-verified runtime quirks (not scored)

These runtime findings were observed in live lab testing and are excluded from the automated numeric grade.

- **Archived upstream package with omitted annotations** (`slack-deprecated-npm`): @modelcontextprotocol/server-slack is archived upstream and deprecated on npm, and omits ToolAnnotations on all 8 tools (causing strict fail-closed proxies to treat every tool as a write).
- **Opaque channel_id values and workspace defaults** (`slack-opaque-channel-id`): Tools require opaque channel IDs (such as C0CQ6KN7QUD) rather than human #channel names, and newer Slack workspaces default to #all-<workspace> instead of #general. Channel restrictions must match channel_id rather than channel names.

## Operator quick-fix

- **Policy pack source:** `curated` (see [`agentregistrar.yaml`](./agentregistrar.yaml))
- **Projected context savings:** 780 -> 780 tokens (-0%)

```shell
npx @agentregistrar/cli targets add slack-mcp --stdio "npx -y @modelcontextprotocol/server-slack" --env "SLACK_BOT_TOKEN=$SLACK_BOT_TOKEN" --env "SLACK_TEAM_ID=$SLACK_TEAM_ID"
```

```yaml
# Curated lab policy pack for Slack MCP (@modelcontextprotocol/server-slack)
# Grade: B+ (84/100) | Projected context savings: 780 -> 518 tokens (-33.6%, 8 -> 5 tools)
version: 1
mode: monitor # verify Shadow Mode logs, then switch to "enforce"
targets:
  slack-mcp:
    name: "Slack MCP"
    transport: stdio
    command: npx
    args: ["-y", "@modelcontextprotocol/server-slack"]
    env:
      SLACK_BOT_TOKEN: "$SLACK_BOT_TOKEN"
      SLACK_TEAM_ID: "$SLACK_TEAM_ID"
policy_rules:
  - id: slack-official-curated
    description: "Curated Slack policy: allow 5 read/post tools, scope posts to approved channel IDs, and protect #agent-approvals."
    target_slug: slack-mcp
    max_access: write
    allowed_tools:
      - slack_list_channels
      - slack_get_channel_history
      - slack_get_thread_replies
      - slack_post_message
      - slack_reply_to_thread
    stepup_tools:
      - slack_post_message
      - slack_reply_to_thread
    argument_rules:
      - id: slack-protect-approvals-channel
        tool_pattern: "slack_*"
        action: deny
        reason: "Agents cannot read or post in #agent-approvals."
        when:
          - path: channel_id
            op: eq
            value: "C07APPROVALS"
    rate_limits:
      max_calls_per_minute: 60
      max_writes_per_hour: 20
      max_consecutive_denies: 8
```

## Tool-by-tool audit

| Tool | Tokens | readOnlyHint | destructiveHint | Classifier | Flags |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `slack_list_channels` | 91 | unset | unset | write | missing_annotations |
| `slack_post_message` | 78 | unset | unset | write | missing_annotations |
| `slack_reply_to_thread` | 142 | unset | unset | write | missing_annotations |
| `slack_add_reaction` | 111 | unset | unset | write | missing_annotations |
| `slack_get_channel_history` | 82 | unset | unset | write | missing_annotations |
| `slack_get_thread_replies` | 125 | unset | unset | write | missing_annotations |
| `slack_get_users` | 92 | unset | unset | write | missing_annotations |
| `slack_get_user_profile` | 59 | unset | unset | write | missing_annotations |

## Reproduce and re-scan

```shell
npx @agentregistrar/cli score --stdio "npx -y @modelcontextprotocol/server-slack" --env "SLACK_BOT_TOKEN=$SLACK_BOT_TOKEN" --env "SLACK_TEAM_ID=$SLACK_TEAM_ID"
```
