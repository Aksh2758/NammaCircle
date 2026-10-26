<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture
- All demo data lives in src/lib/seed.ts and is persisted to localStorage via the StoreProvider in src/lib/store.tsx; no backend, so the prototype runs offline for demos.
- Signed-in pages wrap content in AppShell, which redirects to /login when no demo user is selected.
- Apartment-scoped writes, reads and membership are fail-closed in this offline prototype; local account selection and editable apartment names never constitute trusted resident authorization.
- StoreProvider exposes only visible posts, and PostCard repeats the check as defense in depth across feed, groups and profile.
- Location uses device GPS only, displays and optionally saves coordinates with the demo profile, and requires manual free-text address confirmation; no external geocoder is called because the offline prototype cannot enforce public-service aggregate quotas.
- Restore older default demo housing through the seed helper without replacing explicitly edited housing; this keeps saved posts and accounts intact across seed updates.
- Post translation uses feature-detected browser Translator only; no chargeable server endpoints exist, and model downloads require confirmation.
