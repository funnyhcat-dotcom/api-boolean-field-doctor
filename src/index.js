const CHECKS = [
  { id: 'true-false', points: 12, message: 'Explains true/false semantics.', test: t => /(true|false|boolean)/i.test(t) && /(means|semantic|when true|when false|enabled|disabled)/i.test(t) },
  { id: 'defaults', points: 10, message: 'Documents defaults.', test: t => /(default|defaults to|if omitted|omitted|missing|server default)/i.test(t) },
  { id: 'null-omitted', points: 9, message: 'Distinguishes null and omitted.', test: t => /(null|nullable|omitted|missing|unset|clear)/i.test(t) },
  { id: 'naming', points: 9, message: 'Documents boolean naming.', test: t => /(is_|has_|can_|should_|enabled|active|boolean naming|prefix)/i.test(t) },
  { id: 'negative-booleans', points: 8, message: 'Warns about negative booleans.', test: t => /(negative boolean|avoid.*disabled|avoid.*not_|is_not|disable|inverse|double negative)/i.test(t) },
  { id: 'request-response', points: 8, message: 'Covers request vs response behavior.', test: t => /(request|response|read-only|write-only|computed|client can set|server returns)/i.test(t) },
  { id: 'examples', points: 10, message: 'Includes concrete examples.', test: t => /(curl|```json|```bash|PATCH\s+\/|POST\s+\/)/i.test(t) && /(true|false)/i.test(t) },
  { id: 'validation-errors', points: 9, message: 'Shows validation errors.', test: t => /(400|422|invalid boolean|expected boolean|error|validation|string)/i.test(t) && /```json/i.test(t) },
  { id: 'filtering', points: 6, message: 'Explains boolean filters.', test: t => /(filter|query|is_active=true|enabled=false|true\/false|boolean query)/i.test(t) },
  { id: 'tri-state', points: 6, message: 'Covers tri-state when applicable.', test: t => /(tri-state|three-state|unknown|unset|null|inherit|auto)/i.test(t) },
  { id: 'compatibility', points: 6, message: 'Mentions compatibility/versioning.', test: t => /(version|backward compatible|breaking|deprecat|migration|default change)/i.test(t) },
  { id: 'openapi-sdk', points: 5, message: 'Mentions schema/SDK.', test: t => /(OpenAPI|JSON Schema|SDK|generated client|type boolean|schema)/i.test(t) },
  { id: 'security-impact', points: 2, message: 'Mentions security-sensitive booleans.', test: t => /(security|admin|public|private|permission|dangerous|feature flag)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditBooleanFieldDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(boolean|true|false)/i.test(text) && !/(default|omitted|missing)/i.test(text)) warnings.push('Boolean docs should define defaults and omitted behavior.');
  if (/(null|nullable|unset)/i.test(text) && !/(tri-state|unknown|inherit|clear|omitted)/i.test(text)) warnings.push('Nullable boolean docs should explain tri-state/null semantics.');
  if (/(disabled|not_|is_not|no_)/i.test(text) && !/(negative boolean|avoid|inverse|double negative)/i.test(text)) warnings.push('Negative boolean names should be explicitly justified or avoided.');
  if (/(admin|public|private|permission|security)/i.test(text) && !/(authorization|safe default|review|dangerous)/i.test(text)) warnings.push('Security-sensitive boolean docs should state safe defaults and authorization impact.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'true-false': 'Explain what true and false mean for every boolean field, not just the field name.',
    defaults: 'Document default value and server behavior when the field is omitted or missing.',
    'null-omitted': 'Distinguish null, omitted, unset, clear, and false behavior.',
    naming: 'Document boolean naming conventions such as is_, has_, can_, should_, enabled, or active.',
    'negative-booleans': 'Avoid or explain negative booleans such as disabled, not_allowed, is_not_public, and double negatives.',
    'request-response': 'Clarify whether the boolean is client-settable, read-only, computed, write-only, request-only, or response-only.',
    examples: 'Add JSON/curl examples for true, false, omitted, null, and update behavior.',
    'validation-errors': 'Show 400/422 errors for strings like "true", numbers like 1, null when not nullable, and invalid types.',
    filtering: 'Document boolean filter/query syntax such as ?is_active=true and accepted true/false literals.',
    'tri-state': 'Explain tri-state booleans, unknown, inherit, auto, unset, and nullable behavior if used.',
    compatibility: 'Mention compatibility/versioning when changing defaults, nullability, or meaning of a boolean.',
    'openapi-sdk': 'Keep OpenAPI/JSON Schema boolean type definitions and SDK/generated client behavior aligned.',
    'security-impact': 'Explain safe defaults and authorization impact for booleans like is_admin, public, private, or feature flags.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-boolean-field-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
