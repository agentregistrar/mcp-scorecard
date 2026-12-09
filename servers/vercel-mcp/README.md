# Vercel MCP

[![MCP Policy-Readiness Grade](https://agentregistrar.dev/scorecard/badge/vercel-mcp.svg)](https://agentregistrar.dev/scorecard/vercel-mcp)

- **Slug:** `vercel-mcp`
- **Vendor:** Vercel
- **Category:** Developer tools
- **Transport:** `http`
- **Tested version:** `0.1.0`
- **Tested date:** 2026-12-08
- **Scoring rules:** v3.0
- **Interactive report:** https://agentregistrar.dev/scorecard/vercel-mcp

## Summary

**Grade: F (36/100)**

Headline finding: 5 secret-read tools marked readOnlyHint: true

### Critical flags

- ann.secret_read_safety: get_shared_env_var, get_edge_config_token, get_edge_config_tokens, get_project_env, filter_project_envs marked readOnlyHint: true despite matching secret/env read heuristics (-12 pts, C+ cap).

## Pillar scores

| Pillar | Points | Percent |
| :--- | :---: | :---: |
| Annotation Hygiene | 11 / 30 | 37% |
| Context Efficiency | 2 / 25 | 8% |
| Scopeability & Schema Safety | 7 / 25 | 28% |
| Auth, Transport & Operational Safety | 16 / 20 | 80% |

## Maintainer fix plan

- **Secret/environment read tool safety** (+12 pts penalty removed, removes C+ cap, `ann.secret_read_safety`): get_shared_env_var, get_edge_config_token, get_edge_config_tokens, get_project_env, filter_project_envs marked readOnlyHint: true despite matching secret/env read heuristics (-12 pts, C+ cap).
  - Affected tools: `get_shared_env_var`, `get_edge_config_token`, `get_edge_config_tokens`, `get_project_env`, `filter_project_envs`
  - Fix: Set readOnlyHint: false (or remove the tool from default exposure) on any tool that reads environment variables, credentials, tokens, or private keys so read-only agent profiles cannot exfiltrate host secrets.
- **Total tools/list context token footprint** (+12 pts, `ctx.total_tokens`): Extreme context tax: 192,219 estimated tokens across 300 tools (exceeds 25,000-token threshold).
  - Affected tools: `update_project`, `update_firewall_config`, `create_sandboxes_v4`, `create_sandboxes_v2`, `create_sandboxes_v3`
  - Fix: Offer scoped toolsets or feature flags to trim default tools/list size, tighten verbose descriptions, and split mega-schemas into focused tools.
- **Read/write separation and focused mutation tools** (+7 pts, `scope.read_write_separation`): 4 combined upsert or wide-surface write tool(s) (manage_board_task, upsert_connector_project_connection, upsert_ai_gateway_budget, upsert_ai_gateway_budget_default) complicate least-privilege scoping.
  - Affected tools: `manage_board_task`, `upsert_connector_project_connection`, `upsert_ai_gateway_budget`, `upsert_ai_gateway_budget_default`
  - Fix: Split combined save_*/upsert_*/manage_* tools into separate create and update actions, and annotate read tools so read-only profiles work without granting write access.
- **Read-only tool classification accuracy** (+6 pts, `ann.read_classification`): 3 read-verb tool(s) (get_named_sandbox, read_session_file, artifact_query) are annotated destructiveHint: true without readOnlyHint: true.
  - Affected tools: `get_named_sandbox`, `read_session_file`, `artifact_query`, `web_fetch_vercel_url`
  - Fix: Mark read-only query/search tools with readOnlyHint: true and destructiveHint: false (overriding OpenAPI POST-verb auto-mapping).
- **Largest single tool schema size** (+5 pts, `ctx.max_single_tool`): Largest tool update_project consumes 6,170 tokens (target <= 500 tokens).
  - Affected tools: `update_project`, `update_firewall_config`, `create_sandboxes_v4`, `create_sandboxes_v2`, `create_sandboxes_v3`, `create_deployment`, `update_sandbox`, `update_session_network_policy`, +104 more
  - Fix: Split monolithic parameter schemas into narrower tools and remove repetitive inline enum essays from property descriptions.
- **Total exposed tool count** (+5 pts, `ctx.tool_count`): Exposes 300 tools by default (target <= 15 tools per focused profile).
  - Fix: Support opt-in toolsets (for example --toolsets issues,comments) or pair the server with an Agent Registrar Policy Pack to filter unused tools out of tools/list.
- **SQL and arbitrary code execution containment** (+5 pts, `scope.unbounded_exec_tools`): Exposes 1 arbitrary shell or code execution tool(s) (sandbox_desktop_run) without a narrow allowlist enum.
  - Affected tools: `sandbox_desktop_run`
- **Workload Authorization Grant (WAG) headless auth** (+4 pts, `auth.wag_support`): Authorization server advertises RFC 7523 jwt-bearer, but omits urn:ietf:params:oauth:grant-profile:wag or a valid HTTPS token_endpoint.
  - Fix: Publish urn:ietf:params:oauth:grant-type:jwt-bearer, urn:ietf:params:oauth:grant-profile:wag, and an HTTPS token_endpoint in /.well-known/oauth-authorization-server (for example via buildWagAsMetadata() from @agentregistrar/wag).
- **Parameter naming consistency across tools** (+3 pts, `scope.param_consistency`): Parameter naming drift detected across 3 concept(s): groupBy vs group_by; project vs projectId; repo vs repoId.
  - Fix: Standardize shared resource identifier keys across tools (for example use teamId or team_id consistently) so argument policies do not require duplicate rules.
- **Typed inputSchema and required resource scope on writes** (+2 pts, `scope.schema_strictness`): 36 write tool(s) (open_sandbox_desktop, get_access_to_vercel_url, delete_drive) leave resource-scope parameters optional.
  - Affected tools: `update_rolling_release_config`, `cancel_deployment`, `rerequest_check`, `restore_edge_config_backup`, `revoke_kms_signing_key`, `pause_project`, `request_rollback`, `unpause_project`, +40 more
  - Fix: Declare type: "object" with typed properties on every tool, avoid catch-all additionalProperties: true objects, and mark resource-scope keys (such as team, repo, channel_id, path, or id) as required on write tools.
- **Verified clean ToolAnnotations coverage** (+1 pts, `ann.clean_coverage`): 1 read-verb tool(s) are marked readOnlyHint: false (291/300 verified clean).
  - Affected tools: `web_fetch_vercel_url`
  - Fix: Set explicit MCP ToolAnnotations (readOnlyHint and destructiveHint booleans) accurately on every tool so policy routers can separate reads from writes without guesswork.
- **Vendor _meta overhead and description brevity** (+1 pts, `ctx.meta_and_bloat`): Overhead detected: _meta is 20.7% of payload bytes; median description is 197 chars (target < 5% _meta and <= 400 chars).
  - Affected tools: `search_vercel_documentation`, `create_git_project`, `open_deployments`, `open_sandbox_desktop`, `get_runtime_logs`, `get_runtime_errors`, `get_project_trace`, `get_agent_run_trace`, +38 more
  - Fix: Keep tool descriptions concise (<= 400 chars median) and move bulky vendor _meta blobs out of tools/list responses.
- **Tool descriptions and structured title/outputSchema** (+1 pts, `scope.descriptions_and_output`): All tools have descriptions, but only 31/300 expose MCP title or outputSchema (< 50%).
  - Fix: Add concise descriptions (>= 10 chars) to every tool and expose MCP title or outputSchema metadata.

## Operator quick-fix

- **Policy pack source:** `auto-generated` (see [`agentregistrar.yaml`](./agentregistrar.yaml))
- **Projected context savings:** 192,219 -> 72,678 tokens (-62.2%)

```shell
npx @agentregistrar/cli targets add vercel-mcp https://mcp.vercel.com --oauth
```

```yaml
# Auto-generated by Agent Registrar MCP Policy-Readiness Scorecard (scoring rules v1.0)
# Server: Vercel MCP (vercel-mcp) | Grade: D (50/100)
# Projected context savings: 192,219 -> 71,778 tokens (-62.7%, 300 -> 165 tools)
version: 1
mode: monitor # verify Shadow Mode logs, then switch to "enforce"
targets:
  vercel-mcp:
    name: "Vercel MCP"
    transport: http
    url: "https://mcp.vercel.com"
    headers:
      Authorization: "Bearer $VERCEL_MCP_API_KEY"
policy_rules:
  - id: vercel-mcp-baseline
    description: "Read-safe baseline for Vercel MCP: allow verified read tools, block secret reads and unapproved writes."
    target_slug: vercel-mcp
    max_access: read
    allowed_tools:
      - search_vercel_documentation
      - get_git_deployment_context
      - open_deployments
      - ui_get_build_log_excerpt
      - ui_sandbox_desktop_status
      - sandbox_desktop_screenshot
      - get_runtime_logs
      - get_runtime_errors
      - get_project_trace
      - list_agent_run_projects
      - list_agent_runs
      - get_agent_run
      - get_agent_run_trace
      - list_security_vulnerabilities
      - get_security_vulnerability
      - get_purchase_quote
      - get_domain_order
      - list_toolbar_threads
      - get_toolbar_thread
      - get_board_identity
      - list_board_channels
      - list_board_threads
      - get_board_thread
      - find_board_thread_by_link
      - wait_for_board_changes
      - list_board_schedules
      - list_board_tasks
      - list_ai_gateway_virtual_models
      - get_ai_gateway_virtual_model
      - list_ai_gateway_rules
      - list_ai_gateway_budgets
      - list_ai_gateway_models
      - get_ai_gateway_model
      - get_ai_gateway_leaderboard
      - get_ai_gateway_usage
      - get_flags_project_disconnection_link
      - get_project_deletion_link
      - get_domains_records_by_record_id
      - get_storage_stores_by_id
      - list_access_groups
      - read_access_group_project
      - read_access_group
      - list_access_group_members
      - list_access_group_projects
      - list_billing_charges
      - list_bulk_redirects
      - list_bulk_redirect_versions
      - get_connector
      - get_connector_project_connection
      - get_deployment_feature_flags
      - get_domain_project_domains
      - list_drains
      - get_drain
      - list_drives
      - get_drive
      - list_event_types
      - get_edge_configs
      - get_edge_config
      - get_edge_config_backups
      - get_edge_config_backup
      - get_edge_config_item
      - get_edge_config_items
      - get_configuration
      - list_integration_configuration_products
      - list_integration_configurations
      - git_namespaces
      - list_integration_billing_plans
      - search_repo
      - list_kms_issuers
      - get_kms_issuer
      - get_microfrontends_config
      - get_microfrontends_config_for_project
      - get_observability_configuration_projects
      - get_rolling_release
      - get_rolling_release_billing_status
      - get_rolling_release_config
      - list_promote_aliases
      - list_project_routes
      - list_project_route_versions
      - list_flags_project_connections
      - list_flags
      - get_flag
      - list_flag_versions
      - list_feature_flag_sdk_keys
      - list_flag_segments
      - get_flag_segment
      - get_flag_settings
      - aggregate_events
      - count_events
      - aggregate_pageviews
      - count_pageviews
      - get_domain_availability
      - get_contact_info_schema
      - get_domain_contact_verification
      - get_domain_price
      - get_order
      - get_tld
      - get_tld_price
      - list_supported_tlds
      - get_active_attack_status
      - get_bypass_ip
      - get_firewall_config
      - list_team_flags
      - list_team_flag_settings
      - list_vercel_ci_invocation_attempts
      - get_vercel_ci_invocation
      - list_vercel_ci_job_definitions
      - get_vercel_ci_job_definition
      - list_vercel_ci_job_runs
      - get_vercel_ci_job_run
      - get_vercel_ci_job_run_logs
      - list_vercel_ci_task_definitions
      - get_vercel_ci_task_run_logs
      - list_vercel_ci_task_runs
      - get_vercel_ci_invocation_logs
      - get_vercel_ci_task_logs
      - get_vercel_ci_invocation_tree
      - get_webhooks
      - list_projects
      - filter_project_envs
      - get_deployment
      - list_connectors
      - list_connector_project_connections
      - list_project_connector_connections
      - list_deployment_aliases
      - get_observability_schema
      - list_flags_v2
      - list_named_sandboxes
      - get_named_sandbox
      - list_sessions
      - get_session
      - list_session_commands
      - get_session_command
      - get_session_command_logs
      - list_session_snapshots
      - get_session_snapshot
      - list_teams
      - get_team
      - list_team_flags_v2
      - get_auth_user
      - list_vercel_ci_invocations
      - list_deployment_events
      - list_user_events
      - list_team_members
      - list_aliases
      - get_alias
      - list_domains
      - get_domain
      - get_records
      - list_deployment_files
      - get_domain_config
      - list_deployments
      - get_remote_cache_status
      - list_certs
      - get_cert_by_id
      - get_deployment_file_contents
      - get_domain_verification_record
      - get_project
      - list_project_custom_environments
      - list_project_domains
      - get_project_domain
      - get_bulk_availability
      - get_bulk_price
      - search_domains
      - read_session_file
    denied_tools:
      - get_shared_env_var
      - get_edge_config_token
      - get_edge_config_tokens
      - get_project_env
      - get_custom_environment
      - edit_project_env
      - create_edge_config_token
      - create_project_env
      - create_observability_query
    rate_limits:
      max_calls_per_minute: 60
      max_writes_per_hour: 20
      max_consecutive_denies: 8
```

## Tool-by-tool audit

| Tool | Tokens | readOnlyHint | destructiveHint | Classifier | Flags |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `search_vercel_documentation` | 308 | true | false | read | verbose_description |
| `get_git_deployment_context` | 169 | true | false | read | - |
| `create_git_project` | 635 | false | false | write | verbose_description |
| `open_deployments` | 728 | true | false | read | verbose_description |
| `ui_get_build_log_excerpt` | 315 | true | false | read | - |
| `open_sandbox_desktop` | 537 | false | false | write | verbose_description, optional_scope_on_write |
| `ui_sandbox_desktop_connect` | 324 | false | false | write | - |
| `ui_sandbox_desktop_status` | 189 | true | false | read | - |
| `ui_sandbox_desktop_stop` | 212 | false | false | write | - |
| `close_sandbox_desktop` | 246 | false | true | write | - |
| `sandbox_desktop_screenshot` | 202 | true | false | read | - |
| `sandbox_desktop_click` | 324 | false | false | write | - |
| `sandbox_desktop_type` | 226 | false | false | write | - |
| `sandbox_desktop_key` | 234 | false | false | write | - |
| `sandbox_desktop_run` | 300 | false | true | write | shell_or_code_exec_tool |
| `get_runtime_logs` | 924 | true | false | read | verbose_description |
| `get_runtime_errors` | 542 | true | false | read | verbose_description |
| `get_project_trace` | 537 | true | false | read | verbose_description |
| `list_agent_run_projects` | 529 | true | false | read | - |
| `list_agent_runs` | 721 | true | false | read | - |
| `get_agent_run` | 651 | true | false | read | - |
| `get_agent_run_trace` | 858 | true | false | read | verbose_description |
| `list_security_vulnerabilities` | 770 | true | false | read | verbose_description |
| `get_security_vulnerability` | 355 | true | false | read | - |
| `get_access_to_vercel_url` | 315 | false | false | write | verbose_description, optional_scope_on_write |
| `web_fetch_vercel_url` | 231 | false | false | write | read_marked_non_readonly |
| `authorize_team_sso` | 270 | false | false | write | verbose_description |
| `authorize_team_access` | 271 | false | false | write | verbose_description |
| `submit_feedback` | 443 | false | false | write | verbose_description |
| `get_purchase_quote` | 443 | true | false | read | verbose_description |
| `buy_domain` | 1,017 | false | true | write | verbose_description |
| `get_domain_order` | 279 | true | false | read | - |
| `list_toolbar_threads` | 576 | true | false | read | - |
| `get_toolbar_thread` | 362 | true | false | read | - |
| `change_toolbar_thread_resolve_status` | 386 | false | true | write | verbose_description |
| `reply_to_toolbar_thread` | 380 | false | true | write | - |
| `edit_toolbar_message` | 439 | false | true | write | - |
| `add_toolbar_reaction` | 387 | false | false | write | - |
| `get_board_identity` | 298 | true | false | read | - |
| `list_board_channels` | 397 | true | false | read | - |
| `list_board_threads` | 581 | true | false | read | - |
| `get_board_thread` | 417 | true | false | read | - |
| `find_board_thread_by_link` | 389 | true | false | read | - |
| `start_board_thread` | 621 | false | false | write | - |
| `reply_to_board_thread` | 588 | false | false | write | - |
| `edit_board_message` | 503 | false | true | write | - |
| `delete_board_message` | 404 | false | true | write | - |
| `react_to_board_message` | 370 | false | false | write | - |
| `label_board_message` | 517 | false | true | write | - |
| `wait_for_board_changes` | 634 | true | false | read | verbose_description |
| `schedule_board_message` | 903 | false | false | write | - |
| `list_board_schedules` | 408 | true | false | read | - |
| `cancel_board_schedule` | 336 | false | true | write | - |
| `create_board_task` | 719 | false | false | write | - |
| `list_board_tasks` | 528 | true | false | read | - |
| `claim_board_task` | 656 | false | false | write | - |
| `update_board_task_claim` | 610 | false | true | write | - |
| `manage_board_task` | 512 | false | true | write | god_upsert_tool |
| `list_ai_gateway_virtual_models` | 502 | true | false | read | verbose_description |
| `get_ai_gateway_virtual_model` | 444 | true | false | read | verbose_description |
| `list_ai_gateway_rules` | 424 | true | false | read | verbose_description |
| `list_ai_gateway_budgets` | 642 | true | false | read | verbose_description |
| `create_ai_gateway_api_key` | 812 | false | true | write | verbose_description |
| `list_ai_gateway_models` | 428 | true | false | read | verbose_description |
| `get_ai_gateway_model` | 283 | true | false | read | verbose_description |
| `get_ai_gateway_leaderboard` | 602 | true | false | read | verbose_description |
| `get_ai_gateway_usage` | 809 | true | false | read | verbose_description |
| `generate_ai_gateway_image` | 631 | false | false | write | verbose_description |
| `generate_ai_gateway_text` | 723 | false | false | write | verbose_description |
| `generate_ai_gateway_decision` | 1,747 | false | false | write | mega_schema, verbose_description |
| `generate_ai_gateway_extraction` | 844 | false | false | write | verbose_description |
| `delete_drive` | 454 | false | true | write | optional_scope_on_write |
| `get_flags_project_disconnection_link` | 287 | true | false | read | - |
| `delete_sandbox` | 470 | false | true | write | optional_scope_on_write |
| `delete_session_snapshot` | 404 | false | true | write | - |
| `get_project_deletion_link` | 237 | true | false | read | - |
| `get_domains_records_by_record_id` | 292 | true | false | read | - |
| `get_storage_stores_by_id` | 354 | true | false | read | - |
| `list_access_groups` | 507 | true | false | read | - |
| `read_access_group_project` | 332 | true | false | read | - |
| `read_access_group` | 260 | true | false | read | - |
| `list_access_group_members` | 410 | true | false | read | - |
| `list_access_group_projects` | 369 | true | false | read | - |
| `list_billing_charges` | 404 | true | false | read | - |
| `list_bulk_redirects` | 506 | true | false | read | - |
| `list_bulk_redirect_versions` | 263 | true | false | read | - |
| `get_connector` | 292 | true | false | read | - |
| `get_connector_project_connection` | 338 | true | false | read | - |
| `get_deployment_feature_flags` | 298 | true | false | read | - |
| `get_domain_project_domains` | 422 | true | false | read | - |
| `list_drains` | 309 | true | false | read | - |
| `get_drain` | 253 | true | false | read | - |
| `list_drives` | 595 | true | false | read | - |
| `get_drive` | 405 | true | false | read | - |
| `get_shared_env_var` | 318 | true | false | write | secret_read_marked_readonly |
| `list_event_types` | 221 | true | false | read | - |
| `get_edge_configs` | 255 | true | false | read | - |
| `get_edge_config` | 285 | true | false | read | - |
| `get_edge_config_backups` | 378 | true | false | read | - |
| `get_edge_config_backup` | 355 | true | false | read | - |
| `get_edge_config_item` | 337 | true | false | read | - |
| `get_edge_config_items` | 294 | true | false | read | - |
| `get_edge_config_token` | 315 | true | false | write | secret_read_marked_readonly |
| `get_edge_config_tokens` | 275 | true | false | write | secret_read_marked_readonly |
| `get_configuration` | 289 | true | false | read | - |
| `list_integration_configuration_products` | 309 | true | false | read | - |
| `list_integration_configurations` | 413 | true | false | read | - |
| `git_namespaces` | 320 | true | false | read | - |
| `list_integration_billing_plans` | 443 | true | false | read | - |
| `search_repo` | 470 | true | false | read | - |
| `list_kms_issuers` | 325 | true | false | read | - |
| `get_kms_issuer` | 263 | true | false | read | - |
| `get_microfrontends_config` | 273 | true | false | read | - |
| `get_microfrontends_config_for_project` | 295 | true | false | read | - |
| `get_observability_configuration_projects` | 243 | true | false | read | - |
| `get_project_env` | 365 | true | false | write | secret_read_marked_readonly |
| `get_rolling_release` | 356 | true | false | read | - |
| `get_rolling_release_billing_status` | 309 | true | false | read | - |
| `get_rolling_release_config` | 318 | true | false | read | - |
| `list_promote_aliases` | 462 | true | false | read | - |
| `list_project_routes` | 403 | true | false | read | - |
| `list_project_route_versions` | 314 | true | false | read | - |
| `list_flags_project_connections` | 378 | true | false | read | - |
| `list_flags` | 861 | true | false | read | verbose_description |
| `get_flag` | 555 | true | false | read | - |
| `list_flag_versions` | 454 | true | false | read | - |
| `list_feature_flag_sdk_keys` | 380 | true | false | read | - |
| `list_flag_segments` | 325 | true | false | read | - |
| `get_flag_segment` | 373 | true | false | read | - |
| `get_flag_settings` | 335 | true | false | read | - |
| `aggregate_events` | 1,150 | true | false | read | - |
| `count_events` | 689 | true | false | read | - |
| `aggregate_pageviews` | 1,119 | true | false | read | - |
| `count_pageviews` | 676 | true | false | read | - |
| `get_domain_availability` | 294 | true | false | read | - |
| `get_contact_info_schema` | 251 | true | false | read | - |
| `get_domain_contact_verification` | 274 | true | false | read | - |
| `get_domain_price` | 351 | true | false | read | - |
| `get_order` | 208 | true | false | read | - |
| `get_tld` | 199 | true | false | read | - |
| `get_tld_price` | 294 | true | false | read | - |
| `list_supported_tlds` | 170 | true | false | read | - |
| `get_active_attack_status` | 314 | true | false | read | - |
| `get_bypass_ip` | 553 | true | false | read | - |
| `get_firewall_config` | 421 | true | false | read | - |
| `list_team_flags` | 612 | true | false | read | - |
| `list_team_flag_settings` | 316 | true | false | read | - |
| `list_vercel_ci_invocation_attempts` | 271 | true | false | read | - |
| `get_vercel_ci_invocation` | 300 | true | false | read | - |
| `list_vercel_ci_job_definitions` | 300 | true | false | read | - |
| `get_vercel_ci_job_definition` | 344 | true | false | read | - |
| `list_vercel_ci_job_runs` | 342 | true | false | read | - |
| `get_vercel_ci_job_run` | 379 | true | false | read | - |
| `get_vercel_ci_job_run_logs` | 513 | true | false | read | - |
| `list_vercel_ci_task_definitions` | 378 | true | false | read | - |
| `get_vercel_ci_task_run_logs` | 595 | true | false | read | - |
| `list_vercel_ci_task_runs` | 409 | true | false | read | - |
| `get_vercel_ci_invocation_logs` | 372 | true | false | read | - |
| `get_vercel_ci_task_logs` | 567 | true | false | read | - |
| `get_vercel_ci_invocation_tree` | 378 | true | false | read | - |
| `get_webhooks` | 262 | true | false | read | - |
| `list_projects` | 1,129 | true | false | read | - |
| `filter_project_envs` | 697 | true | false | write | secret_read_marked_readonly |
| `get_deployment` | 465 | true | false | read | - |
| `list_connectors` | 573 | true | false | read | - |
| `list_connector_project_connections` | 394 | true | false | read | - |
| `list_project_connector_connections` | 381 | true | false | read | - |
| `list_deployment_aliases` | 294 | true | false | read | - |
| `get_observability_schema` | 220 | true | false | read | - |
| `list_flags_v2` | 901 | true | false | read | verbose_description |
| `list_named_sandboxes` | 703 | true | false | read | - |
| `get_named_sandbox` | 458 | false | true | write | optional_scope_on_write, read_misannotated_destructive |
| `list_sessions` | 527 | true | false | read | - |
| `get_session` | 295 | true | false | read | - |
| `list_session_commands` | 313 | true | false | read | - |
| `get_session_command` | 426 | true | false | read | - |
| `get_session_command_logs` | 371 | true | false | read | - |
| `list_session_snapshots` | 506 | true | false | read | - |
| `get_session_snapshot` | 329 | true | false | read | - |
| `list_teams` | 320 | true | false | read | - |
| `get_team` | 225 | true | false | read | - |
| `list_team_flags_v2` | 708 | true | false | read | - |
| `get_auth_user` | 114 | true | false | read | - |
| `list_vercel_ci_invocations` | 818 | true | false | read | - |
| `list_deployment_events` | 897 | true | false | read | verbose_description |
| `list_user_events` | 800 | true | false | read | - |
| `list_team_members` | 593 | true | false | read | - |
| `list_aliases` | 620 | true | false | read | - |
| `get_alias` | 491 | true | false | read | - |
| `list_domains` | 429 | true | false | read | - |
| `get_domain` | 264 | true | false | read | - |
| `get_records` | 421 | true | false | read | - |
| `list_deployment_files` | 341 | true | false | read | - |
| `get_domain_config` | 488 | true | false | read | - |
| `list_deployments` | 1,104 | true | false | read | - |
| `get_remote_cache_status` | 249 | true | false | read | - |
| `list_certs` | 220 | true | false | read | - |
| `get_cert_by_id` | 259 | true | false | read | - |
| `get_deployment_file_contents` | 368 | true | false | read | - |
| `get_domain_verification_record` | 325 | true | false | read | - |
| `get_project` | 361 | true | false | read | - |
| `list_project_custom_environments` | 354 | true | false | read | - |
| `get_custom_environment` | 373 | true | false | read | - |
| `list_project_domains` | 883 | true | false | read | - |
| `get_project_domain` | 321 | true | false | read | - |
| `update_ai_gateway_rule` | 729 | false | true | write | verbose_description, optional_scope_on_write |
| `update_ai_gateway_virtual_model` | 2,592 | false | true | write | mega_schema, verbose_description, optional_scope_on_write |
| `patch_url_protection_bypass` | 781 | false | true | write | - |
| `update_record` | 959 | false | true | write | - |
| `update_drain` | 1,380 | false | true | write | - |
| `patch_edge_config_items` | 652 | false | true | write | - |
| `update_kms_issuer` | 383 | false | true | write | - |
| `update_kms_issuer_policy` | 527 | false | true | write | - |
| `update_project_protection_bypass` | 724 | false | true | write | - |
| `update_rolling_release_config` | 404 | false | true | write | verbose_description, loose_input_schema |
| `edit_route` | 1,227 | false | true | write | - |
| `update_flag` | 2,774 | false | true | write | mega_schema |
| `update_flag_segment` | 1,266 | false | true | write | - |
| `update_flag_settings` | 524 | false | true | write | - |
| `update_firewall_config` | 4,864 | false | true | write | mega_schema, verbose_description |
| `cancel_deployment` | 352 | false | true | write | loose_input_schema |
| `update_connector` | 878 | false | true | write | optional_scope_on_write |
| `update_sandbox` | 4,284 | false | true | write | mega_schema, optional_scope_on_write |
| `update_project` | 6,170 | false | true | write | mega_schema |
| `edit_project_env` | 798 | false | true | write | - |
| `create_ai_gateway_rule` | 815 | false | true | write | verbose_description, optional_scope_on_write |
| `create_ai_gateway_virtual_model` | 2,223 | false | true | write | mega_schema, verbose_description, optional_scope_on_write |
| `create_storage_stores_blob` | 458 | false | true | write | optional_scope_on_write |
| `restore_redirects` | 399 | false | true | write | - |
| `update_bulk_redirect_version` | 418 | false | true | write | - |
| `upsert_connector_project_connection` | 526 | false | true | write | god_upsert_tool |
| `rerequest_check` | 455 | false | true | write | loose_input_schema |
| `create_drain` | 1,327 | false | true | write | optional_scope_on_write |
| `test_drain` | 868 | false | true | write | optional_scope_on_write |
| `get_or_create_drive` | 598 | false | true | write | optional_scope_on_write |
| `fork_drive` | 525 | false | true | write | - |
| `invalidate_by_src_images` | 366 | false | true | write | - |
| `invalidate_by_tags` | 391 | false | true | write | - |
| `create_edge_config` | 345 | false | true | write | optional_scope_on_write |
| `restore_edge_config_backup` | 384 | false | true | write | loose_input_schema |
| `create_edge_config_token` | 359 | false | true | write | - |
| `create_kms_issuer` | 720 | false | true | write | optional_scope_on_write |
| `create_kms_signing_key` | 543 | false | true | write | - |
| `activate_kms_signing_key` | 418 | false | true | write | - |
| `revoke_kms_signing_key` | 359 | false | true | write | loose_input_schema |
| `create_kms_issuer_policy` | 484 | false | true | write | - |
| `approve_rolling_release_stage` | 410 | false | true | write | - |
| `complete_rolling_release` | 370 | false | true | write | - |
| `start_rolling_release` | 390 | false | true | write | - |
| `pause_project` | 413 | false | true | write | loose_input_schema |
| `request_rollback` | 412 | false | true | write | loose_input_schema |
| `add_route` | 827 | false | true | write | - |
| `generate_route` | 586 | false | true | write | - |
| `update_route_versions` | 408 | false | true | write | - |
| `unpause_project` | 406 | false | true | write | loose_input_schema |
| `create_trace_session` | 360 | false | true | write | optional_scope_on_write |
| `get_bulk_availability` | 368 | true | false | read | - |
| `get_bulk_price` | 404 | true | false | read | - |
| `search_domains` | 406 | true | false | read | - |
| `update_attack_challenge_mode` | 356 | false | true | write | optional_scope_on_write |
| `retry_vercel_ci_invocation` | 358 | false | true | write | loose_input_schema |
| `add_project_domain` | 586 | false | true | write | - |
| `create_project_env` | 1,720 | false | true | write | mega_schema |
| `request_promote` | 350 | false | true | write | loose_input_schema |
| `create_project` | 2,921 | false | true | write | mega_schema, optional_scope_on_write |
| `create_deployment` | 4,290 | false | true | write | mega_schema, optional_scope_on_write |
| `assign_alias` | 487 | false | true | write | - |
| `create_record` | 2,402 | false | true | write | mega_schema, optional_scope_on_write |
| `upload_file` | 357 | false | true | write | optional_scope_on_write |
| `create_observability_query` | 902 | true | false | read | - |
| `create_sandboxes_v2` | 4,750 | false | true | write | mega_schema, optional_scope_on_write |
| `run_session_command` | 790 | false | true | write | - |
| `kill_session_command` | 475 | false | true | write | - |
| `extend_session_timeout` | 426 | false | true | write | - |
| `create_session_directory` | 494 | false | true | write | - |
| `read_session_file` | 376 | false | true | write | read_misannotated_destructive |
| `write_session_files` | 368 | false | true | write | - |
| `update_session_network_policy` | 3,013 | false | true | write | mega_schema |
| `create_sandboxes_sessions_by_session_id_snapshot_v2` | 465 | false | true | write | - |
| `stop_session` | 344 | false | true | write | loose_input_schema |
| `create_sandboxes_v3` | 4,722 | false | true | write | mega_schema, optional_scope_on_write |
| `create_sandboxes_sessions_by_session_id_snapshot_v3` | 519 | false | true | write | verbose_description |
| `create_sandboxes_v4` | 4,849 | false | true | write | mega_schema, verbose_description, optional_scope_on_write |
| `create_or_transfer_domain` | 519 | false | true | write | verbose_description, optional_scope_on_write |
| `artifact_query` | 322 | false | true | write | optional_scope_on_write, read_misannotated_destructive |
| `record_events` | 682 | false | true | write | optional_scope_on_write |
| `issue_cert` | 298 | false | true | write | optional_scope_on_write |
| `verify_project_domain` | 390 | false | true | write | loose_input_schema |
| `upsert_ai_gateway_budget` | 862 | false | true | write | verbose_description, god_upsert_tool, optional_scope_on_write |
| `upsert_ai_gateway_budget_default` | 704 | false | true | write | verbose_description, god_upsert_tool, optional_scope_on_write |
| `replace_domain_dns_records` | 263 | false | true | write | optional_scope_on_write |
| `accept_project_transfer_request` | 821 | false | true | write | verbose_description, optional_scope_on_write |
| `stage_redirects` | 451 | false | true | write | optional_scope_on_write |
| `update_edge_config` | 369 | false | true | write | - |
| `stage_routes` | 708 | false | true | write | - |
| `create_flags_project_connection` | 477 | false | true | write | verbose_description |
| `create_flag` | 2,679 | false | true | write | mega_schema |
| `create_sdk_key` | 492 | false | true | write | - |
| `put_firewall_config` | 2,422 | false | true | write | mega_schema |
| `upload_artifact` | 560 | false | true | write | optional_scope_on_write |

## Reproduce and re-scan

```shell
npx @agentregistrar/cli score https://mcp.vercel.com --oauth
```
