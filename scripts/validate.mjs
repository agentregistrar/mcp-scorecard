#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const SERVERS_DIR = path.join(ROOT_DIR, "servers");

const VALID_GRADES = new Set([
  "A+",
  "A",
  "A-",
  "B+",
  "B",
  "B-",
  "C+",
  "C",
  "C-",
  "D",
  "F",
]);

const SECRET_PATTERNS = [
  {
    name: "Private key block",
    regex: /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/g,
  },
  {
    name: "Raw Bearer token",
    regex: /\bBearer\s+(?!\$[A-Z0-9_{}])(?!<[A-Za-z0-9_-]+>)([A-Za-z0-9._~+/=-]{20,})/gi,
    filter: (_match, token) =>
      !/^(?:resource_metadata|authorization_uri|error_description)$/i.test(token),
  },
  {
    name: "sk- / Stripe API key",
    regex: /\b(?:sk-(?:proj-|ant-|live-|test-)?[A-Za-z0-9_-]{16,}|(?:rk|pk)_(?:live|test)_[A-Za-z0-9]{16,})\b/g,
  },
  {
    name: "GitHub token",
    regex: /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g,
  },
  {
    name: "Slack token",
    regex: /\b(?:xox[baprs]-[A-Za-z0-9-]{10,}|xapp-[A-Za-z0-9-]{10,})\b/g,
  },
  {
    name: "Notion token",
    regex: /\b(?:ntn_[A-Za-z0-9]{20,}|secret_[A-Za-z0-9]{20,})\b/g,
  },
  {
    name: "Linear API key",
    regex: /\blin_api_[A-Za-z0-9]{20,}\b/g,
  },
  {
    name: "AWS access key",
    regex: /\bAKIA[0-9A-Z]{16}\b/g,
  },
  {
    name: "Google API key",
    regex: /\bAIza[0-9A-Za-z_-]{30,}\b/g,
  },
  {
    name: "JWT token",
    regex: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  },
  {
    name: "URL embedded credentials",
    regex: /\b(?:https?|postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|redis|rediss):\/\/([^/\s:@"'`<>]+):([^/\s@"'`<>]+)@/gi,
    filter: (_match, _user, pass) => !isPlaceholderValue(pass),
  },
  {
    name: "Query-string secret",
    regex: /[?&](?:api_key|apikey|token|access_token|secret|client_secret|password|passwd|key|auth)=([^&\s"'`<>]{6,})/gi,
    filter: (_match, group1) => !isPlaceholderValue(group1),
  },
];

const MISPLACED_TARGET_KEYS = new Set([
  "allowed_tools",
  "denied_tools",
  "denied_databases",
  "stepup_tools",
  "argument_rules",
  "sql_policy",
  "max_access",
  "rate_limits",
  "default_action",
  "allow_read_only",
  "require_signed_agent_token",
  "priority",
  "policy_rules",
]);

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPlaceholderValue(raw) {
  const value = String(raw).trim().replace(/^["']|["']$/g, "");
  if (!value) return true;
  if (/^\$\{?[A-Z0-9_]+\}?$/.test(value)) return true;
  if (/^<[A-Za-z0-9_.-]+>$/.test(value)) return true;
  if (/^(REDACTED|EXAMPLE|YOUR_[A-Z0-9_]+|PLACEHOLDER)$/i.test(value)) return true;
  return false;
}

function listFilesRecursive(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function computeUncappedGrade(score) {
  if (score >= 95) return "A+";
  if (score >= 90) return "A";
  if (score >= 85) return "A-";
  if (score >= 80) return "B+";
  if (score >= 75) return "B";
  if (score >= 70) return "B-";
  if (score >= 65) return "C+";
  if (score >= 60) return "C";
  if (score >= 55) return "C-";
  if (score >= 45) return "D";
  return "F";
}

function scanSecretsInFile(filePath, relPath, errors) {
  const content = fs.readFileSync(filePath, "utf8");
  for (const pattern of SECRET_PATTERNS) {
    pattern.regex.lastIndex = 0;
    let match;
    while ((match = pattern.regex.exec(content)) !== null) {
      if (pattern.filter && !pattern.filter(...match)) {
        continue;
      }
      const lineNum = content.slice(0, match.index).split("\n").length;
      errors.push(`${relPath}:${lineNum}: potential leaked secret (${pattern.name})`);
      break;
    }
  }
}

function normalizePillars(report, raw) {
  const rawPillars = report.pillars ?? raw.pillars;
  if (Array.isArray(rawPillars)) {
    return rawPillars;
  }
  if (isPlainObject(rawPillars)) {
    return Object.entries(rawPillars).map(([id, value]) =>
      isPlainObject(value) ? { id, ...value } : { id },
    );
  }
  return null;
}

function collectAllChecks(report, raw, pillars) {
  const topChecks = report.checks ?? raw.checks;
  if (Array.isArray(topChecks) && topChecks.length > 0) {
    return topChecks.map((check) => ({
      check,
      pillarId: check?.pillar ?? check?.pillarId ?? null,
    }));
  }
  const checks = [];
  if (Array.isArray(pillars)) {
    for (const pillar of pillars) {
      if (isPlainObject(pillar) && Array.isArray(pillar.checks)) {
        for (const check of pillar.checks) {
          checks.push({ check, pillarId: pillar.id });
        }
      }
    }
  }
  return checks;
}

function validateReportJson(slug, filePath, errors) {
  const relPath = `servers/${slug}/report.json`;
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    errors.push(`${relPath}: invalid JSON (${err.message})`);
    return;
  }

  if (!isPlainObject(raw)) {
    errors.push(`${relPath}: root value must be a JSON object`);
    return;
  }

  const hasWrappedEntry = isPlainObject(raw.report);
  const report = hasWrappedEntry ? raw.report : raw;

  if (hasWrappedEntry) {
    if (raw.schemaVersion !== 1) {
      errors.push(`${relPath}: schemaVersion must be 1 (got ${JSON.stringify(raw.schemaVersion)})`);
    }
    if (raw.yamlSource !== "curated" && raw.yamlSource !== "auto-generated") {
      errors.push(`${relPath}: yamlSource must be "curated" or "auto-generated" (got ${JSON.stringify(raw.yamlSource)})`);
    }
    if (typeof raw.testedAt !== "string" || raw.testedAt.trim().length === 0) {
      errors.push(`${relPath}: missing non-empty "testedAt"`);
    }
    if (raw.labFieldNotes !== undefined && !Array.isArray(raw.labFieldNotes)) {
      errors.push(`${relPath}: labFieldNotes must be an array`);
    }
  }

  const declaredSlug = raw.slug ?? report.slug;
  if (declaredSlug !== undefined && declaredSlug !== slug) {
    errors.push(`${relPath}: slug "${declaredSlug}" does not match directory "${slug}"`);
  }
  if (hasWrappedEntry && typeof report.slug === "string" && report.slug !== slug) {
    errors.push(`${relPath}: report.slug "${report.slug}" does not match directory "${slug}"`);
  }

  const name = raw.name ?? report.serverName ?? report.name;
  if (typeof name !== "string" || name.trim().length === 0) {
    errors.push(`${relPath}: missing non-empty "name" / "serverName"`);
  }

  const rubricVersion = report.rubricVersion ?? raw.rubricVersion;
  if (rubricVersion !== "2.0") {
    errors.push(`${relPath}: rubricVersion must be "2.0" (got ${JSON.stringify(rubricVersion)})`);
  }

  const mode = report.mode ?? raw.mode;
  if (mode !== "full" && mode !== "static_schema") {
    errors.push(`${relPath}: mode must be "full" or "static_schema" (got ${JSON.stringify(mode)})`);
  }

  const transport = report.transport ?? raw.transport;
  if (mode === "full") {
    if (transport !== "http" && transport !== "stdio") {
      errors.push(`${relPath}: transport in full mode must be "http" or "stdio" (got ${JSON.stringify(transport)})`);
    }
  } else if (transport !== "http" && transport !== "stdio" && transport !== "unknown") {
    errors.push(`${relPath}: transport must be "http", "stdio", or "unknown" (got ${JSON.stringify(transport)})`);
  }

  const score = report.score ?? raw.score;
  if (typeof score !== "number" || !Number.isInteger(score) || score < 0 || score > 100) {
    errors.push(`${relPath}: score must be an integer 0..100 (got ${JSON.stringify(score)})`);
  }

  const grade = report.grade ?? raw.grade;
  if (typeof grade !== "string" || !VALID_GRADES.has(grade)) {
    errors.push(`${relPath}: invalid letter grade ${JSON.stringify(grade)}`);
  }

  if (report.uncappedGrade !== undefined) {
    if (typeof report.uncappedGrade !== "string" || !VALID_GRADES.has(report.uncappedGrade)) {
      errors.push(`${relPath}: invalid uncappedGrade ${JSON.stringify(report.uncappedGrade)}`);
    } else if (typeof score === "number" && report.uncappedGrade !== computeUncappedGrade(score)) {
      errors.push(
        `${relPath}: uncappedGrade "${report.uncappedGrade}" inconsistent with score ${score}`,
      );
    }
  }

  if (isPlainObject(report.metrics)) {
    for (const metricKey of ["totalTools", "totalTokens", "annotationCoveragePct"]) {
      if (typeof report.metrics[metricKey] !== "number" || report.metrics[metricKey] < 0) {
        errors.push(`${relPath}: report.metrics.${metricKey} must be a non-negative number`);
      }
    }
  }

  const pillars = normalizePillars(report, raw);
  if (!pillars || pillars.length === 0) {
    errors.push(`${relPath}: missing non-empty "pillars" array or object`);
    return;
  }

  let totalAwarded = 0;
  let totalMax = 0;
  for (const pillar of pillars) {
    if (!isPlainObject(pillar)) {
      errors.push(`${relPath}: pillar entry must be an object`);
      continue;
    }
    const pillarLabel = pillar.id ?? pillar.label ?? pillar.name ?? "unknown";
    const awarded = pillar.pointsAwarded ?? pillar.score ?? pillar.awarded;
    const maxPts = pillar.pointsMax ?? pillar.maxPoints ?? pillar.max;
    const evaluated = pillar.evaluated !== false && maxPts !== 0;

    if (!evaluated) {
      continue;
    }

    if (
      typeof awarded !== "number" ||
      typeof maxPts !== "number" ||
      awarded < 0 ||
      maxPts <= 0 ||
      awarded > maxPts + 1e-6
    ) {
      errors.push(
        `${relPath}: pillar "${pillarLabel}" has invalid points (awarded=${awarded}, max=${maxPts})`,
      );
      continue;
    }

    if (Array.isArray(pillar.checks)) {
      let checkAwardedSum = 0;
      let checkDeductedSum = 0;
      let checkMaxSum = 0;
      for (const check of pillar.checks) {
        if (check?.notEvaluated === true) continue;
        const cAwarded = check?.pointsAwarded ?? check?.score ?? 0;
        const cMax = check?.pointsMax ?? check?.maxPoints ?? 0;
        if (cMax === 0) {
          const cDeducted = check?.pointsDeducted ?? 0;
          if (
            typeof cAwarded !== "number" ||
            cAwarded !== 0 ||
            typeof cDeducted !== "number" ||
            cDeducted < 0
          ) {
            errors.push(`${relPath}: gate check "${check?.id ?? "unknown"}" has invalid points`);
          } else {
            checkDeductedSum += cDeducted;
          }
          continue;
        }
        if (
          typeof cAwarded !== "number" ||
          typeof cMax !== "number" ||
          cAwarded < 0 ||
          cMax < 0 ||
          cAwarded > cMax + 1e-6
        ) {
          errors.push(`${relPath}: check "${check?.id ?? "unknown"}" has invalid points`);
        } else {
          checkAwardedSum += cAwarded;
          checkMaxSum += cMax;
        }
      }
      const expectedPillarAwarded = Math.max(0, Math.round(checkAwardedSum - checkDeductedSum));
      if (Math.abs(expectedPillarAwarded - awarded) > 1e-6) {
        errors.push(
          `${relPath}: pillar "${pillarLabel}" pointsAwarded (${awarded}) != net checks (${checkAwardedSum} - ${checkDeductedSum} = ${expectedPillarAwarded})`,
        );
      }
      if (Math.abs(checkMaxSum - maxPts) > 1e-6) {
        errors.push(
          `${relPath}: pillar "${pillarLabel}" pointsMax (${maxPts}) != sum of check max (${checkMaxSum})`,
        );
      }
    }

    totalAwarded += awarded;
    totalMax += maxPts;
  }

  if (mode === "full" && totalMax !== 100) {
    errors.push(`${relPath}: full mode pillars must sum to 100 max pts (got ${totalMax})`);
  }
  if (mode === "static_schema" && totalMax !== 80) {
    errors.push(`${relPath}: static_schema mode pillars must sum to 80 max pts (got ${totalMax})`);
  }

  if (typeof report.rawPointsAwarded === "number" && Math.abs(report.rawPointsAwarded - totalAwarded) > 1e-6) {
    errors.push(
      `${relPath}: rawPointsAwarded (${report.rawPointsAwarded}) != pillar sum (${totalAwarded})`,
    );
  }
  if (typeof report.rawPointsMax === "number" && report.rawPointsMax !== totalMax) {
    errors.push(`${relPath}: rawPointsMax (${report.rawPointsMax}) != pillar max (${totalMax})`);
  }

  if (typeof score === "number" && totalMax > 0) {
    const expectedScore =
      mode === "static_schema"
        ? Math.round((totalAwarded / 80) * 100)
        : Math.round(totalAwarded);
    if (expectedScore !== score) {
      errors.push(
        `${relPath}: score (${score}) does not match pillar sum (${totalAwarded}/${totalMax} -> ${expectedScore})`,
      );
    }
  }

  const allChecks = collectAllChecks(report, raw, pillars);
  const failedCriticalChecks = allChecks.filter(({ check }) => {
    if (!isPlainObject(check) || check.notEvaluated === true) return false;
    if (check.criticalFlag === true) return true;
    if (check.severity !== "critical") return false;
    if (check.passed === false || check.status === "fail") return true;
    const cAwarded = check.pointsAwarded ?? check.score;
    const cMax = check.pointsMax ?? check.maxPoints;
    const cDeducted = check.pointsDeducted ?? 0;
    if (cMax === 0) return cDeducted > 0;
    return typeof cAwarded === "number" && typeof cMax === "number" && cAwarded < cMax;
  });

  const criticalReasons = report.criticalReasons ?? raw.criticalReasons;
  const criticalFlags = report.criticalFlags ?? raw.criticalFlags;
  const hardCapReason = report.hardCapReason ?? raw.hardCapReason;
  const hasCriticalFail =
    failedCriticalChecks.length > 0 ||
    (Array.isArray(criticalReasons) && criticalReasons.length > 0) ||
    (Array.isArray(criticalFlags) && criticalFlags.length > 0) ||
    (typeof hardCapReason === "string" && hardCapReason.trim().length > 0);

  if (typeof score === "number" && VALID_GRADES.has(grade)) {
    const uncappedGrade = computeUncappedGrade(score);
    const expectedGrade = hasCriticalFail && score >= 70 ? "C+" : uncappedGrade;
    if (grade !== expectedGrade) {
      errors.push(
        `${relPath}: grade "${grade}" inconsistent with score ${score} and criticalFail=${hasCriticalFail} (expected "${expectedGrade}")`,
      );
    }
    const hardCapped = report.hardCapped ?? raw.hardCapped;
    if (typeof hardCapped === "boolean") {
      const shouldBeHardCapped = hasCriticalFail && score >= 70;
      if (hardCapped !== shouldBeHardCapped) {
        errors.push(
          `${relPath}: hardCapped (${hardCapped}) inconsistent with score ${score} and criticalFail=${hasCriticalFail}`,
        );
      }
    }
  }
}

function validateAgentRegistrarYaml(slug, filePath, errors) {
  const relPath = `servers/${slug}/agentregistrar.yaml`;
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);

  const firstContentLine = lines.find((line) => {
    const trimmed = line.trim();
    return trimmed.length > 0 && !trimmed.startsWith("#");
  });

  if (!firstContentLine || !/^version:\s*1(?:\s*(?:#.*)?)?$/.test(firstContentLine.trim())) {
    errors.push(`${relPath}: must start with "version: 1" as the first non-comment YAML key`);
  }

  if (!/^targets:\s*(?:#.*)?$/m.test(content)) {
    errors.push(`${relPath}: missing top-level "targets:" key`);
  }

  if (!/^policy_rules:\s*(?:#.*)?$/m.test(content)) {
    errors.push(`${relPath}: missing top-level "policy_rules:" key`);
  }

  let currentTopKey = null;
  let inSensitiveMap = false;
  let sensitiveMapIndent = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith("#")) {
      continue;
    }

    const indent = line.length - line.trimStart().length;
    if (indent === 0) {
      const topMatch = /^([a-zA-Z0-9_-]+):/.exec(trimmed);
      currentTopKey = topMatch ? topMatch[1] : null;
      inSensitiveMap = false;
      continue;
    }

    if (currentTopKey === "targets") {
      const keyMatch = /^([a-zA-Z0-9_-]+):/.exec(trimmed);
      if (keyMatch && MISPLACED_TARGET_KEYS.has(keyMatch[1])) {
        errors.push(
          `${relPath}:${i + 1}: "${keyMatch[1]}" must be under top-level policy_rules:, not nested under targets:`,
        );
      }

      if (keyMatch && (keyMatch[1] === "env" || keyMatch[1] === "headers")) {
        inSensitiveMap = true;
        sensitiveMapIndent = indent;
        continue;
      }

      if (inSensitiveMap) {
        if (indent <= sensitiveMapIndent) {
          inSensitiveMap = false;
        } else {
          const kvMatch = /^([A-Za-z0-9_.-]+):\s*(.+)$/.exec(trimmed);
          if (kvMatch) {
            const [, keyName, rawVal] = kvMatch;
            const valWithoutComment = rawVal.replace(/\s+#.*$/, "").trim();
            const unquoted = valWithoutComment.replace(/^["']|["']$/g, "");
            if (/^Authorization$/i.test(keyName)) {
              const bearerMatch = /^Bearer\s+(.+)$/i.exec(unquoted);
              if (bearerMatch && !isPlaceholderValue(bearerMatch[1])) {
                errors.push(
                  `${relPath}:${i + 1}: header "${keyName}" must use a $ENV_VAR placeholder instead of a literal token`,
                );
              }
            } else if (
              /(token|secret|key|pass|auth|cred)/i.test(keyName) &&
              unquoted !== "{}" &&
              !isPlaceholderValue(unquoted)
            ) {
              errors.push(
                `${relPath}:${i + 1}: sensitive key "${keyName}" must use a $ENV_VAR placeholder instead of a literal value`,
              );
            }
          }
        }
      }
    }
  }
}

function main() {
  if (!fs.existsSync(SERVERS_DIR)) {
    console.log("No servers/ directory found; 0 servers validated.");
    process.exit(0);
  }

  const serverDirs = fs
    .readdirSync(SERVERS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, "en"));

  if (serverDirs.length === 0) {
    console.log("No server directories found under servers/; 0 servers validated.");
    process.exit(0);
  }

  const errors = [];

  for (const slug of serverDirs) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
      errors.push(`servers/${slug}: slug must match /^[a-z0-9][a-z0-9-]*$/`);
    }

    const dirPath = path.join(SERVERS_DIR, slug);
    const requiredFiles = ["report.json", "agentregistrar.yaml", "README.md"];

    for (const filename of requiredFiles) {
      const filePath = path.join(dirPath, filename);
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        errors.push(`servers/${slug}/${filename}: missing required file`);
      } else if (fs.readFileSync(filePath, "utf8").trim().length === 0) {
        errors.push(`servers/${slug}/${filename}: file must not be empty`);
      }
    }

    const allFiles = listFilesRecursive(dirPath);
    for (const filePath of allFiles) {
      const relPath = path.relative(ROOT_DIR, filePath).replace(/\\/g, "/");
      scanSecretsInFile(filePath, relPath, errors);
    }

    const reportPath = path.join(dirPath, "report.json");
    if (fs.existsSync(reportPath) && fs.statSync(reportPath).isFile()) {
      validateReportJson(slug, reportPath, errors);
    }

    const yamlPath = path.join(dirPath, "agentregistrar.yaml");
    if (fs.existsSync(yamlPath) && fs.statSync(yamlPath).isFile()) {
      validateAgentRegistrarYaml(slug, yamlPath, errors);
    }
  }

  if (errors.length > 0) {
    console.error(`Validation failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`- ${err}`);
    }
    process.exit(1);
  }

  console.log(`Validated ${serverDirs.length} server(s) cleanly.`);
}

main();
