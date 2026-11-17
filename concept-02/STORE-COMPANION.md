# Store and companion — implementation contract

Audience: visitors exploring digital products and Yasin's work. Primary paths: browse → filter → product → license → local order draft; companion → question → guided answer → relevant page.

## Reference and retained identity

- Catalog reference: https://marketlypremium.framer.website/templates
- Detail reference: https://marketlypremium.framer.website/templates/aspectly-pro
- Message animation reference: https://messagestestimonial.framer.website/
- Rebuilt as local HTML/CSS/JS modules, retaining the reference catalog hierarchy, floating badges, search/filter row, image cards, collection reels, FAQ tabs, product overview, detail column, purchase sidebar and related products. Animation is a native implementation, not an imported Framer runtime.
- Yasin's existing typography, gray surfaces, monochrome 48px rolling-label buttons, light/dark appearance and navigation remain the visual system. No custom cursor.
- Twelve sample catalog entries and locally downloaded reference preview images are demonstration content. They are not represented as Yasin-owned products or an active sale. Final product files, prices, usage licenses and delivery need configuration before launch.
- Kai is rendered using the existing CloudCompanions character renderer, anatomy and wave animation. A gray launcher transitions to a soft rotating gradient; the panel uses an isolated shadow root to avoid Home styling/hydration collisions.
- Home content, runtime, Create Ways, Team and Connected code are unchanged. Only the companion script registration was added to Home.

## Modules

- `store.js` / `store.css`: searchable catalog, intersected platform/category/type filters, empty state, load-more, collection navigation, keyboard FAQ tabs, detail routes, gallery dialog, licenses and draft order dialog.
- `shell-context.js`: shell language/theme controls, sharing existing preference storage keys with Home.
- `companion.js` / `companion.css`: launcher, small dialog, composer, outgoing/incoming bubbles, staggered three-dot typing, session history, new conversation, keyboard Escape and local topic answers.
- `design.js`: Store mounting/unmounting, deep routes and navigation, global search catalog integration; other renderers retained.

## Data and integration boundaries

- No new dependencies, server, payment SDK or external chat requests.
- Order preview writes one draft to `localStorage['yasin-order-draft']`; it does not send, charge, confirm an order or deliver files. Reopening the same product restores entered draft fields.
- Companion answers are deterministic local examples, visibly labeled as a demo guide. Chat messages stay in sessionStorage, limited to 24 records / 2,000 characters each. No API key or live model is present.
- Inputs render as text; catalog search is escaped when placed into HTML. Restored chat records validate roles, cap lengths and allowlist navigation destinations. Draft fields are restored through input `.value`, not HTML.
- No alteration to Site audience.

## Verification performed

- Node syntax checks for all four changed/new scripts; Git whitespace check preserving CRLF source files.
- Actual browser Store filtering (Figma → two entries), zero-results search and reset, catalog → product, studio license (19+40=59), draft form validation/save, and successful local-save state.
- Global search finds Aspectly Pro and opens its detail route.
- Chat open/close, Persian message send, typing state, local response and relevant portfolio link; English/light and Persian/dark states observed.
- Browser iframe viewports at 320, 390, 600, 768, 810, 1024, 1440, 1920 CSS px for catalog and detail: document scroll width did not exceed client width. This is browser viewport QA, not physical-device testing. Visual checks at mobile 390 and desktop, and mobile chat fit (366px panel within 390px viewport).
- New catalog images load; local preview console had no application errors (browser-extension metadata errors excluded).
- CSS reduced-motion paths disable entry animations, floating badges, reel movement, bubble/typing motion and panel transitions. OS-level reduced-motion emulation was not available in this browser API.
- Home loads with the new companion while retaining original content; source diff confirms only one script registration added to Home.
