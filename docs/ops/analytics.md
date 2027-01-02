# Owlaria website baseline

## Before enabling

Keep the site static. Without a valid dedicated measurement ID the controls stay hidden and neither Country.is nor Google is contacted. No API secret is needed. Do not use another product's tag.

1. Obtain privacy review and publish both policy revisions **before** enabling analytics. Review both translations of [privacyPolicyCopy](../../src/content/legal.ts) at `/privacy/` and `/ja/privacy/`. Check the revision date, providers, international transfers, rights, applicable consent requirements and Store disclosures. Verify the [GA4 retention settings](https://support.google.com/analytics/answer/7667196) match section 8. Both user and event data use 14 months, with reset on new activity off. The problem report form has a separate notice version. Do not change that version for website analytics alone.
2. In Analytics Admin create a dedicated Owlaria website GA4 property and one Web data stream for `https://owlaria.overpatch.dev/`. Record the reporting timezone and session timeout. Turn Enhanced Measurement off, including history, outbound, forms and search. Disable automatic user-provided data collection, Google signals, ads features and linked tag destinations. Check data retention and access controls. Do not add a second tag via GTM or Pages.
3. Under Admin → Custom definitions create event-scoped dimensions for `site_language` (en/ja), `placement` (header/hero for Get, picker/card for Store), and `store_platform` (ios/macos destination, independent of the visitor's device). Use built-in Page path, Landing page and Event name. The primary calculation needs no custom definitions. Register before collecting breakdowns.
4. Check the **repository variable** Settings → Secrets and variables → Actions → Variables → `OWLARIA_GA4_ID` matches the stream's public G- ID (ten uppercase letters/digits after the hyphen). Verify ownership manually. The Pages build embeds the value. If the variable is already set, deploying the workflow with the analytics code enables measurement. Review both policies before merging. Follow [publishing](publishing.md) for a reviewed build. Removing the variable also requires a new deployment. Existing tabs may keep old assets.
5. Before relying on results, use synthetic visits and inspect Network including request headers, payloads and automatic events, plus GA Realtime or DebugView with debug mode enabled for the test device. Verify continuity of client and session across pages, one view on Japanese redirect, exact canonical paths and blank referrers, no query, fragment, form fields or link URLs, no Google requests during lookup, before required opt-in or after withdrawal. Verify JP and non-JP behavior independently of site language. Check cookie names and removal in Safari and Chrome. Stop rollout if checks fail. Exclude QA dates from the baseline.

## Regional decision

Review both the pre-consent [Country.is](https://country.is/) lookup and the Japan opt-out basis before enabling. IP location can be wrong, especially with VPNs or relays. An IP result does not establish legal jurisdiction. No DNS change, API key, scheduled job or new backend is needed.

- Saved refusal stops both services. Saved permission enables GA4 without a lookup. Invalid or unreadable preferences require opt-in.
- With no saved choice, each eligible document requests only `https://api.country.is/` before loading Google. The browser sends the network IP, browser headers and site origin. The GET omits credentials and referrer, rejects redirects and bypasses the browser cache. The response IP is discarded. No region or IP is stored by this code or included in GA4 parameters.
- Only a successful exact `JP` result starts GA4 by default. Footer → Analytics settings → Decline opts out. Keep on leaves the choice unset. A later visit from outside Japan still needs permission. GA's analytics storage permission reflects whether cookies are enabled, not evidence of explicit consent.
- All other results, including a two-second timeout, require opt-in. Opening settings during lookup cancels it. Check the redirecting document makes no lookup, the final document makes at most one on initial load, and a restored page rechecks preferences. No navigation waits for this decision.

## Event contract

- `page_view` when measurement starts on the current document after a JP result or explicit permission. Redirecting English documents skip initialization. No earlier pages or clicks are replayed.
- `web_get_click` for header and opening links to `#get`. Anchor changes create no new view.
- `web_store_click` for an actual Owlaria App Store anchor activation, including direct clicks. Selecting a radio does nothing. Navigation is never delayed for delivery. Fast exits, blocking, disabled storage and script failures can reduce counts.
- The same-origin empty frame gets no HTTP referrer. The tag runs there with explicit canonical page location, public title and empty page referrer. This keeps normal page content and history out of the tag document. It is not a security boundary against third-party code. Keep [automatic page views](https://developers.google.com/analytics/devguides/collection/ga4/reference/config) disabled. Never sum automatic click events with custom events. GA acquisition attribution is intentionally limited.
- The localStorage choice `owlaria-web-analytics-v1` persists until changed or cleared. When storage is unavailable the choice applies to this document. Withdrawal removes the frame and scoped GA cookies. It cannot retract previous sends. Network connections necessarily disclose IP and browser metadata to Google when analytics runs.

## Reproduce the primary rate

In GA4 Explore → Free form, select a complete reporting period after QA. Import **Landing page + query string**, **Event name** and **Sessions**. The [landing page](https://support.google.com/analytics/answer/12931766) is the first measured page view of a session. A visitor consenting on Features after leaving Home is excluded.

1. Under Segments → + → Create a new segment → **Session segment**, create A with Landing page + query string matching regex `^/(ja/)?$`. Only the English and Japanese roots qualify. If the property is shared, restrict both segments to the Owlaria web stream.
2. Duplicate A as B. Within the same session add AND Event name exactly matches `web_store_click`. Allow the click on **any** later page of that session. No Get step, user segment, key event or global event filter is required.
3. Apply both [segments](https://support.google.com/analytics/answer/9304353) as comparisons. Use Landing page + query string for rows and **Sessions** as values. Divide B total by A total and multiply by 100. Report no result for zero denominator. Repeat by landing row for language. Use totals for combined rate. Never add overlapping platform or placement counts.
4. Example: one home session clicks twice on Plans, another clicks directly, a third never clicks. A = 3, B = 2, rate = 66.7%. A Features-first session visiting Home later adds zero to both. Check sampling and threshold warnings.

Save dates, timezone, deployed revision, A, B, percentage and changes in consent UI or traffic mix. Compare equal weekday windows (e.g. 28 complete days each). This baseline includes observable sessions with explicit permission and those enabled by the JP default. Record the activation policy with each period. Changes in regional mix, lookup latency or availability and opt-in rates can change the result. Avoid comparing directly to an opt-in-only baseline. Search clicks, Store clicks and downloads are separate series.

## Search Console

Use the verified URL-prefix property `https://owlaria.overpatch.dev/` from [publishing](publishing.md#8-set-up-google-search-discovery). With the parent Domain property use Performance → Search results → + New → Page → Custom (regex) → Matches `^https://owlaria\.overpatch\.dev/`. For roots only append `(ja/)?$`. Check the Pages table for sibling hosts. Keep search type Web, period, country and device filters consistent. Export impressions, clicks, CTR and average position with the filters. [Page filtering](https://support.google.com/webmasters/answer/17011165) can change aggregation. Search Console covers search traffic independently of GA consent.

## Apple first-time downloads

1. In App Store Connect → Analytics select Owlaria, open Campaigns and create a dedicated official website campaign (e.g. `owlaria_web`). Use Apple's generated link, including provider token `pt`, campaign token `ct` and any generated parameters. Use stable separate campaigns only if a breakdown warrants splitting the volume. Never embed visitor IDs.
2. In a separately reviewed change update the four production URLs in `src/content/home.ts`. Preserve app ID, US/JP storefront paths and Mac's `platform=mac`. Merge query parameters with URLSearchParams. Check actual iOS and Mac destinations, revise exact-URL tests, run the publishing gate and record the deployment date. Current links remain unchanged.
3. In Analytics → Metrics choose First-Time Downloads, Add Filter → Campaign → the website campaign. Record period and platform. [Apple's campaign rules](https://developer.apple.com/help/app-store-connect-analytics/acquisition/campaign-links/) apply a 24-hour window and latest-link attribution. Allow at least 24 hours and five distinct first-time downloaders for visibility. Missing data is not zero. These counts cannot be joined to GA sessions or inferred from clicks.
