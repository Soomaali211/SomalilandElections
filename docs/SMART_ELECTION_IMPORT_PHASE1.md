# Smart Election Document Import — Phase 1 Foundation

## Scope
This phase adds election-specific registries and validation for the 13 November 2024 Somaliland presidential and political parties/organizations results. It does not replace the dashboard, live-results pipeline, map, or stored election records.

## Separate election registries
- Presidential ballot: Waddani, Kulmiye, UCID.
- Political parties and organizations ballot: Barwaaqo, Rajo, Horseed, Talo-wadaag, UCID, Kaah, Hilaac, Shacabka, Kulmiye, Waddani.
- The registries are separate. Kaah is not UCID.

## District matching
The registry contains the 22 districts already represented in the app, with spellings/aliases transcribed from the supplied PDFs. Matching is deterministic for normalized exact aliases. A region mismatch or unknown spelling is not silently corrected. Fuzzy matching will be suggestion-only and require reviewer approval.

## Validation and import lifecycle
Imported rows are staged as pending_review. The validator checks non-negative integer counts, party vote totals against valid votes, total cast against invalid + disputed + valid, and district/region consistency.

## Source cautions
The presidential PDF has a malformed row 13 where 'Wadarta Gobolka' appears in the district column with figures. Preserve the raw text and flag it for review; do not infer a district. The two documents also have distinct totals and must not be merged.

## Not included in this foundation
PDF/OCR extraction, AI fuzzy correction, review UI, central database synchronization, and release deployment remain subsequent implementation steps.