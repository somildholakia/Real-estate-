# Showcase refinement and verification
1. **Visual direction:** reviewed desktop capture, moved the first row closer to the fold, wrote Bay Area-specific copy, and replaced unreliable decorative glyphs with vector UI assets.
2. **Workflow:** implemented shareable listing filters/sort and a conditional viewing-window selection in the demo enquiry preview. Query keys are validated against available filter options on restore.
3. **Mobile and accessibility:** tightened small-screen typography and dialog layout, retained semantic controls and native focus trapping, and added a visible keyboard focus indicator.
4. **Resilience and speed:** added the hero preload, kept images in optimized local WebP files, added contextual empty states and a keyboard-focus reset target; no tracking, API, or personal information is required.
5. **Walkthrough:** automated launch, image decoding, location filtering, order by price, shortlist persistence, details deep links, conditional form validation, Escape dismissal, empty-results recovery, and narrow viewport layout.

## Buyer tools: second upgrade, ten implementation and verification passes
| Pass | New feature | Acceptance / edge addressed |
| --- | --- | --- |
| 1 | Minimum bedroom filter | Combined with existing filters; valid choices survive direct URL/reload. |
| 2 | Sample market snapshot | Median asking price recalculates for the current result set; no claim to represent a real market. |
| 3 | Compact scanning view | Persistent toggle exposes pressed state; no page overflow at 390px. |
| 4 | Property comparison | Up to three homes, semantic row/column headings, asking price and cost per square foot, removable entries. Comparison fits a keyboard-scrollable region. |
| 5 | Monthly payment estimator | Zero-interest and standard payment math; numeric validation; principal/interest scope stated, no financing quote. |
| 6 | Named saved searches | Save, remove, and reopen filter/sort state after navigation; capped at eight, deduplicated, safe DOM text handling. |
| 7 | Property sharing | Copies a stable property URL rather than the visitor's search context; selectable URL fallback if clipboard access is unavailable. |
| 8 | Expandable amenities | Three listing-specific facts per home; native disclosure preserves keyboard access. |
| 9 | Proposed-date validation | Required viewing date within the next 120 days, plus window selection; never sends an enquiry. |
| 10 | Private viewing plan | Save, sort, and remove tentative visits locally; prevents duplicates and caps the list at 12. No booking integration or personal inputs. |

Browser smoke exercises all ten features and the prior workflow at 1440px and 390px. Unsaved or unavailable browser storage does not block browsing.

Refinement after the first 1440px capture shortened the desktop hero and filter spacing to bring listings nearer the fold without changing the small-screen layout. The initial browser pass caught an ambiguous saved-search locator; the final test asserts the apply action separately from its remove control. Stored calendar dates are parsed defensively before display.

## Third release: mobile and additional buyer tools
- Private shortlist notes are kept browser-local, rendered as text, and reopen on the listing. Adding a note suggests a concrete reason to shortlist rather than asking for contact details.
- Comparisons can be opened on another browser through a URL containing only public listing IDs; no local notes/history are included. Unknown IDs are ignored.
- Calendar export creates local, tentative all-day iCalendar entries reflecting the selected date and written viewing window. It neither writes to a calendar service nor books a viewing.
- At 320px and 390px, the first screen exposes search, the hero action jumps to filters, controls have finger-sized targets, and sheets have a sticky close affordance. The test taps filters through to a listing, scrolls the sheet, and dismisses it at both widths.
- Desktop browser smoke validates these features and all retained search, comparison, estimator, viewing workflow and network-free storage behavior.

## Content release
- Twelve unique listing IDs, covering all four established Bay Area filters and all three home types. Existing property links remain stable.
- Six new optimized local photographs and twelve independent neighborhood and viewing-note panels. Editorial photos only; no real listings, addresses, or availability claims.
- Browser smoke preserves the complete tools and 320/390px touch coverage; additionally checks the new low-price San Francisco listing against filters, opens its guide, and validates that all twelve example photo assets decode.

## Twelve-pass refinement cycle after the content release
| Pass | What changed | Verification |
|---|---|---|
| 1. Short-phone input readability | Phone selects use 16px text; wrapping is constrained instead of narrowing type. | 320px and 390px touch no-overflow checks. |
| 2. Touch target inspection | Comparison/remove and header controls retain at least 44px width, while dialog close is inset from the phone safe edges. | Touch opens, scrolls and closes property sheets; screenshot reviewed. |
| 3. Filter recovery | Reset is visible for populated filtered or sorted results, clears state and URL, and returns focus to filters. | Reset on Oakland returns all 12 homes and removes query state. |
| 4. Filter feedback | The result region shows selected filter labels and announces counts atomically. | Search for San Francisco retains a visible filter summary and correct count after reload. |
| 5. Mobile result handoff | Explicit Search takes focus to the first results heading instead of making visitors hunt down the page. | At both phone widths, the heading is focused after submitting minimum bedrooms. |
| 6. Motion preference | Scrolling now disables smooth motion globally when reduced motion is requested, including the mobile search nudge. | Match-media branch and stylesheet rules checked; touch navigation retained. |
| 7. Card rerender performance | Build cards in a detached fragment then replace them once; normal sheet close leaves card nodes in place. | No empty-state flash path in code, and existing compare/sort/notes regression runs. |
| 8. Modal focus and scroll | Lock background scroll on an open sheet, reserve desktop scrollbar gutter, and restore the card trigger or results heading on exit. | Runtime assertion confirms background lock and exact trigger focus after touch dismissal. |
| 9. Comparison legibility | Give the comparison table a named caption and keep row labels visible as columns scroll. | Semantic table query and cross-browser comparison URL/reload checks. |
| 10. Payment comprehension | Show down-payment amount and remaining principal alongside monthly principal and interest. | Zero-interest test checks both $4,100 monthly and $369,000 down payment. |
| 11. Local state and clipboard resilience | Reject unknown stored viewing windows and drop late clipboard results after a tool has closed. | Calendar export/storage and share workflows retained; unknown slot cannot pass restoration allowlist. |
| 12. First card and image-loading behavior | Eager-load only the first visible collection image; subsequent images load lazily and decode asynchronously within reserved card space. | Browser explicitly checks eager/lazy boundary and decodes all twelve asset files. |

### Interactive 3D part of the refinement cycle
Willow Ridge includes a genuine lightweight SVG isometric preview of a fictional ground floor, with a 3D rotation/depth projection and visible extrusion. It can be dragged or operated with touch-sized rotate, zoom and reset buttons. No animation or graphics dependency; an accessible text plan is always available and remains when the SVG API is unavailable. The screen explicitly says it is illustrative and not measured.

## Visual redesign: editorial slate, sand, and interactive first view
The design takes CodeMeet’s clear product-first framing and Manhwa Flow’s functional tool hierarchy as references without reusing either site’s branding. The homepage has one functional visual: a real user-operated plan with no autoplay, WebGL, or replacement image. The dark slate hero, cool-white tool stage, short sand CTA, compact sans headlines, and quieter catalogue cards establish clear hierarchy. Buttons expose names independent of icons, have 44-pixel mobile targets, and retain a visible focus indicator; the room description and no-script copy are available separately. The same projection continues to work in listing details and through the existing direct floor URL.

Design references: [Anthropic frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) and [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/). Validate the first live plan and search navigation at 320 and 390px before shipment.
