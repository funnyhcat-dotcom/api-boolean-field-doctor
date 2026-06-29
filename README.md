# api-boolean-field-doctor

A tiny zero-dependency CLI that grades API documentation for boolean fields. It helps teams make true/false semantics, defaults, null vs omitted, naming, request/response behavior, filters, validation errors, and compatibility explicit.

## Why people use it

Boolean docs should answer:

- What does `true` mean?
- What does `false` mean?
- What is the default when omitted?
- Is `null` allowed?
- Is the boolean request-settable or response-only?
- Are negative booleans avoided?
- Are string values like `"true"` rejected?

`api-boolean-field-doctor` turns those into a repeatable score.

## Run

```bash
npx api-boolean-field-doctor docs/booleans.md
npx api-boolean-field-doctor README.md --min-score 90
npx api-boolean-field-doctor docs/booleans.md --json
```

No dependencies. Node.js 18+.

## What it checks

- True/false semantics
- Defaults and omitted behavior
- Null, nullable, unset, clear, tri-state
- Boolean naming conventions: `is_`, `has_`, `can_`, `should_`, `enabled`, `active`
- Negative boolean warnings
- Request vs response, read-only/computed/write-only fields
- Concrete JSON and curl examples
- Validation errors for invalid boolean types
- Boolean query filters
- Tri-state/unknown/inherit/auto behavior
- Compatibility/versioning for default/nullability/meaning changes
- OpenAPI/JSON Schema and SDK generated clients
- Security-sensitive booleans such as `is_public`, `is_admin`, feature flags

## CLI

```text
api-boolean-field-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]
```

Exit codes:

- `0` passes the minimum score
- `1` fails the minimum score
- `2` invalid CLI usage or unreadable file

## Development

```bash
npm test
npm run check
```

## License

MIT
