# Stage 10C — final website QA and deployment readiness

Reviewed 18 November 2026 against `ff35b9dbd519772299762997b3449e1e49d56370`.

## Outcome and changes

Ready for owner review and a separately authorized hosted draft verification, **not an unconditional production sign-off**. No redesign, mobile/backend modification, Git checkpoint, push, deployment or cloud configuration change was performed.

- Updated root Next.js and matching eslint-config-next **16.4.3 → 16.4.5**, the first compatible patch for the documented advisory. Only their related lockfile entries changed; React and mobile dependencies were not upgraded.
- Added `role="group"` to the already-labelled professional portrait container so its accessible name has an appropriate semantic role. No visual change.
- Added build-only `netlify.toml`: root `npm run build`, `.next` publish directory, Node 24. Added `.netlify/` to ignored artifacts. These files do not link a site or initiate deployment.
- Added `scripts/verify-website-readiness.mjs` for production accessibility, links, fail-closed Admin, text-background contrast and synthetic performance checks. Test output stays in ignored `artifacts/stage10c/`.

## Security advisory

[GHSA-vc7v-qv4w-wrv8](https://github.com/vercel/next.js/security/advisories/GHSA-vc7v-qv4w-wrv8) is Moderate (CVSS 4.0 6.3), affecting Next.js >=16.2.0 through 16.4.4; the first patched compatible version is **16.4.5**. The described cache-key exposure requires Cache Components, nested `use cache` calls, root-parameter reads and delayed streamed metadata. No enabled Cache Components, `use cache`, `unstable_cache` or root-parameter cache use was found in Servify's application/configuration. The prerequisites were absent, but the installed affected framework was patched before deployment preparation.

Post-update npm audit: **0 production dependency findings**. Full audit retains **7 Moderate development-tool findings**, no High/Critical findings; they concern the TypeScript ESLint/minimatch chain. No unrelated tooling upgrade was introduced. An audit is a point-in-time advisory check, not proof of vulnerability absence.

## Verification

Passed on Next.js 16.4.5:

- `npm run lint`, `npm run typecheck`, `npm run build`: production build includes all **48 page routes**.
- `node scripts/verify-website-access.mjs` and `node scripts/verify-routes.mjs`: public routes, all protected routes, direct URL/RSC/prefetch, forged headers/cookies, method and authentication bypass cases; ephemeral authorized Admin session; isolated synthetic local-data preservation.
- `node scripts/verify-marketing.mjs` and `node scripts/verify-marketing-motion.mjs`: Home/About/Contact at **320, 390, 430, 768, 1024, 1440px**. Navigation, keyboard menu/Escape/focus restoration, skip links, audience tabs, FAQs, category/professional compositions, app CTAs, reduced motion, marquee pause/off-screen behaviour, no-JavaScript navigation, loaded fonts/images, no horizontal overflow or browser exceptions.
- New readiness check: **18 page/width states plus open mobile menus**, zero automatic axe WCAG A/AA/best-practice violations; all internal destination/fragment links resolve. Document language, distinct titles/descriptions and intended noindex state verified.
- Sampled contrast of hero text/CTA/notes, photo-overlay text and image captions passes relevant 3:1 or 4.5:1 thresholds (minimum sampled normal text 5.04:1). This supplements axe's incomplete gradient/image checks; it does not replace manual accessibility review. An early test measurement sampled adjacent headline glyphs as background; masking the entire heading corrected that harness artifact. Website colours were not changed.
- Genuine high-density Expo-web screen captures remain clear at expected display sizes, with full screenshot aspect ratio and approximately iPhone 11 physical proportions. These are existing app captures in illustrative hardware, **not physical-device screenshots or proof of native rendering**.
- All **44 legacy desktop page implementations** byte-equivalent after newline normalization against starting HEAD. Mobile, Supabase, domain repositories, brand tokens, route restrictions and Admin gate sources unchanged.

Readiness script uses existing installed axe/Sharp and an externally supplied Playwright runtime (`SERVIFY_PLAYWRIGHT_PATH` supports overriding the local fallback). Its isolated production server is stopped afterward. The normal website remains running at http://localhost:3001/.

### Synthetic performance (not hosted field data)

One cold browser context per page, 390×844, reduced motion, simulated 4× CPU / 1.6Mbps download / 100ms latency on local production output:

| Page | LCP | CLS | Response start | Transferred resources |
| --- | ---: | ---: | ---: | ---: |
| Home | 3.56s | 0.0020 | 103ms | 494KB |
| About | 1.62s | 0 | 102ms | 507KB |
| Contact | 2.24s | 0.0374 | 102ms | 486KB |

All three have low measured layout shift. Home LCP exceeds the 2.5s good threshold in this single synthetic run: assess hosted mobile performance and font delivery before claiming Core Web Vitals compliance. Existing local Inter Tight font is approximately 582KB; a reviewed WOFF2/subsetting opportunity remains, without changing typography. These are not p75 field measurements or a Lighthouse score. Optimized local imagery and responsive image delivery remain functional.

## Content and SEO

- Contact explicitly states that public contact channels are not available. No fake form, address, email submission success or operational support method is presented.
- Store URLs remain unset; App Store/Google Play availability is noninteractive. Marketing CTAs lead to truthful app information, not desktop marketplace or invented download destinations.
- Professional portraits are illustrations with their existing disclaimer; they do not claim real provider ratings, identities, verification or transactions.
- Three Pexels attribution links remain external provenance references. Internal links and local image delivery were tested; third-party page availability is not guaranteed by the application checks.
- Unique titles/descriptions and `en-NG` are present. **noindex, nofollow** remains intentional for preview. `robots.txt` and `sitemap.xml` currently return 404; no canonical production origin or Open Graph metadata is configured. Decide the approved production domain and indexing policy before a search-ready public launch; do not invent a domain or remove noindex automatically. Open Graph/social imagery and sitemap/robots setup remain launch tasks, not a hidden claim of SEO completion.

## Access controls and Netlify requirements

Local production verification confirms Customer/Professional/Auth workflows redirect server-side to app information, including RSC/prefetch requests. Admin and design-system access returns **503 when configuration is absent/malformed**, 401 for invalid configured authorization, and permits the isolated valid test credentials only. Private responses use no-store/noindex. Role cookies and injected headers do not grant access.

The operator gate is a server-only Basic credential wrapper around the preserved desktop prototype; it is **not Supabase staff authentication, MFA, or shared-data administration**. It must not be presented as a production staff identity system. No production credentials were generated or configured.

Read-only Netlify inspection found:

- Site `servify-website-preview`, no repository provider/URL, build hook or automatic Git deployment configuration; no site environment variables were configured.
- Existing build fields are unset. The newly added build file is local preparation only.
- Latest old ready draft is from **4 November 2026**, deployment `6aeb746d0daa715d921e73f4`. Its existing HTTPS preview returns **200 for `/customer/dashboard` and `/admin/dashboard`**. It predates Stage 10A and does not demonstrate the current guards. No live shared Admin authority was established by that old prototype, but the old preview must be replaced or retired through a separately approved action before declaring restricted hosted access complete.

For the next authorized deployment:

1. Build the **repository root website**, not `apps/mobile`, using the lockfile and matching Node 24 build environment. Use [Netlify's supported automatic Next.js/OpenNext integration](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/). It must package SSR/RSC, Proxy/middleware, image optimization, functions and static assets; do not static-export, directly upload raw `.next`, add an SPA catch-all, or pin the legacy adapter.
2. Keep manual draft deployment and Git integration disconnected unless separately approved. No custom domain or production release is authorized in this stage.
3. Marketing does not require Supabase credentials. Optional beta identity endpoint must continue failing closed when its public client configuration is absent. Never include mobile environment files, service-role keys, local environments, caches or artifacts in deployment input.
4. Leave `SERVIFY_ADMIN_USERNAME` / `SERVIFY_ADMIN_PASSWORD_SHA256` unset to keep Admin closed. If operator access is approved later, configure high-entropy server-only values through Netlify UI/API, context-specific and available to the appropriate Build/Functions scopes, never public-prefixed or committed. [Netlify runtime environment rules](https://docs.netlify.com/build/edge-functions/environment-variables/) require runtime variables through UI/CLI/API rather than assuming build-file variables reach middleware. Changes require a new deployment.
5. Current Proxy uses Node crypto without filesystem/native-addon dependencies. Adapter and runtime behaviour still require actual hosted tests: anonymous/forged/RSC access, malformed/missing configuration, authorized private responses, cache isolation, static assets/MIME, fonts/images, security headers, HTTPS and redirect behaviour. Local passing tests cannot certify an older hosted deployment.
6. Verify the updated anonymous draft URL first, then seek separate production approval. Check image/function/compute usage against the existing plan without upgrading or purchasing services.

## Blocking versus non-blocking limitations

**Before a production sign-off:** replace/retire old unrestricted preview with approval; test the approved current source on actual Netlify/OpenNext including route/Admin boundaries; settle public indexing/domain policy if launching for search. If operational public support or app distribution is expected, establish verified channels and genuine store URLs first. Their explicit unavailable states are acceptable for an informational controlled preview.

**Non-blocking for owner/local review:** Home's single-run LCP opportunity; development-only lint-tool advisories; social metadata; external attribution availability; native Safari/VoiceOver review outstanding. Perform physical Safari checks for font rendering, image crops, zoom/text resizing, orientation, sticky navigation, touch marquee pause and reduced-motion settings. VoiceOver should verify menu announcements/focus, tabs/FAQ, illustrative-image descriptions and screenshot reading order. Automated Chrome results do not certify these.

Mobile beta limitations (SMTP/recovery, image inspection, signed-link behaviour, native accessibility and physical interruption/two-phone tests) remain documented in the existing beta records and were not changed or re-tested as website deployment claims.

## Recommended next checkpoint

Owner review → separately approved Git checkpoint → authorized manual hosted draft with current source → hosted security/assets/accessibility validation and old-preview disposition → separate production release decision. No Stage 10D work started. Existing local records and active mobile environment were not reset or migrated.

## Local heading reveal refinement — 1 December 2026 (approved 2 December 2026)

Added a dependency-free `TextReveal` enhancement inspired by the Wrenly reference's staggered lettering. Public Home, About and Contact hero headings rise/fade character by character (800ms per glyph, 520ms total stagger); section headings use a smaller horizontal reveal (650ms per glyph, 400ms total stagger). Supporting copy retains a quiet whole-block fade, with no character animation. Card titles and footer navigation are unchanged.

Actual heading text remains selectable and available to assistive technology. Decorative glyphs are empty, aria-hidden spans painted with CSS; native text-range measurements retain existing kerning. They occupy no layout space and disappear after the animation finishes. Whitespace, explicit line breaks, emphasis/brand colours and hyphen-break opportunities are preserved. No font, spacing token, imagery, wording, dependency or application workflow was changed.

Reveal runs once per heading mount/viewport entry, after fonts are ready. Resize completes an active reveal safely. Reduced motion shows original text immediately and cancels active glyph animations; returning to normal motion does not replay completed headings. With JavaScript, IntersectionObserver or Web Animations unavailable, the original text stays readable. No scroll polling or per-frame React updates are used; observers/listeners/animations are cleaned up.

Local verification:

- Captured pre-change heading text, widths, heights and horizontal positions on all three pages at 320/390/430/768/1024/1440px. All 18 updated layouts match within 0.1px. A discovered 430px hyphen-wrap regression was corrected before sign-off.
- `node scripts/verify-text-reveal.mjs`: stagger/direction, accessible heading name, resize recovery, dynamic reduced-motion cancellation, no replay, no-JavaScript/observer/animation fallbacks, no overflow or page errors. `SERVIFY_HEADING_BASELINE` optionally supplies the captured approved geometry for exact comparison. Review screenshots are ignored under `artifacts/text-reveal/`.
- Focused source lint, TypeScript and local production build passed. Full lint also passes with `npm run lint -- --ignore-pattern '.netlify/**'`; the plain command includes pre-existing generated Netlify vendor output from deployment preparation. No lint rules or configuration were weakened.
- Server route-classification and fail-closed operator checks passed. Mobile/backend, dependency lockfiles, tokens, Admin and route-security sources remain unchanged.

Physical Safari/VoiceOver animation review remains manual. The text reveals were visually approved for a source checkpoint on 2 December 2026. Deployment requires separate approval; no Netlify setting change or local-record reset is included.

The existing public-page regression passed (fonts/images, six widths, keyboard menu/skip links, tabs, FAQs, no-JavaScript navigation, reduced motion and no console/page errors). The existing normal-motion regression also passed after correcting a confirmed transient resize issue: hidden decorative glyphs had retained desktop coordinates and contributed to scroll overflow. Completed glyphs now use `display:none` and clear cached offsets; genuine viewport-resize coverage was added to the focused test. This did not change heading dimensions or clip any content.

Checkpoint review: the 11 intended reveal/source/test/documentation files were reviewed. All 44 legacy page implementations, mobile/backend, dependency lockfiles and route/Admin security remain unchanged. Public-history scanning found no secrets or controlled-beta login identifiers. Netlify has no linked repository or build hooks, and GitHub has no webhooks or Actions workflows. This checkpoint is a Git source update only; published production remains deployment 6afe2c8cf9efc488fe25e592.

## Local hero tool pattern — 2 December 2026 (uncommitted)

Applied the approved smaller, subtle tool-pattern concept to the Home hero only. `HeroToolPattern` renders ten original thin SVG outlines (wrench, screwdrivers, hammer, measuring tape, paint roller, broom, drill, pliers and pipe wrench). CSS Modules scope the decoration; existing primary-blue strokes use low opacity and a centre-fading mask over the unchanged hero glow. Tablets scale down the motifs; mobile shows six smaller tools around the perimeter. This is native SVG decoration, not the generated mockup image.

The pattern is a static server-rendered, absolutely positioned layer. It adds no dependency, image request or browser animation. `aria-hidden`, non-focusable SVGs and disabled pointer events keep it out of assistive navigation and interactions. Only the decorative layer is clipped; existing text reveals are untouched. Hero wording, typography, tokens, spacing, CTA, navigation and surrounding sections are unchanged.

Verification: `scripts/verify-hero-pattern.mjs` passed at 320/390/430/768/1024/1440px. Header/hero/headline/copy/CTA geometry matches the pre-change capture within 0.1px, including vertical positions. Checked small low-contrast motifs, reduced mobile density, no overflow, keyboard/pointer CTA access, static decoration under normal/reduced motion, no-JavaScript rendering, no pattern on About/Contact and no browser errors. `SERVIFY_HERO_BASELINE` optionally enables exact comparison; ignored review images are under `artifacts/hero-tool-pattern/`.

Existing text-reveal checks passed across all 18 page/width combinations, including reduced-motion cancellation, resize recovery, fallbacks and unchanged heading metrics. Focused lint, full lint excluding existing generated `.netlify` output, TypeScript, production build and route-classification/fail-closed checks passed. Mobile, Supabase, dependencies, Admin and route-security code remain unchanged. Physical Safari/VoiceOver review remains manual.

Local preview: http://localhost:3001/. No commit, staging, push or deployment. Production and automatic-deployment settings were not changed.

## Local editorial statement — 2 December 2026 (uncommitted)

Replaced the homepage scrolling chip strip with the selected editorial direction: **Local skills. Clear choices. Good work.** The middle phrase uses the existing primary blue; the other phrases use ink. A server-rendered `BrandStatement` and CSS Module provide a single desktop/tablet line and intentional mobile stacking, with restrained dividers and generous spacing. There are no moving items, duplicate phrases, extra heading levels or nonfunctional controls. The previous strip implementation remains in source but is no longer mounted by Home.

The approved hero, small tool-pattern layer, text reveals, supporting copy and marketplace interfaces are preserved. Updated `verify-marketing-motion.mjs` to assert the static statement, absent scrolling controls, colour emphasis, six-width layout, no-JavaScript readability and reduced-motion behaviour while retaining its existing image/proportion/navigation checks. The updated browser regression, text-reveal checks across 18 page/width combinations, lint (excluding existing generated Netlify artifacts), TypeScript, production build and fail-closed route classification passed locally. No new dependencies, backend/mobile changes, commit, staging, push or deployment. Local review remains http://localhost:3001/.

## Final hero and centred scrolling statement — 2 December 2026 (uncommitted)

The owner's clarification supersedes the static statement above. Home's hero now spans the viewport, with its existing content constrained by an inner site wrapper. Removed the rounded background-container treatment and statement divider lines; retained the gradient, small tool pattern, typography, CTA and text reveals. Copy positions and dimensions match the approved baseline; only the outer hero intentionally expands horizontally.

The editorial phrase scrolls within a centred window capped at 640px, with smaller 18–24px text and soft fading edges. Four equal visual copies provide a seamless loop; only the first is exposed to assistive technology. Hover, keyboard focus and touch pause the strip. A keyboard-accessible pause/resume control supports persistent pausing, and the animation pauses off screen. Reduced motion, unavailable IntersectionObserver and no JavaScript show one static, readable phrase instead.

Verification: marketing motion checks passed at 320/390/430/768/1024/1440px, including bounded centring, seamless looping, no dividers, full-width gradient, hover/keyboard/touch pause, off-screen pausing, reduced motion, static fallback and no overflow. Hero-pattern checks passed at all six widths with unchanged inner-copy geometry. Text-reveal checks passed all 18 page/width layouts and their resize/accessibility/fallback cases. Lint excluding pre-existing generated .netlify vendor output, TypeScript and the production build passed. Physical Safari/VoiceOver review remains manual.

Mobile, Supabase, dependencies, Admin security, route restrictions and text-reveal implementation remain unchanged. Review artifacts remain ignored. No staging, commit, push or deployment; local review remains http://localhost:3001/.

## Local 3D service tools — 2 December 2026 (uncommitted)

Added the approved three-tool section immediately after “Local skills. Clear choices. Good work.” and before the existing benefits section. The heading is “Different skills. Everyday solutions.” Plumbing, Painting and Cleaning each have one large satin-plastic tool render, concise service copy and restrained brand-colour details. Existing service categories remain intact; the section's keyboard-accessible link leads to that existing section. Launch-category limitations remain explicit, with no fabricated availability, ratings or verification.

The section is server rendered. A small ToolVisual client wrapper progressively enhances only the decorative image with bounded cursor-relative translation (7px/5px) and perspective tilt (6°/8°). Mouse movement is batched with requestAnimationFrame and refs, without per-frame React renders or a continuous animation loop. Pointer exit/cancellation, window blur, preference changes and unmount cancel pending work and reset the image. Fine mouse input and normal-motion preferences are required; touch, reduced motion and no JavaScript stay static. Card text and layout do not move; decorative images do not introduce fake buttons or tab stops.

Assets were generated using the built-in image-generation tool, then encoded with the existing Sharp dependency as 768px transparent WebP files (no new dependency):

- public/images/marketing/tools/wrench.webp — 47,550 bytes.
- public/images/marketing/tools/paint-roller.webp — 50,246 bytes.
- public/images/marketing/tools/cleaning-bottle.webp — 38,818 bytes.

Only optimized outputs are included in the website. Generated source PNGs remain outside the repository. Next Image supplies responsive sizing, lazy loading and reserved dimensions. Screenshots are ignored under artifacts/tool-showcase/.

Generation prompt set (shared direction with the subject appended for each asset):

> Create a single premium Servify website 3D service-tool asset with genuinely TRANSPARENT background, no card, no text, no label, no logo, no watermark. Match a coordinated set of charming yet professional soft moulded-plastic / vinyl tools, rounded bevels, tactile chunky volume, satin-gloss surfaces, broad soft studio highlights, gentle ambient occlusion. Not metallic, not flat vector. Consistent frontal three-quarter view, light from upper left, object fully visible with comfortable transparent margin, centred, nearly fills a square canvas. Palette only royal blue #3155C8, navy #172554, warm-white #FFFBF5, tiny restrained orange #F59E0B. No faces or eyes. Subject:

- Wrench: one immediately recognizable chunky adjustable wrench, diagonal handle bottom left and jaws upper right, mostly royal blue with navy adjustment screw, small orange adjustment accent. Same approved soft inflated collectible tool style, physically coherent wrench jaws.
- Roller: one paint roller with warm-white rounded cylindrical sleeve across top, bent navy supporting arm and thick blue handle beneath, tiny orange handle end. Attractive diagonal three-quarter composition, plausible roller construction.
- Bottle: one cleaning trigger spray bottle, rounded royal blue body, navy ergonomic trigger and nozzle assembly, warm-white blank inset panel on front, tiny orange nozzle tip. Tool shown front three-quarter, coherent recognisable silhouette.

Verification: scripts/verify-tool-showcase.mjs passed at 320/390/430/768/1024/1440px, including section placement, image loading/alpha, responsive grid, mouse direction/reset, fixed copy geometry, keyboard focus/link activation, touch, reduced-motion and no-JavaScript fallbacks, no overflow and no browser errors. Desktop and mobile screenshots were visually reviewed. Full source lint excluding pre-existing generated .netlify vendor output, TypeScript and production build passed. Existing marketing motion and text-reveal regressions passed. Physical Safari/VoiceOver review remains manual.

No mobile, Supabase, dependencies, Admin/route-security source or local records were changed. Previous uncommitted hero/statement work remains preserved. No staging, commit, push or deployment. The website development server remains available at http://localhost:3001/.

### Six-card horizontal refinement — 2 December 2026 (uncommitted)

Supersedes the three-card layout above: added Electrical (screwdriver), Carpentry (hammer) and AC Services (air-conditioning unit). All six cards stay in one horizontal row. At desktop widths of 1024px and above, exactly four cards are visible and the remaining two are reached by scrolling right. Tablet/mobile show fewer cards with a partial next card, preserving readable text and native sideways scrolling. The named scroll region is keyboard focusable; arrow keys work without JavaScript, with a visible focus outline, scroll hint and thin scrollbar. No automatic scrolling was added.

Tool images are reduced from up to 300px to 160px on desktop and 148px on mobile. Fine-pointer hover adds a restrained 4px card lift; the existing bounded image tilt remains. Both effects are disabled for touch/reduced motion. Existing hero, statement, copy outside this section, service catalogue, mobile app, backend and security boundaries are unchanged. These are illustrative proposed service cards, not a change to launch availability.

Additional built-in generated assets were optimized with existing Sharp to transparent 768px WebP: screwdriver.webp (32,866 bytes), hammer.webp (41,472 bytes), air-conditioner.webp (34,546 bytes), all under public/images/marketing/tools/. Six optimized assets total 245,498 bytes. PNG originals remain outside Git. Their shared prompt was: “Create a single premium Servify 3D service icon with genuinely TRANSPARENT background, no card, no text, no label, no logos or watermark. Coordinated soft moulded-plastic / vinyl tool style, generous rounded bevels, tactile chunky volume, satin-gloss surfaces, broad soft studio highlights, gentle ambient occlusion. Not metallic or flat vector. Frontal three-quarter perspective, light from upper left, fully visible with transparent margins, centred on square canvas. Professional and approachable, no faces or eyes. Palette restricted to royal blue #3155C8, deep navy #172554, warm-white #FFFBF5, very small orange #F59E0B accents. Match a set of rounded blue wrench, blue cleaning bottle and blue-handled paint roller. Subject:”

- Electrical: one chunky electrician's insulated screwdriver, royal-blue ergonomic rounded handle with a small orange cap and navy shaft, warm-white small inset grip. Diagonal full-length composition, simple unmistakable screwdriver silhouette, no extra props.
- Carpentry: one chunky carpenter's claw hammer with a deep navy rounded head and blue ergonomic handle with a tiny orange end cap. Warm-white subtle inset grip. Full tool diagonal in the square, plausible clearly recognizable hammer shape.
- Cooling: one compact wall-mounted split air-conditioning unit, rounded warm-white housing with royal-blue lower vent slats and navy recessed grille, tiny orange status light. Slight three-quarter perspective. No text or numbers. Recognizable friendly premium appliance icon, no floating snowflakes or other props.

Updated focused browser verification passed at 320/390/430/768/1024/1440px: one row of six, exactly four desktop cards, smaller images, keyboard horizontal scrolling, last-card reachability, 4px hover lift, image-direction/reset, stable copy within a hovered card, six asset responses/alpha, touch/static, reduced-motion and no-JavaScript fallbacks. No page overflow or browser errors. Lint excluding pre-existing .netlify vendor output, TypeScript and production build passed. Earlier hero/statement and heading regressions remain valid; their implementations were not changed by this refinement. Actual Safari touch gestures and VoiceOver remain manual checks. No commit, push or deployment; localhost:3001 remains running.

Owner-requested cleanup: removed the footer disclaimer and Explore service categories link beneath this section, hid its visual scrollbar without disabling horizontal overflow, and removed the Scroll to explore hint and its obsolete aria-describedby reference. The named, keyboard-focusable scroll region remains, as do all six cards, four-card desktop framing, hover lift and reduced-motion safeguards. Existing launch limitations remain documented elsewhere. Focused six-width browser checks and lint passed for the footer/scrollbar removal. No commit, push or deployment.

Final card controls: removed THE RIGHT TOOLS from all six cards, retaining their small right-aligned numbers. Added a 44px accessible right-arrow button at the visible row edge (the fourth card on desktop). It advances by one card, disables at the end, updates after scrolling/resizing and uses immediate scrolling under reduced motion. The server-rendered scroll region remains usable without JavaScript; the JS-only button is omitted in that fallback. Removed footer, scrollbar and text hint remain removed. Focused six-width browser verification covered keyboard arrow activation, end disabling, reduced-motion scrolling and the existing layout/motion/image cases, with no browser errors. Lint, TypeScript and production build passed; local homepage returned HTTP 200. No mobile/backend/security changes, commit, push or deployment.

Release approval — 2 December 2026: owner approved the final hero pattern, centred statement and six-card interactive service showcase, including the right-edge arrow and removal of repeated labels/footer/hint. Authorized source checkpoint, fast-forward push and manual production deployment to the existing Netlify site. Current security regression passed all 48 preserved routes, including direct/RSC/header-spoof denials and private operator boundaries. Previously passing lint, TypeScript, build and six-width browser results apply to the reviewed source. Automatic Git deployment remains disconnected. Deployment outcome will be reported separately after hosted verification.

## Local homepage consolidation and service photo gallery (uncommitted)

Based on approved commit 0996674, retained both service sections with distinct roles: the existing 3D tool row introduces the range, while “There’s a skill for that” now illustrates actual service contexts. ServiceGallery uses the existing six-category configuration. Clean icon-and-text cards reveal a relevant image and dark gradient on mouse hover or keyboard focus, retaining readable labels. Touch/coarse-pointer devices show imagery immediately. CSS handles the complete reveal without JavaScript; reduced motion removes zoom and transitions. Links continue to the app-availability section, without introducing marketplace activity on the website.

Removed the standalone clarity-benefit cards and duplicate request-explainer block. The genuine Customer/Professional AppShowcase captures and keyboard-operable tabs remain unchanged, followed by the single four-step How It Works journey. The request-preview source and assets remain available but are no longer mounted as a separate homepage section. Combined the two professional sections into one: “Good work deserves to be found”, the existing three editorial portrait cards, one description and one professional CTA. Footer #professionals and the former #meet-professionals anchor remain valid. Hero, text reveals, small tool pattern, scrolling statement, six-card 3D row, FAQ, trust content and availability remain intact.

Reused existing plumbing, electrician and cleaning photography. Three new original illustrative images cover AC servicing, generator maintenance and appliance care, generated through the built-in image tool and optimized through existing Sharp as 1000px WebP: cooling.webp (74,900 bytes), generator.webp (86,752 bytes) and appliance.webp (79,634 bytes). They are saved under public/images/marketing/services/; generation-prompts.json records the exact prompt set. Original generated PNGs remain outside the repository. The section explicitly identifies the photography as illustrative and retains launch-coverage limitations.

Focused verification:

- scripts/verify-service-gallery.mjs passed at 320/390/430/768/1024/1440px: six image/card responses, hover and keyboard reveals, visible focus, touch-first photos, no-JavaScript hover, reduced motion, sampled text contrast over every photo, preserved anchor targets, exactly one professional CTA and no horizontal overflow or browser errors. Actual physical Safari/VoiceOver review remains manual.
- A contrast-test failure was traced to Next.js's floating development indicator overlapping the sampled text rectangle. Its white glyph caused a false 1:1 result. Only the disposable test page hides nextjs-portal during product-image captures; no application/tooling configuration or production behaviour was changed. All six photo/text combinations then passed at all widths.
- Existing marketing-motion, 18 page/width heading-reveal and all 48 production route/security regressions passed after replacing obsolete selectors for intentionally removed sections. The current journey heading now has an explicit accessible ID. Hero geometry, screenshot proportions, centred statement controls and route/Admin protections remain verified.
- Website lint excluding existing generated .netlify vendor output, TypeScript and production build passed. Mobile/backend, dependencies, environment configuration, Admin security and all legacy route implementations remain unchanged. No local records were reset or migrated.

Local review: http://localhost:3001/. No staging, commit, push or deployment; the published website remains the previously approved release.

## Connected How It Works roadmap (uncommitted)

Replaced only the existing four-column journey presentation with ConnectedRoadmap. Preserved the navy section, heading, four step titles/descriptions, #how-it-works and #journey-title anchors, and existing mobile-marketplace note. Desktop/tablet widths of 768px and above use four numbered icon milestones linked by a gently curved SVG route. Narrower screens use a vertical connector that follows the actual content height of each step, keeping text and nodes aligned at 320/390/430px. Shared Servify icons and brand tokens are reused; no assets or dependencies were added.

RoadmapMotion progressively enhances the server-rendered ordered list. Once the roadmap enters view, an orange stroke traces the desktop route over 1.8 seconds. Milestones highlight at 0/600/1200/1800ms, followed by quiet description reveals. Mobile connector segments follow the same timing. The sequence settles after 2.4 seconds and never loops or replays on scroll. Fine-pointer hover gently lifts a milestone and brightens its connecting segment. Milestones remain illustrative, without button styling or unnecessary tab stops; their visual icons/numbers are hidden from assistive technology while the ordered list and headings retain the complete meaning.

Reduced motion shows the complete static route and all text immediately. Changing the preference during playback, hiding the document or resizing during/after playback settles the sequence without a restart. No JavaScript or IntersectionObserver also leaves a complete, readable static roadmap. No polling, per-frame React state, scroll interception or continuous animation was introduced. Observer, timer and media/resize/visibility listeners are cleaned up.

Visual review caught a genuine SVG scaling defect: combining normalized dash lengths with non-scaling stroke truncated the orange route at wider widths. Removed that attribute from the animated fill path while preserving the fixed-width background/hover strokes. The focused test now samples the rendered final connector pixels in addition to checking path endpoints, so a numerically complete but visually truncated stroke is rejected.

Verification: scripts/verify-connected-roadmap.mjs passed at 320/390/430/768/1024/1440px, covering actual desktop/mobile line-to-node connections, final orange stroke coverage, sequential timing, one-time completion/no running loops, hover feedback, live reduced-motion cancellation, resize recovery, semantic steps, no-JavaScript/observer fallbacks, no overflow and no browser errors. Desktop and mobile screenshots under ignored artifacts/connected-roadmap were visually reviewed. Existing 18 page/width text-reveal and six-width photo-gallery/consolidation regressions passed. Website lint excluding pre-existing .netlify vendor output, TypeScript and production build passed.

Prior uncommitted gallery/consolidation work is preserved. Mobile, Supabase, authentication, dependencies and route/Admin security sources remain unchanged. Physical Safari/VoiceOver review remains manual. Local review: http://localhost:3001/#how-it-works. No staging, commit, push or deployment.

## Statement footer and wordmark refinement (uncommitted)

Replaced the shared public footer presentation on Home, About Us and Contact with a restrained ink/navy panel, oversized Inter Tight Servify wordmark, orange accent and blue-led glow. The existing PublicFooter export delegates to MarketingFooter; header markup and public routing remain unchanged. Home/About/Contact links sit opposite the brand tagline and Ibadan positioning. App-availability/journey/professional/FAQ links, copyright, photography credits and the accurate controlled-testing note remain available beneath the panel. No invented contact details, social links, public signup or store destinations were introduced.

Gradients use only existing brand tokens: ink #151A2D and navy #172554 for the panel, primary blue #3155C8 for the dominant glow, restrained orange #F59E0B in the corner and warm white #FFFBF5 in the decorative wordmark. The wordmark uses responsive container units with a viewport fallback and remains out of the accessibility tree; the named footer and copyright identify the brand accessibly. Navigation remains crisp and separate from decorative low-contrast lettering.

A one-time 900ms wordmark reveal is triggered when it enters view. A fine mouse pointer offsets only the glow by at most 12px horizontally and 6px vertically, batched with requestAnimationFrame and refs rather than per-frame React renders. Pointer exit/cancellation, blur, resize and preference changes reset the offset. Reduced motion cancels active motion and shows the complete static footer; returning to normal does not replay the completed wordmark. No JavaScript or IntersectionObserver also leaves the wordmark and links visible. Observers, media listeners, timer and pending animation frame are cleaned up.

Owner review identified clipping at the final y. Added padding to the gradient-clipped text itself, including the glyph overhang and descender, and reduced the responsive font size from 33cqw to 31.5cqw. Desktop/mobile captures now show the complete y with breathing room; fitting the element's box alone had not been sufficient to catch the original ink clipping. The corrected glow emphasises Servify blue with a smaller orange highlight rather than the earlier muted warm wash.

scripts/verify-marketing-footer.mjs passed all three public pages at 320/390/430/768/1024/1440px: full wordmark and viewport fit, all 10 public/app/attribution links, keyboard focus and real navigation, 44px primary targets, rendered navigation/tagline contrast, one-time reveal, cursor glow/reset without layout movement, live reduced-motion cancellation/no replay, no-JavaScript/observer/touch fallbacks, no overflow and no browser errors. Desktop and mobile screenshots are ignored under artifacts/marketing-footer/. Lint, TypeScript and production build passed. Physical Safari/VoiceOver review remains manual.

Previous uncommitted gallery, consolidation and roadmap work is preserved. No dependencies, mobile/backend, environment configuration, authentication, legacy marketplace implementations or route/Admin security sources changed. No local records were reset. Local review remains http://localhost:3001/. No staging, commit, push or deployment.

Pre-footer colour refinement (uncommitted): owner review found the existing solid-primary-blue AppAvailability panel competed with the new statement footer. Added a scoped CSS Module to give that shared Home/About panel a warm-white background with a 6% primary-blue tint, ink heading, primary-blue emphasis/kicker, muted supporting text and white/navy availability cards. Layout, wording, #app anchor, store-link conditions and footer remain unchanged. Focused local checks passed Home/About at 320/390/430/768/1024/1440px, including AA text contrast against both gradient endpoints and card surfaces, no overflow/page errors and inactive download links. Production build passed. Review captures are ignored under artifacts/marketing-footer/transition-after-*.png. No commit, push or deployment.


## Public copy and footer cleanup (uncommitted)

Removed the entire light strip beneath the statement footer, including secondary links, attribution row and testing note. Copyright © 2026 Servify is now inside the dark card. A 24px desktop / 16px mobile bottom margin leaves breathing room without placing content beneath it. Photography provenance remains recorded with the marketing assets. The existing wordmark, brand gradients and motion are preserved.

Replaced carried-over internal testing, prototype and implementation wording across Home, About, Contact and shared marketing sections with concise public-facing copy. Unavailable downloads and contact details remain honestly labelled coming soon; no contact form, store URL, signup or marketplace access was enabled. Brief illustrative-image labels remain to avoid presenting imagery as actual listed professionals.

Verification: focused ESLint and TypeScript passed. Updated footer browser checks passed Home/About/Contact at 320, 390, 430, 768, 1024 and 1440px, including internal copyright, public links, full wordmark, contrast, keyboard navigation, reduced motion, static fallbacks, no overflow and no browser errors. Existing marketing-motion checks also passed at six widths. No production rebuild was repeated for this copy/CSS-only refinement. Physical Safari/VoiceOver review remains manual. Website server remains available on http://localhost:3001/. No mobile, backend, security or local-data changes; no commit, push or deployment.

## Automatic service carousel (local refinement)

The existing six-card tool carousel advances one card every 3.5 seconds while visible, returning to the start after the final position. Desktop hover, keyboard focus, touch/pointer interaction and hidden tabs suspend automatic movement. A labelled pause/play control allows explicit control; reduced-motion preferences disable autoplay and preserve manual navigation. Existing swipe, keyboard scrolling, arrow/end state, card layout, lift and tool tilt are preserved. Timers, observers and listeners are cleaned up on unmount.

Verification: existing six-width tool-showcase regression passed; focused autoplay, focus pause, explicit pause, reduced-motion, overflow and browser-error checks passed at 320/390/430/1440px. Focused ESLint, TypeScript and diff checks passed. Physical iPhone testing remains manual. Local review: http://localhost:3001/. Mobile and Supabase unchanged. No commit, push or deployment.

## Continuous service-card motion (local refinement)

Replaced timed card-by-card advancement with a steady 32px/second horizontal loop. An inert, aria-hidden repeat of the card track enables a seamless wrap without a visible rewind; only the original six cards are exposed to assistive technology. Removed both overlay controls as requested. Hover, focus, active touch/pointer interaction, hidden tabs and offscreen visibility pause the loop. Reduced motion and no JavaScript show a manually scrollable original track without duplicates. Animation frames and listeners are cleaned up on unmount. Card sizing, imagery and existing tool tilt remain unchanged.

Focused browser checks passed continuous movement and wrap, absence of controls, six accessible cards, focus pause, reduced motion and no overflow/browser errors at 320/390/430/1440px. ESLint and TypeScript passed. Updated the existing layout regression to exclude decorative repeat imagery and obsolete control assertions. Physical iPhone review remains manual. Changes remain local and uncommitted; mobile and Supabase are unchanged.
