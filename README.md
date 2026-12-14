# Haveli Mitters Cricket Club

The public portal uses the supplied React design in src/portal.jsx. Run npm ci, npm test and npm run build. Serve dist over HTTP. The included GitHub Pages workflow builds the project on a push to main. The entry points are index.html, index.html#/team, index.html#/live-score and admin.html.

Use your existing Supabase login. Apply sql/club.sql once to the existing HM v3 database for trials, protected portraits, messages, treasury and poll totals. The script does not recreate users or restore old records. Do not run setup or first-owner for an existing deployment.

Admin → Players controls the active, published lineup through In Squad, leadership and display order. Admin → Club & toss manages site colours, banner, club details, news and announcements. Live scoring uses the existing Supabase scorer. After 24 hours without an update a match drops from the live banner until the scorer updates it.
