# GitMCP

[![MCP Policy-Readiness Grade](https://agentregistrar.dev/scorecard/badge/gitmcp.svg)](https://agentregistrar.dev/scorecard/gitmcp)

- **Slug:** `gitmcp`
- **Vendor:** GitMCP
- **Category:** Docs and knowledge base
- **Transport:** `http`
- **Tested version:** `1.1.0`
- **Tested date:** 2026-12-08
- **Scoring rules:** v3.0
- **Upstream repository:** https://github.com/idosal/git-mcp
- **Interactive report:** https://agentregistrar.dev/scorecard/gitmcp

## Summary

**Grade: D (51/100)**

Headline finding: Unauthenticated write tools exposed without HTTP 401

### Critical flags

- auth.oauth_prm_discovery: Exposes 4 write tool(s) without requiring authentication (no HTTP 401 challenge).

## Pillar scores

| Pillar | Points | Percent |
| :--- | :---: | :---: |
| Annotation Hygiene | 0 / 30 | 0% |
| Context Efficiency | 25 / 25 | 100% |
| Scopeability & Schema Safety | 20 / 25 | 80% |
| Auth, Transport & Operational Safety | 6 / 20 | 30% |

## Maintainer fix plan

- **OAuth 2.1 Protected Resource Metadata (RFC 9728)** (+5 pts, removes C+ cap, `auth.oauth_prm_discovery`): Exposes 4 write tool(s) without requiring authentication (no HTTP 401 challenge).
  - Fix: Return HTTP 401 with WWW-Authenticate Bearer resource_metadata on unauthenticated requests and publish /.well-known/oauth-protected-resource (RFC 9728).
- **Verified clean ToolAnnotations coverage** (+18 pts, `ann.clean_coverage`): Omits ToolAnnotations on all 4 tools, causing fail-closed routers to classify every tool as write.
  - Affected tools: `fetch_servers_documentation`, `search_servers_documentation`, `search_servers_code`, `fetch_generic_url_content`
  - Fix: Set explicit MCP ToolAnnotations (readOnlyHint and destructiveHint booleans) accurately on every tool so policy routers can separate reads from writes without guesswork.
- **Read-only tool classification accuracy** (+6 pts, `ann.read_classification`): 0/4 read-candidate tools are cleanly marked readOnlyHint: true.
  - Affected tools: `fetch_servers_documentation`, `search_servers_documentation`, `search_servers_code`, `fetch_generic_url_content`
  - Fix: Mark read-only query/search tools with readOnlyHint: true and destructiveHint: false (overriding OpenAPI POST-verb auto-mapping).
- **Workload Authorization Grant (WAG) headless auth** (+6 pts, `auth.wag_support`): Authorization server does not advertise Workload Authorization Grant (WAG) support for headless agent auth.
  - Fix: Publish urn:ietf:params:oauth:grant-type:jwt-bearer, urn:ietf:params:oauth:grant-profile:wag, and an HTTPS token_endpoint in /.well-known/oauth-authorization-server (for example via buildWagAsMetadata() from @agentregistrar/wag).
- **Explicit write & destructiveHint classification** (+4 pts, `ann.write_destructiveness`): 0/0 write/non-read tools set explicit readOnlyHint: false and destructiveHint.
  - Fix: Set readOnlyHint: false and an explicit destructiveHint boolean (true for delete/drop/destroy/purge/truncate/wipe) on every mutating tool.
- **OAuth 2.1 PKCE S256 and client registration (DCR/CIMD)** (+3 pts, `auth.oauth_modern_flow`): Authorization server metadata does not advertise PKCE S256, DCR, or SEP-991 CIMD.
  - Fix: Advertise S256 in code_challenge_methods_supported and enable Dynamic Client Registration (registration_endpoint) or SEP-991 CIMD.
- **Complete MCP ToolAnnotations metadata** (+2 pts, `ann.spec_metadata`): Populate idempotentHint or openWorldHint on at least 50% of cleanly annotated tools.
  - Affected tools: `fetch_servers_documentation`, `search_servers_documentation`, `search_servers_code`, `fetch_generic_url_content`
  - Fix: Avoid setting destructiveHint: true on read-only tools and populate idempotentHint or openWorldHint on tools.
- **Read/write separation and focused mutation tools** (+2 pts, `scope.read_write_separation`): Server exposes 4 write tools with 0 effective read-only tools.
  - Fix: Split combined save_*/upsert_*/manage_* tools into separate create and update actions, and annotate read tools so read-only profiles work without granting write access.
- **Typed inputSchema and required resource scope on writes** (+2 pts, `scope.schema_strictness`): 1 tool(s) lack type: "object" with explicit properties.
  - Affected tools: `fetch_servers_documentation`
  - Fix: Declare type: "object" with typed properties on every tool, avoid catch-all additionalProperties: true objects, and mark resource-scope keys (such as team, repo, channel_id, path, or id) as required on write tools.
- **Tool descriptions and structured title/outputSchema** (+1 pts, `scope.descriptions_and_output`): All tools have descriptions, but only 0/4 expose MCP title or outputSchema (< 50%).
  - Fix: Add concise descriptions (>= 10 chars) to every tool and expose MCP title or outputSchema metadata.

## Operator quick-fix

- **Policy pack source:** `auto-generated` (see [`agentregistrar.yaml`](./agentregistrar.yaml))
- **Projected context savings:** 444 -> 444 tokens (-0%)

```shell
npx @agentregistrar/cli targets add gitmcp https://gitmcp.io/modelcontextprotocol/servers
```

```yaml
# Auto-generated by Agent Registrar MCP Policy-Readiness Scorecard (scoring rules v1.0)
# Server: GitMCP (gitmcp) | Grade: C+ (71/100)
# Projected context savings: 444 -> 444 tokens (-0%, 4 -> 4 tools)
version: 1
mode: monitor # verify Shadow Mode logs, then switch to "enforce"
targets:
  gitmcp:
    name: "GitMCP"
    transport: http
    url: "https://gitmcp.io/modelcontextprotocol/servers"
policy_rules:
  - id: gitmcp-baseline
    description: "Guarded write baseline for GitMCP: block destructive and secret-read tools, require step-up approval for remaining writes."
    target_slug: gitmcp
    max_access: write
    rate_limits:
      max_calls_per_minute: 60
      max_writes_per_hour: 20
      max_consecutive_denies: 8
```

## Tool-by-tool audit

| Tool | Tokens | readOnlyHint | destructiveHint | Classifier | Flags |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `fetch_servers_documentation` | 73 | unset | unset | write | loose_input_schema, missing_annotations |
| `search_servers_documentation` | 108 | unset | unset | write | missing_annotations |
| `search_servers_code` | 145 | unset | unset | write | missing_annotations |
| `fetch_generic_url_content` | 118 | unset | unset | write | missing_annotations |

## Reproduce and re-scan

```shell
npx @agentregistrar/cli score https://gitmcp.io/modelcontextprotocol/servers
```
