# ToolLedger next update (ready-to-upload patch)

Included:
- `index.html`: adds a real hero section and accessible search/filter layout.
- `styles.css`: responsive Aurora visual system for desktop and mobile.
- `app.js`: preserves search + currency filtering, but safely creates cards with DOM APIs and `textContent` instead of injecting spreadsheet values into `innerHTML`.
- Unverified entries are excluded from public listings. A clear empty state appears until at least one record is genuinely verified.

## Apply safely
1. Download and extract `toolledger-next-update.zip`.
2. In GitHub, open `forexgoldtools/toolledger-site` on the `main` branch.
3. Replace only `index.html`, `styles.css`, and `app.js` with these files.
4. Do NOT replace `tools.json`; its records are still unverified and should remain unchanged.
5. Review the three file diffs, then commit.
6. Check the live site on desktop and mobile after deployment.

This package has not been deployed. No repository files were changed by creating this package.
