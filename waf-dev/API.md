# Backend API for the WAF site

The frontend is ready. Set the URLs in `js/main.js` (`API_URL`, `MEMBERS_API`) and `js/join.js` (`JOIN_URL`) once these exist. Errors are always `{ "ok": false, "error": "message for the user" }`.

## Public
**POST /api/contact** (JSON `{ name, email, message }`) returns `{ ok: true }`.

**POST /api/members/join** (multipart/form-data). Saves the submission as `pending`. It is never public until an admin approves it.
- Fields: `name` (required, max 60), `role` (required, max 60), `bio` (max 160), `github`, `linkedin` (https links only), `invite_code` (required), `consent` (must be present), `photo` (JPEG file).
- Returns 201 `{ ok: true }`. Wrong invite code: 403. Bad input: 400. Too many tries: 429.

**GET /api/members** returns approved members only, oldest first:
`[ { "name", "role", "bio", "photo": "https://.../uploads/abc123.jpg", "github", "linkedin" } ]`

## Admin (needs `Authorization: Bearer <ADMIN_TOKEN>`)
- `GET /api/admin/members?status=pending` lists submissions.
- `POST /api/admin/members/{id}/approve` and `/reject`.
- `DELETE /api/admin/members/{id}` removes a member and their photo.

## Rules the backend must enforce (never trust the browser)
- Check the invite code against an environment variable or a table of one-time codes.
- Photos: limit the size (1 MB), check the real file type, re-encode with an image library (this removes hidden metadata), save under a random file name and never reuse the uploaded name.
- Allow only `https://` links, trim and limit all text, and use parameterised SQL.
- Rate-limit `/join` and `/contact` per IP, and allow CORS only from the site's own address.
- Keep `ADMIN_TOKEN`, the invite code and database settings in environment variables, never in the repo.
- Serve everything over HTTPS (GitHub Pages blocks calls to plain http).
- Store only what the form asks for. No passwords, ID numbers or phone numbers.

## Table: members
`id, name, role, bio, github, linkedin, photo_path, status (pending/approved/rejected), created_at`
