# Remaining features
- [x] Clarified GPS versus address detection; tested coordinate capture/save/reload/removal, arbitrary-locality registration and posting, 3 apartment / 2 own house / 1 rented house groups, denial recovery and 575px layout; 15 regression tests passed with zero browser errors or paid requests.
- [x] GPS button and editable housing/area details; tested rented-house registration and housing edits.
- [x] Area/apartment tabs, audience selection, groups and fail-closed apartment locks; tested posting, likes, comments, saves, blocked private posting and group join.
- [x] Persistent ten-language picker and no-charge browser translation control; tested Hindi persistence and cancelled model-download state.
- [x] Existing-page browser checks and ten passing regression tests; zero page errors or paid API requests.
- [ ] Automatic address autofill — blocked by absence of an approved free service with app-wide quota controls.
- [ ] Real private apartment access — blocked by offline demo architecture; requires trusted sign-in and resident authorization.
- [ ] Universal post translation/full-site localization — browser language support varies; other pages still contain English and native-source translation is not configured.
- [ ] Published-site device permissions and supported browser translation — must be checked on the published HTTPS site.