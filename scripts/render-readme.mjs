#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const SERVERS_DIR = path.join(ROOT_DIR, "servers");
const README_PATH = path.join(ROOT_DIR, "README.md");

const START_MARKER = "<!-- LEADERBOARD:START -->";
const END_MARKER = "<!-- LEADERBOARD:END -->";

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function escapeCell(value) {
  return String(value).replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function extractTopFinding(raw, report) {
  const explicit =
    report.headlineFinding ??
    raw.headlineFinding ??
    report.topFinding ??
    raw.topFinding;
  if (typeof explicit === "string" && explicit.trim().length > 0) {
    return explicit.trim();
  }

  if (Array.isArray(report.topIssues) && report.topIssues.length > 0) {
    return String(report.topIssues[0]).trim();
  }

  const checks = [];
  if (Array.isArray(report.checks ?? raw.checks)) {
    checks.push(...(report.checks ?? raw.checks));
  } else if (Array.isArray(report.pillars ?? raw.pillars)) {
    for (const pillar of report.pillars ?? raw.pillars) {
      if (isPlainObject(pillar) && Array.isArray(pillar.checks)) {
        checks.push(...pillar.checks);
      }
    }
  }

  const deductions = checks
    .filter((check) => {
      if (!isPlainObject(check) || check.notEvaluated === true) return false;
      const awarded = check.pointsAwarded ?? check.score;
      const maxPts = check.pointsMax ?? check.maxPoints;
      const deducted = check.pointsDeducted ?? 0;
      if (maxPts === 0) return deducted > 0;
      return typeof awarded === "number" && typeof maxPts === "number" && awarded < maxPts;
    })
    .sort((a, b) => {
      const maxA = a.pointsMax ?? a.maxPoints ?? 0;
      const maxB = b.pointsMax ?? b.maxPoints ?? 0;
      const lossA = maxA === 0 ? (a.pointsDeducted ?? 0) : maxA - (a.pointsAwarded ?? a.score ?? 0);
      const lossB = maxB === 0 ? (b.pointsDeducted ?? 0) : maxB - (b.pointsAwarded ?? b.score ?? 0);
      return lossB - lossA;
    });

  if (deductions.length === 0) {
    return "No deductions";
  }

  const top = deductions[0];
  return top.summary ?? top.title ?? top.id ?? "Deduction recorded";
}

function extractAnnotationsPct(raw, report, toolCount) {
  const directPct =
    report.metrics?.annotationCoveragePct ??
    report.annotationsPercent ??
    raw.annotationsPercent ??
    report.stats?.annotationsPercent;
  if (typeof directPct === "number") {
    return `${Math.round(directPct)}%`;
  }

  const ratio =
    report.annotatedRatio ??
    raw.annotatedRatio ??
    report.stats?.annotatedRatio;
  if (typeof ratio === "number") {
    return `${Math.round(ratio <= 1 ? ratio * 100 : ratio)}%`;
  }

  const annotatedCount =
    report.metrics?.annotatedTools ??
    report.annotatedTools ??
    raw.annotatedTools;
  if (typeof annotatedCount === "number" && toolCount > 0) {
    return `${Math.round((annotatedCount / toolCount) * 100)}%`;
  }

  const tools = report.tools ?? raw.tools;
  if (Array.isArray(tools) && tools.length > 0) {
    const count = tools.filter(
      (tool) =>
        isPlainObject(tool) &&
        (typeof tool.rawReadOnlyHint === "boolean" ||
          typeof tool.readOnlyHint === "boolean" ||
          typeof tool.annotations?.readOnlyHint === "boolean"),
    ).length;
    return `${Math.round((count / tools.length) * 100)}%`;
  }

  return "n/a";
}

function extractWagCell(report, transport) {
  if (transport === "stdio") {
    return { cell: "Stdio", isAuthHttp: false, wagSupported: false };
  }
  const wagStatus = report.probeSummary?.wagStatus;
  if (wagStatus === "not_applicable") {
    return { cell: "Public", isAuthHttp: false, wagSupported: false };
  }
  if (wagStatus === "supported" || report.probeSummary?.supportsWag === true) {
    return { cell: "Supported", isAuthHttp: true, wagSupported: true };
  }
  if (wagStatus === "partial_jwt_bearer") {
    return { cell: "Partial", isAuthHttp: true, wagSupported: false };
  }
  const wagCheck = Array.isArray(report.checks)
    ? report.checks.find((c) => c.id === "auth.wag_support")
    : undefined;
  if (wagCheck && /public read-only/i.test(wagCheck.summary ?? "")) {
    return { cell: "Public", isAuthHttp: false, wagSupported: false };
  }
  if (wagCheck?.passed) {
    return { cell: "Supported", isAuthHttp: true, wagSupported: true };
  }
  if (wagCheck && wagCheck.pointsAwarded > 0) {
    return { cell: "Partial", isAuthHttp: true, wagSupported: false };
  }
  return { cell: "No", isAuthHttp: transport === "http", wagSupported: false };
}

function loadServerEntries() {
  if (!fs.existsSync(SERVERS_DIR)) {
    return [];
  }

  const dirs = fs
    .readdirSync(SERVERS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name);

  const entries = [];
  for (const slug of dirs) {
    const reportPath = path.join(SERVERS_DIR, slug, "report.json");
    if (!fs.existsSync(reportPath)) {
      continue;
    }

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const report = isPlainObject(raw.report) ? raw.report : raw;

    const name = String(raw.name ?? report.serverName ?? report.name ?? slug);
    const grade = String(report.grade ?? raw.grade ?? "?");
    const score = Number(report.score ?? raw.score ?? 0);
    const hardCapped = Boolean(report.hardCapped ?? raw.hardCapped);
    const transport = String(raw.transport ?? report.transport ?? "unknown");
    const toolsList = report.tools ?? raw.tools;
    const toolCount = Number(
      report.metrics?.totalTools ??
        report.toolCount ??
        raw.toolCount ??
        (Array.isArray(toolsList) ? toolsList.length : 0),
    );
    const rawTokens = Number(
      report.metrics?.totalTokens ??
        report.rawTokens ??
        raw.rawTokens ??
        report.totalTokens ??
        raw.totalTokens ??
        0,
    );
    const annotationsPct = extractAnnotationsPct(raw, report, toolCount);
    const topFinding = extractTopFinding(raw, report);
    const wag = extractWagCell(report, transport);

    entries.push({
      slug,
      name,
      grade,
      score,
      hardCapped,
      transport,
      wagCell: wag.cell,
      isAuthHttp: wag.isAuthHttp,
      wagSupported: wag.wagSupported,
      toolCount,
      rawTokens,
      annotationsPct,
      topFinding,
    });
  }

  entries.sort((a, b) => {
    const effA = a.hardCapped ? Math.min(a.score, 69) : a.score;
    const effB = b.hardCapped ? Math.min(b.score, 69) : b.score;
    if (effB !== effA) return effB - effA;
    if (b.score !== a.score) return b.score - a.score;
    return a.slug.localeCompare(b.slug, "en");
  });

  return entries;
}

function renderLeaderboardBlock(entries) {
  if (entries.length === 0) {
    return [
      "Graded servers: 0 | Scoring rules: v3.0 | Auto-generated from `servers/*/report.json`",
      "",
      "No servers published yet. Run `npx @agentregistrar/cli score ... --export-dir servers/<slug>` and `node scripts/render-readme.mjs` to add the first entry.",
    ].join("\n");
  }

  const authHttpCount = entries.filter((e) => e.isAuthHttp).length;
  const wagSupportedCount = entries.filter((e) => e.wagSupported).length;

  const lines = [
    `Graded servers: ${entries.length} | WAG-ready remote servers: ${wagSupportedCount}/${authHttpCount} | Scoring rules: v3.0 | Auto-generated from \`servers/*/report.json\``,
    "",
    "| Grade | Score | Server | Transport | WAG | Tools | Raw Tokens | Annotations % | Top Finding | Web Report |",
    "| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |",
  ];

  for (const entry of entries) {
    const serverLink = `[${escapeCell(entry.name)}](servers/${entry.slug}/README.md)`;
    const webLink = `[agentregistrar.dev/scorecard/${entry.slug}](https://agentregistrar.dev/scorecard/${entry.slug})`;
    lines.push(
      `| \`${escapeCell(entry.grade)}\` | ${entry.score}/100 | ${serverLink} | ${escapeCell(entry.transport)} | ${escapeCell(entry.wagCell)} | ${entry.toolCount.toLocaleString("en-US")} | ${entry.rawTokens.toLocaleString("en-US")} | ${escapeCell(entry.annotationsPct)} | ${escapeCell(entry.topFinding)} | ${webLink} |`,
    );
  }

  return lines.join("\n");
}

function main() {
  if (!fs.existsSync(README_PATH)) {
    console.error("README.md not found.");
    process.exit(1);
  }

  const readme = fs.readFileSync(README_PATH, "utf8");
  const startIdx = readme.indexOf(START_MARKER);
  const endIdx = readme.indexOf(END_MARKER);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    console.error(`Missing or malformed ${START_MARKER} ... ${END_MARKER} markers in README.md.`);
    process.exit(1);
  }

  const entries = loadServerEntries();
  const rendered = renderLeaderboardBlock(entries);
  const before = readme.slice(0, startIdx + START_MARKER.length);
  const after = readme.slice(endIdx);
  const updated = `${before}\n${rendered}\n${after}`;

  if (updated !== readme) {
    fs.writeFileSync(README_PATH, updated, "utf8");
    console.log(`Updated README.md leaderboard with ${entries.length} server(s).`);
  } else {
    console.log(`README.md leaderboard is up to date (${entries.length} server(s)).`);
  }
}

main();
