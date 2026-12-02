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
