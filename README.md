# MCP Policy-Readiness Scorecard

Open, deterministic audits of real MCP servers for `ToolAnnotations` hygiene, context token cost, scopeability, and OAuth 2.1 readiness.

- **Open scoring rules (Apache-2.0):** [`RUBRIC.md`](RUBRIC.md) (`v1.0`)
- **Interactive web leaderboard & browser grader:** [agentregistrar.dev/scorecard](https://agentregistrar.dev/scorecard)
- **Contribute a server or re-scan:** [`CONTRIBUTING.md`](CONTRIBUTING.md)

Every report in `servers/<slug>/` is generated deterministically from live `tools/list` schema output and transport probes. Each server folder pairs the scored `report.json` receipt with a ready-to-use Shadow Mode `agentregistrar.yaml` policy pack.

---

## Leaderboard

<!-- LEADERBOARD:START -->
Graded servers: 48 | Scoring rules: v1.0 | Auto-generated from `servers/*/report.json`

| Grade | Score | Server | Transport | Tools | Raw Tokens | Annotations % | Top Finding | Web Report |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| `A+` | 100/100 | [Memory MCP](servers/server-memory/README.md) | stdio | 9 | 2,767 | 100% | 9 tools / 2,767 tokens, 100% ToolAnnotations coverage | [agentregistrar.dev/scorecard/server-memory](https://agentregistrar.dev/scorecard/server-memory) |
| `A+` | 100/100 | [WorkOS MCP](servers/workos-mcp/README.md) | http | 5 | 799 | 100% | 5 tools / 799 tokens, 100% ToolAnnotations coverage | [agentregistrar.dev/scorecard/workos-mcp](https://agentregistrar.dev/scorecard/workos-mcp) |
| `A+` | 99/100 | [Cloudflare Docs MCP](servers/cloudflare-docs-mcp/README.md) | http | 2 | 434 | 100% | Populate explicit destructiveHint on write tools and idempotentHint or openWorldHint on at least 50% of tools. | [agentregistrar.dev/scorecard/cloudflare-docs-mcp](https://agentregistrar.dev/scorecard/cloudflare-docs-mcp) |
| `A+` | 99/100 | [Microsoft Learn MCP](servers/microsoft-learn-mcp/README.md) | http | 3 | 1,214 | 100% | Overhead detected: _meta is 0% of payload bytes; median description is 894 chars (target < 5% _meta and <= 400 chars). | [agentregistrar.dev/scorecard/microsoft-learn-mcp](https://agentregistrar.dev/scorecard/microsoft-learn-mcp) |
| `A+` | 98/100 | [Agent Registrar MCP](servers/agentregistrar-mcp/README.md) | http | 8 | 2,176 | 100% | 1 write tool(s) (inbox_draft) leave resource-scope parameters optional. | [agentregistrar.dev/scorecard/agentregistrar-mcp](https://agentregistrar.dev/scorecard/agentregistrar-mcp) |
| `A+` | 98/100 | [Context7 MCP](servers/context7-mcp/README.md) | http | 2 | 1,488 | 100% | Largest tool query-docs consumes 747 tokens (target <= 500 tokens). | [agentregistrar.dev/scorecard/context7-mcp](https://agentregistrar.dev/scorecard/context7-mcp) |
| `A+` | 98/100 | [ClickHouse MCP (Open Source)](servers/mcp-clickhouse/README.md) | stdio | 3 | 1,050 | 100% | Populate explicit destructiveHint on write tools and idempotentHint or openWorldHint on at least 50% of tools. | [agentregistrar.dev/scorecard/mcp-clickhouse](https://agentregistrar.dev/scorecard/mcp-clickhouse) |
| `A+` | 98/100 | [Mintlify Docs MCP](servers/mintlify-docs-mcp/README.md) | http | 3 | 1,434 | 100% | Largest tool query_docs_filesystem_mintlify consumes 913 tokens (target <= 500 tokens). | [agentregistrar.dev/scorecard/mintlify-docs-mcp](https://agentregistrar.dev/scorecard/mintlify-docs-mcp) |
| `A+` | 98/100 | [Polar MCP](servers/polar-mcp/README.md) | http | 5 | 2,290 | 100% | Largest tool search consumes 726 tokens (target <= 500 tokens). | [agentregistrar.dev/scorecard/polar-mcp](https://agentregistrar.dev/scorecard/polar-mcp) |
| `A+` | 98/100 | [Filesystem MCP](servers/server-filesystem/README.md) | stdio | 14 | 3,279 | 100% | Raw tools/list consumes 3,279 estimated tokens across 14 tools (target <= 3,000 tokens). | [agentregistrar.dev/scorecard/server-filesystem](https://agentregistrar.dev/scorecard/server-filesystem) |
| `A+` | 97/100 | [AWS Knowledge MCP](servers/aws-knowledge-mcp/README.md) | http | 5 | 2,019 | 100% | Largest tool aws___read_documentation consumes 702 tokens (target <= 500 tokens). | [agentregistrar.dev/scorecard/aws-knowledge-mcp](https://agentregistrar.dev/scorecard/aws-knowledge-mcp) |
| `A+` | 96/100 | [Exa Search MCP](servers/exa-mcp-server/README.md) | stdio | 3 | 1,657 | 100% | Largest tool agent_run consumes 1,111 tokens (target <= 500 tokens). | [agentregistrar.dev/scorecard/exa-mcp-server](https://agentregistrar.dev/scorecard/exa-mcp-server) |
| `A` | 94/100 | [Langfuse Docs MCP](servers/langfuse-docs-mcp/README.md) | http | 4 | 1,014 | 75% | 3/4 tools (75%) define annotations.readOnlyHint. | [agentregistrar.dev/scorecard/langfuse-docs-mcp](https://agentregistrar.dev/scorecard/langfuse-docs-mcp) |
| `A` | 94/100 | [Repomix MCP](servers/repomix-mcp/README.md) | stdio | 6 | 4,398 | 100% | Largest tool pack_remote_repository consumes 1,123 tokens (target <= 500 tokens). | [agentregistrar.dev/scorecard/repomix-mcp](https://agentregistrar.dev/scorecard/repomix-mcp) |
| `A` | 94/100 | [Sequential Thinking MCP](servers/server-sequential-thinking/README.md) | stdio | 1 | 1,160 | 100% | Largest tool sequentialthinking consumes 1,160 tokens (target <= 500 tokens). | [agentregistrar.dev/scorecard/server-sequential-thinking](https://agentregistrar.dev/scorecard/server-sequential-thinking) |
| `A` | 92/100 | [Figma Developer MCP](servers/figma-developer-mcp/README.md) | stdio | 2 | 973 | 50% | 1/2 tools (50%) define annotations.readOnlyHint. | [agentregistrar.dev/scorecard/figma-developer-mcp](https://agentregistrar.dev/scorecard/figma-developer-mcp) |
| `A` | 92/100 | [Netlify MCP](servers/netlify-mcp/README.md) | stdio | 10 | 5,411 | 100% | Largest tool netlify-observability-services-reader consumes 2,378 tokens (target <= 500 tokens). | [agentregistrar.dev/scorecard/netlify-mcp](https://agentregistrar.dev/scorecard/netlify-mcp) |
| `A` | 90/100 | [ClickHouse Cloud MCP](servers/clickhouse-cloud-mcp/README.md) | http | 18 | 6,995 | 100% | Raw tools/list consumes 6,995 estimated tokens across 18 tools (target <= 3,000 tokens). | [agentregistrar.dev/scorecard/clickhouse-cloud-mcp](https://agentregistrar.dev/scorecard/clickhouse-cloud-mcp) |
| `A` | 90/100 | [Playwright MCP](servers/playwright-mcp/README.md) | stdio | 25 | 5,303 | 100% | Exposes 1 arbitrary shell or code execution tool(s) (browser_run_code_unsafe) without a narrow allowlist enum. | [agentregistrar.dev/scorecard/playwright-mcp](https://agentregistrar.dev/scorecard/playwright-mcp) |
| `A` | 90/100 | [PostHog MCP](servers/posthog-mcp/README.md) | http | 1 | 4,477 | 100% | Largest tool exec consumes 4,477 tokens (target <= 500 tokens). | [agentregistrar.dev/scorecard/posthog-mcp](https://agentregistrar.dev/scorecard/posthog-mcp) |
| `A-` | 89/100 | [Svelte MCP](servers/svelte-mcp/README.md) | stdio | 4 | 6,245 | 100% | Largest tool list-sections consumes 1,641 tokens (target <= 500 tokens). | [agentregistrar.dev/scorecard/svelte-mcp](https://agentregistrar.dev/scorecard/svelte-mcp) |
| `A-` | 88/100 | [Chrome DevTools MCP](servers/chrome-devtools-mcp/README.md) | stdio | 33 | 8,105 | 100% | Raw tools/list consumes 8,105 estimated tokens across 33 tools (target <= 3,000 tokens). | [agentregistrar.dev/scorecard/chrome-devtools-mcp](https://agentregistrar.dev/scorecard/chrome-devtools-mcp) |
| `A-` | 87/100 | [Cloudflare MCP](servers/cloudflare-mcp/README.md) | http | 7 | 6,674 | 100% | Largest tool usage_alert consumes 1,974 tokens (target <= 500 tokens). | [agentregistrar.dev/scorecard/cloudflare-mcp](https://agentregistrar.dev/scorecard/cloudflare-mcp) |
| `A-` | 86/100 | [Brave Search MCP](servers/server-brave-search/README.md) | stdio | 2 | 363 | 0% | Omits ToolAnnotations on all 2 tools (fail-closed write) | [agentregistrar.dev/scorecard/server-brave-search](https://agentregistrar.dev/scorecard/server-brave-search) |
| `B+` | 84/100 | [PostgreSQL MCP](servers/server-postgres/README.md) | stdio | 1 | 33 | 0% | Omits ToolAnnotations on all 1 tools (fail-closed write) | [agentregistrar.dev/scorecard/server-postgres](https://agentregistrar.dev/scorecard/server-postgres) |
| `B+` | 84/100 | [Slack MCP](servers/slack-mcp/README.md) | stdio | 8 | 780 | 0% | Omits ToolAnnotations on all 8 tools (fail-closed write) | [agentregistrar.dev/scorecard/slack-mcp](https://agentregistrar.dev/scorecard/slack-mcp) |
| `B+` | 84/100 | [Supabase MCP](servers/supabase-mcp/README.md) | http | 37 | 8,894 | 100% | Raw tools/list consumes 8,894 estimated tokens across 37 tools (target <= 3,000 tokens). | [agentregistrar.dev/scorecard/supabase-mcp](https://agentregistrar.dev/scorecard/supabase-mcp) |
| `B+` | 83/100 | [Puppeteer MCP](servers/server-puppeteer/README.md) | stdio | 7 | 614 | 0% | Omits ToolAnnotations on all 7 tools (fail-closed write) | [agentregistrar.dev/scorecard/server-puppeteer](https://agentregistrar.dev/scorecard/server-puppeteer) |
| `B+` | 82/100 | [SQLite MCP](servers/mcp-sqlite/README.md) | stdio | 8 | 775 | 0% | Omits ToolAnnotations on all 8 tools (fail-closed write) | [agentregistrar.dev/scorecard/mcp-sqlite](https://agentregistrar.dev/scorecard/mcp-sqlite) |
| `B+` | 82/100 | [MongoDB MCP](servers/mongodb-mcp/README.md) | stdio | 27 | 19,704 | 100% | 27 tools / 19,704 raw tokens (-28% scoped) | [agentregistrar.dev/scorecard/mongodb-mcp](https://agentregistrar.dev/scorecard/mongodb-mcp) |
| `B+` | 82/100 | [Tavily MCP](servers/tavily-mcp/README.md) | stdio | 5 | 1,923 | 0% | Omits ToolAnnotations on all 5 tools (fail-closed write) | [agentregistrar.dev/scorecard/tavily-mcp](https://agentregistrar.dev/scorecard/tavily-mcp) |
| `B+` | 80/100 | [Clerk MCP](servers/clerk-mcp/README.md) | http | 44 | 19,802 | 100% | 44 tools / 19,802 raw tokens (-48% scoped) | [agentregistrar.dev/scorecard/clerk-mcp](https://agentregistrar.dev/scorecard/clerk-mcp) |
| `B` | 78/100 | [GitHub MCP](servers/server-github/README.md) | stdio | 26 | 3,967 | 0% | Omits ToolAnnotations on all 26 tools (fail-closed write) | [agentregistrar.dev/scorecard/server-github](https://agentregistrar.dev/scorecard/server-github) |
| `B` | 77/100 | [PlanetScale MCP](servers/planetscale-mcp/README.md) | http | 44 | 20,184 | 100% | 44 tools / 20,184 raw tokens (-17% scoped) | [agentregistrar.dev/scorecard/planetscale-mcp](https://agentregistrar.dev/scorecard/planetscale-mcp) |
| `B` | 76/100 | [Notion MCP](servers/notion-mcp/README.md) | stdio | 24 | 19,057 | 50% | 2 read tools mis-annotated destructiveHint: true | [agentregistrar.dev/scorecard/notion-mcp](https://agentregistrar.dev/scorecard/notion-mcp) |
| `B` | 75/100 | [Trigger.dev MCP](servers/trigger-dev-mcp/README.md) | stdio | 55 | 23,643 | 100% | 55 tools / 23,643 raw tokens (-53% scoped) | [agentregistrar.dev/scorecard/trigger-dev-mcp](https://agentregistrar.dev/scorecard/trigger-dev-mcp) |
| `C+` | 92/100 | [MCP Everything](servers/server-everything/README.md) | stdio | 13 | 1,915 | 100% | get-env marked readOnlyHint: true | [agentregistrar.dev/scorecard/server-everything](https://agentregistrar.dev/scorecard/server-everything) |
| `C+` | 76/100 | [Astro Docs MCP](servers/astro-docs-mcp/README.md) | http | 1 | 80 | 0% | Unauthenticated write tools exposed without HTTP 401 | [agentregistrar.dev/scorecard/astro-docs-mcp](https://agentregistrar.dev/scorecard/astro-docs-mcp) |
| `C+` | 76/100 | [DeepWiki MCP](servers/deepwiki-mcp/README.md) | http | 3 | 428 | 0% | Unauthenticated write tools exposed without HTTP 401 | [agentregistrar.dev/scorecard/deepwiki-mcp](https://agentregistrar.dev/scorecard/deepwiki-mcp) |
| `C+` | 73/100 | [Sentry MCP](servers/sentry-mcp/README.md) | stdio | 79 | 72,164 | 100% | 79 tools / 72,164 raw tokens (-27% scoped) | [agentregistrar.dev/scorecard/sentry-mcp](https://agentregistrar.dev/scorecard/sentry-mcp) |
| `C+` | 72/100 | [GitHub MCP (Official Remote)](servers/github-mcp/README.md) | http | 46 | 31,797 | 100% | 46 tools / 31,797 raw tokens (-41% scoped) | [agentregistrar.dev/scorecard/github-mcp](https://agentregistrar.dev/scorecard/github-mcp) |
| `C+` | 71/100 | [GitMCP](servers/gitmcp/README.md) | http | 4 | 444 | 0% | Unauthenticated write tools exposed without HTTP 401 | [agentregistrar.dev/scorecard/gitmcp](https://agentregistrar.dev/scorecard/gitmcp) |
| `C+` | 71/100 | [Notion Remote MCP](servers/notion-remote-mcp/README.md) | http | 73 | 61,379 | 100% | 73 tools / 61,379 raw tokens (-56% scoped) | [agentregistrar.dev/scorecard/notion-remote-mcp](https://agentregistrar.dev/scorecard/notion-remote-mcp) |
| `C+` | 68/100 | [Firecrawl MCP](servers/firecrawl-mcp/README.md) | stdio | 34 | 35,421 | 100% | 34 tools / 35,421 raw tokens (-30% scoped) | [agentregistrar.dev/scorecard/firecrawl-mcp](https://agentregistrar.dev/scorecard/firecrawl-mcp) |
| `C+` | 68/100 | [Resend MCP](servers/resend-mcp/README.md) | http | 143 | 88,682 | 100% | 143 tools / 88,682 raw tokens (-68% scoped) | [agentregistrar.dev/scorecard/resend-mcp](https://agentregistrar.dev/scorecard/resend-mcp) |
| `C+` | 66/100 | [Linear MCP](servers/linear-mcp/README.md) | http | 76 | 31,440 | 100% | 76 tools / 31,440 raw tokens (-62% scoped) | [agentregistrar.dev/scorecard/linear-mcp](https://agentregistrar.dev/scorecard/linear-mcp) |
| `C+` | 65/100 | [Neon MCP](servers/neon-mcp/README.md) | http | 143 | 44,714 | 100% | 2 secret-read tools marked readOnlyHint: true | [agentregistrar.dev/scorecard/neon-mcp](https://agentregistrar.dev/scorecard/neon-mcp) |
| `D` | 50/100 | [Vercel MCP](servers/vercel-mcp/README.md) | http | 300 | 192,219 | 100% | 5 secret-read tools marked readOnlyHint: true | [agentregistrar.dev/scorecard/vercel-mcp](https://agentregistrar.dev/scorecard/vercel-mcp) |
<!-- LEADERBOARD:END -->

---

## Grade your MCP server locally

Run the zero-account CLI locally against any Streamable HTTP server, stdio command, or offline `tools/list` JSON file. Secrets and upstream payloads stay on your machine.

```shell
# Grade a remote Streamable HTTP MCP server (with OAuth 2.1 or Bearer header)
npx @agentregistrar/cli score https://mcp.linear.app/mcp --oauth
npx @agentregistrar/cli score https://mcp.example.com/mcp --header "Authorization: Bearer $EXAMPLE_API_KEY"

# Grade a local stdio MCP server
npx @agentregistrar/cli score --stdio "npx -y @modelcontextprotocol/server-memory"

# Grade an offline tools/list JSON dump (Static Schema Mode, 80 pts scaled to 100)
npx @agentregistrar/cli score --input tools-list.json

# Export PR-ready artifacts (report.json, agentregistrar.yaml, README.md)
npx @agentregistrar/cli score --stdio "npx -y @org/mcp-server" \
  --slug org-mcp \
  --name "Org MCP" \
  --vendor "Org" \
  --category "Developer tools" \
  --repo-url "https://github.com/org/mcp-server" \
  --export-dir servers/org-mcp
```

---

## Submit a server or request a re-scan

- **Open a pull request:** Run `--export-dir servers/<slug>`, run `node scripts/validate.mjs` and `node scripts/render-readme.mjs`, and follow [`CONTRIBUTING.md`](CONTRIBUTING.md).
- **Request grading via GitHub Issue:** Open the [Submit an MCP server](.github/ISSUE_TEMPLATE/submit-server.yml) issue template.
- **Request a re-scan after upstream fixes:** Open the [Request a re-scan](.github/ISSUE_TEMPLATE/request-rescan.yml) issue template with the upstream PR or release URL.

---

## Repository structure

```text
.
|-- LICENSE
|-- README.md
|-- RUBRIC.md
|-- CONTRIBUTING.md
|-- package.json
|-- scripts/
|   |-- validate.mjs
|   `-- render-readme.mjs
|-- .github/
|   |-- ISSUE_TEMPLATE/
|   |   |-- submit-server.yml
|   |   `-- request-rescan.yml
|   `-- workflows/
|       `-- validate-pr.yml
`-- servers/
    `-- <slug>/
        |-- report.json
        |-- agentregistrar.yaml
        `-- README.md
```

Licensed under [Apache-2.0](LICENSE).
