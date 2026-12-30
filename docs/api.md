# Server API

What the web app expects from the back end. `web/mock/server.mjs` is a temporary,
in-memory version of it. All paths are under `/api` and use JSON.

The session is a cookie (HttpOnly). If the server sets an `XSRF-TOKEN` cookie, the
app sends it back in the `X-XSRF-TOKEN` header (Laravel's convention).

| Method | Path | Who | Result |
|---|---|---|---|
| GET | `/branding` | anyone | `{ "name": string, "logo_url": string or null }` |
| GET | `/branding/logo` | anyone | the logo image |
| POST | `/login` `{username, password}` | anyone | the user, or 422 |
| GET | `/me` | signed in | the user, or 401 |
| POST | `/logout` | signed in | 204 |
| POST | `/settings/branding` | super admin | the new branding |

User: `{ "name", "username", "role", "branch" }`. Roles: `super_admin`,
`branch_manager`, `supervisor`, `pharmacist`, `cashier`.

`POST /settings/branding` is `multipart/form-data` with `name` (1 to 60 characters),
and optionally `logo` or `remove_logo=1`.

Errors are `{ "message": string }`, shown to the person as written.

## Rules the real back end must keep

- Check the role on the server. Hiding a menu item is not protection.
- Accept only PNG, JPEG and WebP logos up to 1 MB, checked by file content. No SVG.
- Change nothing if any field is invalid.
- Limit repeated failed sign-ins (the stand-in does not).
- Store password hashes, and create the first super admin with a setup command
  rather than a built-in password.
