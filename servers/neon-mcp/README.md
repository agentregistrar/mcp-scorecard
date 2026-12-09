# Neon MCP

[![MCP Policy-Readiness Grade](https://agentregistrar.dev/scorecard/badge/neon-mcp.svg)](https://agentregistrar.dev/scorecard/neon-mcp)

- **Slug:** `neon-mcp`
- **Vendor:** Neon
- **Category:** Databases and data warehouses
- **Transport:** `http`
- **Tested version:** `2.0.0`
- **Tested date:** 2026-12-08
- **Scoring rules:** v3.0
- **Upstream repository:** https://github.com/neondatabase/mcp-server-neon
- **Interactive report:** https://agentregistrar.dev/scorecard/neon-mcp

## Summary

**Grade: D (52/100)**

Headline finding: 3 secret-read tools marked readOnlyHint: true

### Critical flags

- ann.secret_read_safety: get_connection_string, list_credentials, get_realtime_secret marked readOnlyHint: true despite matching secret/env read heuristics (-12 pts, C+ cap).

## Pillar scores

| Pillar | Points | Percent |
| :--- | :---: | :---: |
| Annotation Hygiene | 15 / 30 | 50% |
| Context Efficiency | 3 / 25 | 12% |
| Scopeability & Schema Safety | 20 / 25 | 80% |
| Auth, Transport & Operational Safety | 14 / 20 | 70% |

## Maintainer fix plan

- **Secret/environment read tool safety** (+12 pts penalty removed, removes C+ cap, `ann.secret_read_safety`): get_connection_string, list_credentials, get_realtime_secret marked readOnlyHint: true despite matching secret/env read heuristics (-12 pts, C+ cap).
  - Affected tools: `get_connection_string`, `list_credentials`, `get_realtime_secret`
  - Fix: Set readOnlyHint: false (or remove the tool from default exposure) on any tool that reads environment variables, credentials, tokens, or private keys so read-only agent profiles cannot exfiltrate host secrets.
- **Total tools/list context token footprint** (+12 pts, `ctx.total_tokens`): Extreme context tax: 44,714 estimated tokens across 143 tools (exceeds 25,000-token threshold).
  - Affected tools: `create_project`, `update_project`, `query_logs`, `create_postgres_endpoint`, `create_trigger`
  - Fix: Offer scoped toolsets or feature flags to trim default tools/list size, tighten verbose descriptions, and split mega-schemas into focused tools.
- **Workload Authorization Grant (WAG) headless auth** (+6 pts, `auth.wag_support`): Authorization server does not advertise Workload Authorization Grant (WAG) support for headless agent auth.
  - Fix: Publish urn:ietf:params:oauth:grant-type:jwt-bearer, urn:ietf:params:oauth:grant-profile:wag, and an HTTPS token_endpoint in /.well-known/oauth-authorization-server (for example via buildWagAsMetadata() from @agentregistrar/wag).
- **Largest single tool schema size** (+5 pts, `ctx.max_single_tool`): Largest tool create_project consumes 1,721 tokens (target <= 500 tokens).
  - Affected tools: `create_project`, `update_project`, `query_logs`, `create_postgres_endpoint`, `create_trigger`, `provision_neon_data_api`, `update_postgres_endpoint`, `update_trigger`, +7 more
  - Fix: Split monolithic parameter schemas into narrower tools and remove repetitive inline enum essays from property descriptions.
- **Total exposed tool count** (+5 pts, `ctx.tool_count`): Exposes 143 tools by default (target <= 15 tools per focused profile).
  - Fix: Support opt-in toolsets (for example --toolsets issues,comments) or pair the server with an Agent Registrar Policy Pack to filter unused tools out of tools/list.
- **SQL and arbitrary code execution containment** (+3 pts, `scope.unbounded_exec_tools`): Generic SQL tool (run_sql) accepts raw SQL strings without a dedicated read-only counterpart or readOnly parameter.
  - Affected tools: `run_sql`
  - Fix: Expose a dedicated read-only SELECT tool (or explicit readOnly boolean parameter), and pair with Agent Registrar sql_policy to enforce read-only statement classes and LIMIT guards.
- **Read-only tool classification accuracy** (+2 pts, `ann.read_classification`): 1 read-verb tool(s) (explain_sql_statement) are annotated destructiveHint: true without readOnlyHint: true.
  - Affected tools: `explain_sql_statement`
  - Fix: Mark read-only query/search tools with readOnlyHint: true and destructiveHint: false (overriding OpenAPI POST-verb auto-mapping).
- **Typed inputSchema and required resource scope on writes** (+2 pts, `scope.schema_strictness`): 8 write tool(s) (run_sql, run_sql_transaction, prepare_database_migration) leave resource-scope parameters optional.
  - Affected tools: `call_api`, `run_sql`, `run_sql_transaction`, `prepare_database_migration`, `explain_sql_statement`, `create_project`, `update_project`, `recover_project`, +1 more
  - Fix: Declare type: "object" with typed properties on every tool, avoid catch-all additionalProperties: true objects, and mark resource-scope keys (such as team, repo, channel_id, path, or id) as required on write tools.
- **Verified clean ToolAnnotations coverage** (+1 pts, `ann.clean_coverage`): 139/143 tools (97% effective) have verified clean annotations.
  - Fix: Set explicit MCP ToolAnnotations (readOnlyHint and destructiveHint booleans) accurately on every tool so policy routers can separate reads from writes without guesswork.

## Operator quick-fix

- **Policy pack source:** `auto-generated` (see [`agentregistrar.yaml`](./agentregistrar.yaml))
- **Projected context savings:** 44,714 -> 15,150 tokens (-66.1%)

```shell
npx @agentregistrar/cli targets add neon-mcp https://mcp.neon.tech/mcp --oauth
```

```yaml
# Auto-generated by Agent Registrar MCP Policy-Readiness Scorecard (scoring rules v1.0)
# Server: Neon MCP (neon-mcp) | Grade: C+ (65/100)
# Projected context savings: 44,714 -> 15,256 tokens (-65.9%, 143 -> 59 tools)
version: 1
mode: monitor # verify Shadow Mode logs, then switch to "enforce"
targets:
  neon-mcp:
    name: "Neon MCP"
    transport: http
    url: "https://mcp.neon.tech/mcp"
    headers:
      Authorization: "Bearer $NEON_MCP_API_KEY"
policy_rules:
  - id: neon-mcp-baseline
    description: "Read-safe baseline for Neon MCP: allow verified read tools, block secret reads and unapproved writes."
    target_slug: neon-mcp
    max_access: read
    allowed_tools:
      - list_organizations
      - run_sql
      - describe_table_schema
      - get_database_tables
      - describe_branch
      - get_connection_string
      - get_neon_auth_config
      - list_slow_queries
      - inspect_database
      - search
      - fetch
      - search_docs
      - get_doc
      - search_api
      - list_incidents
      - list_projects
      - count_projects
      - describe_project
      - list_project_permissions
      - list_project_members
      - list_regions
      - list_operations
      - get_operation
      - get_project_consumption
      - get_branch_consumption
      - list_branches
      - get_branch
      - get_default_branch
      - compare_database_schema
      - list_postgres_roles
      - get_postgres_role
      - list_postgres_databases
      - get_postgres_database
      - list_postgres_endpoints
      - list_branch_computes
      - get_postgres_endpoint
      - list_snapshots
      - get_snapshot_schedule
      - get_auth
      - list_auth_oauth_providers
      - list_auth_trusted_domains
      - get_auth_oauth_server
      - list_auth_oauth_clients
      - get_auth_oauth_client
      - get_data_api
      - query_logs
      - list_log_fields
      - list_log_field_values
      - query_loki_logs
      - get_ai_gateway
      - list_functions
      - get_function
      - list_functions_custom_domains
      - list_triggers
      - get_trigger
      - get_storage
      - list_storage_buckets
      - list_storage_objects
      - get_realtime
    denied_tools:
      - reset_postgres_role_password
      - rotate_auth_oauth_client_secret
      - update_auth_email_and_password
      - list_credentials
      - create_credential
      - revoke_credential
      - rotate_credential
      - get_realtime_secret
      - rotate_realtime_secret
    sql_policy:
      dialect: postgres
      allowed_statement_classes: ["read_only"]
      denied_tables: ["pii.*", "*_pii", "*_secrets", "audit_secrets"]
      denied_columns: ["password", "password_hash", "ssn", "api_key", "secret_key", "access_token", "refresh_token"]
      require_limit_on_select: true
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
| `list_organizations` | 150 | true | false | read | - |
| `run_sql` | 380 | false | true | write | sql_query_tool, optional_scope_on_write, unbounded_sql_tool |
| `run_sql_transaction` | 388 | false | true | write | optional_scope_on_write |
| `describe_table_schema` | 250 | true | false | read | - |
| `get_database_tables` | 216 | true | false | read | - |
| `prepare_database_migration` | 265 | false | false | write | optional_scope_on_write |
| `complete_database_migration` | 412 | false | true | write | - |
| `describe_branch` | 269 | true | false | read | - |
| `get_connection_string` | 394 | true | false | write | verbose_description, secret_read_marked_readonly |
| `get_neon_auth_config` | 236 | true | false | read | - |
| `explain_sql_statement` | 288 | false | true | write | optional_scope_on_write, read_misannotated_destructive |
| `prepare_query_tuning` | 284 | false | false | write | - |
| `complete_query_tuning` | 469 | false | true | write | - |
| `list_slow_queries` | 317 | true | false | read | - |
| `inspect_database` | 436 | true | false | read | - |
| `search` | 171 | true | false | read | - |
| `fetch` | 139 | true | false | read | - |
| `search_docs` | 254 | true | false | read | - |
| `get_doc` | 140 | true | false | read | - |
| `search_api` | 168 | true | false | read | - |
| `call_api` | 266 | false | true | write | loose_input_schema |
| `send_feedback` | 169 | false | false | write | - |
| `list_incidents` | 168 | true | false | read | - |
| `list_projects` | 319 | true | false | read | - |
| `count_projects` | 190 | true | false | read | - |
| `describe_project` | 163 | true | false | read | - |
| `create_project` | 1,721 | false | false | write | mega_schema, optional_scope_on_write |
| `update_project` | 1,295 | false | true | write | optional_scope_on_write |
| `delete_project` | 182 | false | true | write | - |
| `recover_project` | 178 | false | false | write | optional_scope_on_write |
| `list_project_permissions` | 163 | true | false | read | - |
| `list_project_members` | 230 | true | false | read | - |
| `list_regions` | 100 | true | false | read | - |
| `list_operations` | 205 | true | false | read | - |
| `get_operation` | 225 | true | false | read | - |
| `get_project_consumption` | 575 | true | false | read | - |
| `get_branch_consumption` | 649 | true | false | read | verbose_description |
| `list_branches` | 323 | true | false | read | - |
| `get_branch` | 205 | true | false | read | - |
| `create_branch` | 378 | false | false | write | optional_scope_on_write |
| `update_branch` | 348 | false | true | write | - |
| `delete_branch` | 268 | false | true | write | - |
| `get_default_branch` | 158 | true | false | read | - |
| `set_default_branch` | 193 | false | true | write | - |
| `reset_from_parent` | 308 | false | true | write | - |
| `compare_database_schema` | 544 | true | false | read | - |
| `finalize_branch_restore` | 270 | false | true | write | - |
| `list_postgres_roles` | 177 | true | false | read | - |
| `get_postgres_role` | 200 | true | false | read | - |
| `create_postgres_role` | 439 | false | false | write | - |
| `delete_postgres_role` | 198 | false | true | write | - |
| `reset_postgres_role_password` | 218 | false | true | write | - |
| `list_postgres_databases` | 183 | true | false | read | - |
| `get_postgres_database` | 209 | true | false | read | - |
| `create_postgres_database` | 232 | false | false | write | - |
| `update_postgres_database` | 244 | false | true | write | - |
| `delete_postgres_database` | 206 | false | true | write | - |
| `list_postgres_endpoints` | 169 | true | false | read | - |
| `list_branch_computes` | 199 | true | false | read | - |
| `get_postgres_endpoint` | 196 | true | false | read | - |
| `create_postgres_endpoint` | 779 | false | false | write | - |
| `update_postgres_endpoint` | 727 | false | true | write | - |
| `delete_postgres_endpoint` | 189 | false | true | write | - |
| `start_postgres_endpoint` | 184 | false | false | write | - |
| `suspend_postgres_endpoint` | 190 | false | true | write | - |
| `restart_postgres_endpoint` | 198 | false | true | write | - |
| `list_snapshots` | 149 | true | false | read | - |
| `get_snapshot_schedule` | 188 | true | false | read | - |
| `set_snapshot_schedule` | 393 | false | true | write | - |
| `create_snapshot` | 270 | false | false | write | - |
| `update_snapshot` | 308 | false | true | write | - |
| `delete_snapshot` | 174 | false | true | write | - |
| `restore_snapshot` | 336 | false | true | write | - |
| `get_auth` | 227 | true | false | read | - |
| `provision_neon_auth` | 267 | false | false | write | - |
| `disable_auth` | 228 | false | true | write | - |
| `update_auth_config` | 225 | false | true | write | - |
| `list_auth_oauth_providers` | 226 | true | false | read | - |
| `add_auth_oauth_provider` | 493 | false | false | write | verbose_description |
| `update_auth_oauth_provider` | 456 | false | true | write | verbose_description |
| `delete_auth_oauth_provider` | 261 | false | true | write | - |
| `list_auth_trusted_domains` | 202 | true | false | read | - |
| `add_auth_trusted_domain` | 276 | false | false | write | - |
| `delete_auth_trusted_domain` | 332 | false | true | write | - |
| `create_auth_user` | 282 | false | false | write | - |
| `delete_auth_user` | 205 | false | true | write | - |
| `update_auth_user_role` | 247 | false | true | write | - |
| `get_auth_oauth_server` | 225 | true | false | read | - |
| `update_auth_oauth_server` | 590 | false | true | write | - |
| `list_auth_oauth_clients` | 206 | true | false | read | - |
| `get_auth_oauth_client` | 226 | true | false | read | - |
| `create_auth_oauth_client` | 413 | false | false | write | - |
| `update_auth_oauth_client` | 376 | false | true | write | - |
| `delete_auth_oauth_client` | 232 | false | true | write | - |
| `rotate_auth_oauth_client_secret` | 255 | false | true | write | - |
| `update_auth_allow_localhost` | 240 | false | true | write | - |
| `update_auth_email_and_password` | 477 | false | true | write | - |
| `update_auth_email_provider` | 523 | false | true | write | - |
| `send_auth_test_email` | 308 | false | false | write | - |
| `update_auth_plugins_magic_link` | 289 | false | true | write | - |
| `update_auth_plugins_organization` | 392 | false | true | write | - |
| `update_auth_plugins_phone_number` | 283 | false | true | write | - |
| `update_auth_webhooks` | 389 | false | true | write | - |
| `update_auth_logs_export` | 282 | false | true | write | - |
| `get_data_api` | 241 | true | false | read | - |
| `provision_neon_data_api` | 756 | false | false | write | - |
| `update_data_api` | 518 | false | true | write | - |
| `delete_data_api` | 215 | false | true | write | - |
| `query_logs` | 860 | true | false | read | verbose_description |
| `list_log_fields` | 194 | true | false | read | - |
| `list_log_field_values` | 573 | true | false | read | - |
| `query_loki_logs` | 466 | true | false | read | - |
| `get_ai_gateway` | 194 | true | false | read | - |
| `list_functions` | 233 | true | false | read | - |
| `get_function` | 205 | true | false | read | - |
| `update_function` | 259 | false | true | write | - |
| `delete_function` | 211 | false | true | write | - |
| `deploy_function` | 397 | false | true | write | - |
| `list_functions_custom_domains` | 245 | true | false | read | - |
| `register_functions_custom_domain` | 331 | false | false | write | - |
| `delete_functions_custom_domain` | 240 | false | true | write | - |
| `list_triggers` | 204 | true | false | read | - |
| `get_trigger` | 221 | true | false | read | - |
| `create_trigger` | 771 | false | false | write | - |
| `update_trigger` | 719 | false | true | write | - |
| `delete_trigger` | 242 | false | true | write | - |
| `list_credentials` | 195 | true | false | write | secret_read_marked_readonly |
| `create_credential` | 475 | false | false | write | - |
| `revoke_credential` | 210 | false | true | write | - |
| `rotate_credential` | 258 | false | true | write | - |
| `get_storage` | 196 | true | false | read | - |
| `list_storage_buckets` | 194 | true | false | read | - |
| `create_storage_bucket` | 242 | false | false | write | - |
| `delete_storage_bucket` | 214 | false | true | write | - |
| `list_storage_objects` | 312 | true | false | read | - |
| `delete_storage_object` | 244 | false | true | write | - |
| `delete_storage_objects_by_prefix` | 289 | false | true | write | - |
| `presign_storage_object` | 362 | false | true | write | - |
| `get_realtime` | 199 | true | false | read | - |
| `enable_realtime` | 338 | false | true | write | - |
| `disable_realtime` | 193 | false | true | write | - |
| `get_realtime_secret` | 240 | true | false | write | secret_read_marked_readonly |
| `rotate_realtime_secret` | 251 | false | true | write | - |

## Reproduce and re-scan

```shell
npx @agentregistrar/cli score https://mcp.neon.tech/mcp --oauth
```
