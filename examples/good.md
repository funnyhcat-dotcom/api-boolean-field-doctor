# Boolean fields

Boolean fields must document what `true` and `false` mean. Do not rely on the field name alone.

## Field table

| Field | Type | Default | Nullable | Meaning |
|---|---|---|---|---|
| `is_active` | boolean | `true` | no | `true` means the resource can be used; `false` means it is disabled. |
| `has_overdue_invoice` | boolean | computed | no | Response-only computed flag. |
| `can_export` | boolean | computed | no | Response-only permission result for the current actor. |
| `email_notifications_enabled` | boolean | `false` | no | Client-settable user preference. |
| `marketing_consent` | boolean/null | `null` | yes | Tri-state: `true` consented, `false` declined, `null` unknown/unset. |
| `is_public` | boolean | `false` | no | Security-sensitive: `true` exposes the object publicly. |

## Naming convention

Use positive boolean names with `is_`, `has_`, `can_`, `should_`, or clear adjectives such as `enabled` and `active`. Avoid negative booleans like `disabled`, `not_allowed`, or `is_not_public` because they create inverse logic and double negatives. If a legacy negative boolean exists, document the inverse meaning explicitly.

## Null, omitted, and defaults

For create requests, omitted booleans use the documented server default. `false` is an explicit value and is not the same as omitted. `null` is accepted only for nullable tri-state fields such as `marketing_consent`; for non-nullable fields, `null` returns validation errors. Use PATCH omission to leave the field unchanged; use `null` only when the field explicitly supports clear/unset.

```json
{
  "email_notifications_enabled": false,
  "marketing_consent": null,
  "is_public": false
}
```

## Request and response behavior

`email_notifications_enabled`, `marketing_consent`, and `is_public` are client-settable request fields. `has_overdue_invoice` and `can_export` are read-only computed response fields. Clients must not send read-only booleans in requests.

```bash
curl -X PATCH 'https://api.example.com/v1/users/usr_123/preferences' \
  -H 'Content-Type: application/json' \
  --data '{"email_notifications_enabled":true,"marketing_consent":false}'
```

## Filtering

Boolean query filters accept lowercase `true` and `false` only: `?is_active=true` or `?email_notifications_enabled=false`. Strings such as `yes`, `no`, `1`, and `0` are rejected.

## Validation errors

```json
{
  "error": {
    "code": "invalid_boolean",
    "message": "Expected a JSON boolean",
    "details": [
      { "field": "email_notifications_enabled", "reason": "expected boolean, got string \"true\"" },
      { "field": "is_active", "reason": "null is not allowed" },
      { "field": "can_export", "reason": "read-only response field cannot be set" }
    ]
  }
}
```

Invalid booleans return `422`.

## OpenAPI, SDKs, compatibility, and security

OpenAPI and JSON Schema define these fields as `type: boolean` and mark nullable fields explicitly. Generated SDKs use native boolean types. Changing a default, nullability, or true/false meaning is a breaking change. Security-sensitive booleans such as `is_public` and `is_admin` require safe defaults, authorization checks, and review before enabling.
