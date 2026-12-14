# R&V Apparel Solutions — DENIM CONNECT

Static B2B website for apparel sourcing and production coordination through partner workshops in Bandung Raya, Indonesia.

## Website
- Main site: https://ahmadzecky04-droid.github.io/Rv-apparel-solutions/
- Privacy notice: https://ahmadzecky04-droid.github.io/Rv-apparel-solutions/privacy.html
- Buyer guide: https://ahmadzecky04-droid.github.io/Rv-apparel-solutions/panduan-brief-produksi-denim.html
- Public business email: raghibelhaudhi@gmail.com
- Instagram: https://www.instagram.com/rvapparelsolutions/

## What the site currently communicates
- R&V coordinates buyer requirements with a network of partner workshops; it does not claim that partner facilities are owned by R&V.
- MOQ, pricing, capacity, sample availability, QC scope and lead times are evaluated and confirmed per project.
- Stock imagery is explicitly identified as illustrative, not proof of R&V's facilities, customers, products or completed work.
- The buyer-facing trust section explains written quotations, sample approval, payment verification, QC and responsibilities.
- The homepage directs buyers to the published Google Forms RFQ. A Google Apps Script installable trigger is configured to pass submitted responses to the private Google Sheets register (tab: `RFQ Inbox`) and send a Gmail notification to the owner account. The earlier Apps Script Web App version was successfully tested end-to-end on 14 December 2026; the newer Google Forms submission trigger still needs its own end-to-end test. The website itself does not store RFQ responses.
- The operational contact identity shown publicly is R&V Apparel Solutions / DENIM CONNECT, operational PIC Ahmad Zecky, public contact email `raghibelhaudhi@gmail.com`, Instagram `@rvapparelsolutions`, service area Bandung Raya. The GitHub Pages URL remains unchanged to avoid disrupting the live website; it is a hosting URL, not a customer email address. The contracting legal entity and payment beneficiary must be verified and named in the commercial documents before a buyer commits.
- The Google Form asks for explicit consent before a response is submitted. The website also provides a direct email link to `raghibelhaudhi@gmail.com` and an Instagram contact link.
- A standalone privacy notice and an educational buyer guide are published and included in the sitemap.

## RFQ intake backend (Google Forms → Sheets → Gmail)

**Current intake link:** https://docs.google.com/forms/d/e/1FAIpQLSdsyHodgWAiEUAOvjLkg7LbJ9suEEnVo3Vw2l2MuENN2wisWA/viewform

The public buyer form is Google Forms. A Google Apps Script installable form-submit trigger processes each response, appends it to the private spreadsheet **R&V DENIM CONNECT — RFQ Register** (tab **RFQ Inbox**), and sends a notification to the owner Gmail account. The owner account is configured as `raghibelhaudhi@gmail.com`; it is not advertised as a public buyer contact.

Verified status as of 14 December 2026:
- The original Apps Script Web App test successfully inserted one test RFQ into the private `RFQ Inbox` tab and generated an owner Gmail notification with an RFQ ID.
- The Google Forms public URL was created and opened successfully in the owner's browser, displaying the R&V DENIM CONNECT RFQ fields.
- A response submitted through the newer Google Forms trigger has **not yet** been independently verified in `RFQ Inbox` with a corresponding Gmail notification. Complete that test before widely promoting the new form.

The earlier standalone Apps Script Web App route is not used for buyers because it displayed a Google Drive “file unavailable” message on some devices. Do not link that old `/exec` route from the website. The active public intake is Google Forms.

### Final public-access check
Before promoting the form widely, open the public form link in a signed-out Incognito/Private tab and confirm that a buyer can view and submit without being forced to sign in. Then submit one clearly marked test response and verify that it creates exactly one new `Google Forms RFQ` row in `RFQ Inbox` and one Gmail alert to the owner. Do not submit another test unless you are comfortable creating a clearly marked test row in the live RFQ register. If Google requires sign-in, review the Google Forms responder settings and disable any sign-in/organization restriction that is not needed.

### Data handling
- Responses are stored in the private owner-controlled Google Sheet; do not publish its URL or ID.
- Notifications are sent to the owner Gmail configured in Apps Script.
- The privacy notice describes Google Forms, Apps Script, Sheets and Gmail processing.
- Never publish OAuth credentials, script deployment IDs, private Sheet IDs, or passwords.
- The old `rfq-apps-script/` standalone Web App source is retained as an unused fallback/reference; it is not the current buyer intake path.


## Trust and accuracy rules
- Do not invent company registration, legal entity name, office address, telephone, certifications, factory ownership, production capacity, customer logos, testimonials, prices, MOQ or delivery promises.
- Share verifiable business documents privately with a serious buyer when available and appropriate.
- Do not request or accept payment until the contracting party, written quotation/invoice, account beneficiary, scope, timeline and quality terms can be verified.
- Stock video and photography must carry source attribution where known and a clear illustration disclosure.

## Open-source approach
The site stays lightweight and static on GitHub Pages; no build chain or paid front-end framework is required. This reduces dependencies and avoids server costs.
Umami is a credible MIT-licensed open-source analytics option, but its self-hosted deployment needs a server and PostgreSQL. Do not add it until hosting exists and a privacy review is completed. See https://github.com/umami-software/umami.
Astro is an option if the site later grows into a larger multi-page content platform, but migrating the current static site is not needed for the present scope.

## Automated quality checks
GitHub Actions runs `scripts/check_site.py` on pushes and pull requests. The check validates required buyer-facing disclosures, RFQ fields and consent, in-page anchors, local page links, privacy page presence, and sitemap references. It uses Python's standard library and requires no paid service or repository secret.

Workflow: [Website quality checks](.github/workflows/site-check.yml).

## Open-source tools evaluated for future expansion
- **Umami (MIT):** selected as the preferred future privacy-first analytics candidate for campaign and conversion measurement. It is not embedded yet because self-hosting requires a server, Node.js 20.19+ and PostgreSQL 12.14+; GitHub Pages alone cannot run that backend.
- **Astro:** considered for a future multi-page rebuild. The current site is small, static HTML, so introducing a build tool now would add maintenance without solving the immediate buyer-trust or RFQ blockers.
- **Dify:** not copied into the public site. Its platform can power RAG and AI workflows, but its published minimum deployment is 2 CPU cores and 4 GiB RAM with Docker, and its license is the Dify Open Source License based on Apache 2.0 with additional conditions. Review the license and host/model requirements before adoption.
- **Chatwoot (MIT Community Edition):** suitable for a future shared inbox/live-chat operation, but its official self-host requirements include at least 8 GB RAM, PostgreSQL and Redis. It is not a no-infrastructure widget.
- **WebLLM (Apache-2.0):** can run models in supported browsers with WebGPU and no application server. It is not installed as a buyer chatbot because first-load model downloads and browser/hardware variability can harm conversion, and an unconstrained model could invent MOQ, price or capacity. A buyer-facing assistant must only answer from verified company facts and clearly hand uncertain questions to a person.

The implementation principle is to adapt legitimate open-source ideas within their licenses, not copy proprietary products, trademarks, closed models or paid features. No third-party AI model/API, paid service, server or advertising account has been activated.

## Maintenance
Update `index.html`, `privacy.html`, `sitemap.xml` and this README together when public service, data handling, or contact arrangements change.
