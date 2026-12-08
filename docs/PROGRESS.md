# Migration progress

## Current status — 3 December 2026

This section supersedes the dated historical status below.

- Repository owner is **hotelpremierbsl**; developer **avi22sh** retains write access.
- Approved PR #2 merged into the migration branch, then approved PR #1 merged into main. Main is `9c92e9e3dfa9fe33d14a2ea1c0ac08ab24806189`.
- Fresh [quality checks](https://github.com/hotelpremierbsl/Hotel-Premier/actions/runs/47087261435) passed: build, check, regression tests and Lighthouse.
- The [main release run](https://github.com/hotelpremierbsl/Hotel-Premier/actions/runs/47087502104) ran only its gate job. **Preflight and deploy were SKIPPED**. GO_LIVE remains absent/closed; no release was made.
- Netlify avinhdw/hotel-premier showed **Builds are stopped** before and after merging. Following explicit scope approval, the owner completed unlinking; Developer settings now shows **Current repository: Not linked**. Existing production remains published Nov 6 and returned HTTP 200. DNS is unchanged; manual deployment methods were not used.
- Working copy is F:/HOTEL PROJECTS/hotel-premier-work. Original C:/Projects/Hotel-Premier-PWA remains untouched.
- Old archives remain historical snapshots. The verified 3 December merged handover/checksum manifest represents checkpoint fcac0aa, before the later Netlify disconnection record; it was not overwritten. See the external NETLIFY-DISCONNECTED-2026-12-03.md for subsequent verification.
- Remaining hard stops: private owner account/2FA acceptance, production reviewer setup, compatible content publishing policy, previous-developer domain release, registrar/domain/DNS/HTTPS acceptance, target-device tests and explicit go-live approval. Do not change any confirmation flag merely because the repository transfer or merges succeeded.

## Historical record — retained for audit

Release gate CLOSED. Original C: source and main remain c7d4dc6. Work is on chore/domain-migration, draft PR #1 (https://github.com/avi22sh/Hotel-Premier/pull/1).

| Phase | Status |
| --- | --- |
| 0 Safety / latest-source parity | DONE |
| 1 Audit | DONE |
| 1B Read-only legacy comparison | DONE |
| 2 Cleanup | DONE |
| 3 Domain-ready PWA | DONE locally; domain cutover pending |
| 3B Content editor / publisher / room gallery | DONE locally; 91 regression suites pass |
| 4 / 4B / 4C Workflows / gate | DONE preparation; owner settings BLOCKED |
| 5 Testing | DONE local and remote quality checks; physical-device acceptance MANUAL |
| 6 Handover | DONE; dated archives/checksums outside Git |
| 7 Cutover | DONE instructions only; launch SKIPPED |
| 8 Branch / PR | DONE; draft, never merged |

Checkpoints: 45b3445 resumed cleanup/editor work; cf84c0f main integration; 85fd33c local safety/handover; cc168b3 recorded authorized Netlify build stop; cadfa35 synchronized verified cleanup and passed remote quality run 46617958759. The final documentation update follows that validated application revision.

Interrupted room-gallery saves, stale edits, variants/servings, same-batch publishing resume, closed-gate refusal and unfinished-batch build/preflight refusal are verified. No original source, private backup/publish JSON or legacy code/PIN was imported or altered.

Netlify incident resolved: automatic builds Stopped after refresh; owner removed unintended preview 6b0d66e121cde8fbe0c1c86d; both immutable and context URLs returned HTTP 404. Existing production/DNS unchanged. Final branch synchronization resumed only after these checks.

Remaining hard stops: owner/repo/reviewer identities, owner GitHub/registrar settings, previous-developer domain release, final HTTPS/device acceptance and explicit go-live. See FINAL_REPORT.md, OPEN_ISSUES.md and CUTOVER.md. No merge/deploy/Pages enablement, DNS change or release tag is authorized.

## Owner confirmation — 1 December 2026

The user confirmed hotelpremierbsl/Hotel-Premier as the intended destination. The hotel Chrome dashboard was signed in as hotelpremierbsl; the developer Chrome dashboard was independently observed signed in as avi22sh. Planned owner/developer reviewer identities are now recorded in release.config.json. All actual ownership, domain, production-reviewer and publishing-policy confirmations remain false, and goLive remains false. Identity fields describe the plan; they do not assert that transfer/settings are complete.

The user confirmed that the previous website developer has NOT yet released the domain and supplied remix-hotel-premier.zip. This is the legacy archive already compared read-only; receiving source files does not establish control of the registrar, DNS or current hosting. No legacy code, PIN or private backup is to be imported. Ask the previous developer to identify the current hosting/domain binding, registrar/DNS ownership and required handover, and preserve existing website/email service until a supervised cutover.

Next owner-only step: transfer existing avi22sh/Hotel-Premier to hotelpremierbsl, rather than creating an unrelated empty repository. Before submitting, record current Pages/hosting settings and keep deployment gates closed; GitHub repository redirects do not redirect the old GitHub Pages site. Review continuity of the existing guest URL before transfer. Follow https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository . No transfer or GitHub/account/DNS settings action was performed by the agent.

The verified 1 December handover archives remain snapshots of 56fe7d8; this subsequent owner-plan update is a separate reviewed-branch change. Do not describe those archives as containing this update.

## Verified repository transfer — 1 December 2026

The owner accepted the transfer. GitHub API independently confirms public repository hotelpremierbsl/Hotel-Premier is owned by hotelpremierbsl. Developer avi22sh retains write access. Draft PR #1 moved to https://github.com/hotelpremierbsl/Hotel-Premier/pull/1 and remains open, draft and unmerged. Main remains c7d4dc66e0935f91cf1ce95b61fe4eb234282508; the prepared branch retains its history. The F: working-copy origin now uses https://github.com/hotelpremierbsl/Hotel-Premier.git . The original C: source was not changed.

The raw local public release descriptor now identifies the new owner/repository but still has goLive=false and preparedOnly=true. release.config.json retains every confirmation false: GitHub ownership has been observed, but the combined owner/2FA acceptance checklist and remaining domain/reviewer/publishing checks have not been completed. Do not infer that domain registration or current website hosting transferred with the Git repository. The previous developer has not confirmed domain handover.

No merge, deployment, DNS, production-reviewer or publishing-policy setting was changed. The narrow scope allowed repository ownership transfer only. Account security/registrar actions and final go-live remain owner-only hard stops. Future repository links use hotelpremierbsl/Hotel-Premier. Earlier archives and commit links remain historical snapshots; use any later post-transfer archive/checksum record for the current connection details.

## Guest navigation and delivery refinements — 8 December 2026

Owner approved a three-choice top Enquiry panel, original logo birds above the header M, selected delivery-button exclusions, the canonical Veg Pride Special Signature photo, More-open highlighting, removal of the tariff plan selector, and mobile-refresh investigation.

Implemented these changes on codex/guest-navigation-dec8. Delivery buttons follow the selected papad option; other requested groups omit the partner action row entirely. Signature artwork reads the editable grouped menu option so replaced or removed photos stay synchronized. The tariff selector is removed while both RO and CP rates remain visible. Refresh sets route visibility before content hydration, keeps loading status outside document flow, and uses manual history scroll restoration to prevent competing position changes.

Validation: 96/96 regression suites passed, including focused delivery/variant/photo coverage. Standard public-build checks passed with 0 errors and the existing icon-512 size warning. Local browser checks at 375px confirmed header birds, centered enquiry choices with a visible close control, room/group/restaurant transitions, papad button hide/restore, dark styling, More-open underline and secondary active state, visible RO/CP cards, refresh recovery with no active dialog or scroll lock, and an empty browser error log. Desktop layout was restored after testing. Physical iPhone/Safari acceptance remains a manual check.

Permanent production domain was verified on 7 December as https://www.hotelpremier.in/ with apex HTTPS redirect and retained QR entry routes. The authorized portable Vercel deployment is independent of the unchanged GitHub reviewed-content gate. No DNS, account access, router configuration, private Admin data, rates or menu descriptions were changed in this refinement.

## Logo placement correction — 8 December 2026
The owner clarified that logo birds belong only in the bottom/footer wordmark. Restored the pre-refinement header markup, sizing/overflow behavior and content-name synchronization. Footer birds and all other approved guest-interface improvements remain unchanged. Build and focused header/footer checks passed.

## Complete footer bird artwork — 8 December 2026
The owner reported that only one footer bird was visible. Replaced the offset crop of the full logo with a dedicated self-contained SVG view of the unchanged original bird group. Increased the displayed group to 64×39 and reserved footer clearance. Browser visually confirmed all four original birds on a 375px layout in light and dark modes. The top header remains unchanged. Public build and artwork rendering passed.

## Mobile footer compatibility — 8 December 2026
The owner still could not see the bird group on a mobile phone. Changed the footer to a direct transparent PNG of the unchanged original four-bird silhouette, with the existing gold finish baked into the image. This avoids mobile SVG image/mask differences entirely. Increased the displayed group to 72×44 for the smaller birds to remain distinguishable. A new unique asset address avoids reuse of the older artwork. Header unchanged. Build and transparent-image verification passed; actual affected phone verification remains with the owner.

## iPhone screenshot clipping correction — 8 December 2026
Owner screenshot showed only the bottom bird despite current assets being deployed. Previous mask/image replacement left the artwork nested inside the glossy text span. Changed footer structure to three text cells and a separate direct IMG in its own 44px grid row above M, outside all text-clipping ancestors. Preview confirmed all four birds, loaded direct image, no mask and no background-clip:text ancestor at 375px. Header unchanged. Build and HTML validation passed. Actual affected iPhone must still confirm the visual result.

## Approved universal brand image — 8 December 2026
Applied the owner-approved enlarged identity to sharing metadata, browser favicons, iPhone touch icon and PWA/shortcut icons. Same approved image throughout, with maskable crop protection. New versioned asset names and updated legacy icon files replace the P crest without modifying the website header/footer or stable URLs. See BRAND-IMAGE.md for the approved prompt, exports and verification.

## Permanent room QR restoration — 8 December 2026

Separated the public owner-verified room register from the unconfigured secure Wi-Fi backend, which had prevented room selection in QR Studio. Added the 14 verified room IDs/categories in public settings, validated category references, room concierge actions, six section destinations and fixed permanent-domain QR generation. Existing reception and restaurant link formats remain unchanged. Retired-room records retain a reception fallback instead of reusing IDs.

Prepared an offline export script for 22 public destinations with raw SVG/PNG, approved-brand print cards, A5 HTML and an exact destination manifest. Generated artifacts stay outside Git in .cache. All 97 regression suites and standard public build checks passed (0 errors, 0 warnings). Phone-camera and physical print acceptance remain manual. No private backups, Wi-Fi credentials, router/POS settings, DNS or release-gate settings were changed. See PERMANENT-QRS.md.

## Approved branded startup loader - 9 December 2026

Implemented the owner-approved refined light/dark loading identity on codex/branded-startup-loader: original bird silhouette above M, polished gold wordmark, restrained light pass and clear status. Self-contained system-font styling follows the early saved/system theme. The loader ends on actual application readiness with no forced minimum display time. It does not change QR URLs, routing or page scroll settings.

Startup now catches failures across public content, app construction, app readiness and final hydration. A 12-second watchdog offers a translated Retry action if loading stalls; a late successful load still dismisses the recovery state. Temporary keyboard inert states are released at readiness, pre-existing inert states are preserved, reduced motion removes transitions, and cached-page return restarts the watchdog only while needed. English, Hindi and Marathi preference text is supported without reading private CRM data.

Validation: 98/98 regression suites passed. Standard build/public checks passed with 0 errors and 0 warnings. Local browser checks confirmed restaurant QR entry, mobile refresh, no leftover loader/inert states or console errors, light/dark styling at 375px, and no overlap at 812x375 landscape. Retry reload and late completion were exercised in a local-only inspection page. That page is excluded from source and removed by the final build. Physical iPhone/Android acceptance remains manual.

Prepared locally only. No push, PR, deployment, DNS, release-gate, production setting or private Admin data change is authorized by this checkpoint. Await owner publishing approval.
