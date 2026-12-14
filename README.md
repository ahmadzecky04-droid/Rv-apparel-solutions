# R&V Apparel Solutions — DENIM CONNECT

Static B2B website for apparel sourcing and production coordination through partner workshops in Bandung Raya, Indonesia.

## Website
- Main site: https://ahmadzecky04-droid.github.io/Rv-apparel-solutions/
- Privacy notice: https://ahmadzecky04-droid.github.io/Rv-apparel-solutions/privacy.html
- Buyer guide: https://ahmadzecky04-droid.github.io/Rv-apparel-solutions/panduan-brief-produksi-denim.html
- Instagram: https://www.instagram.com/rvapparelsolutions/

## What the site currently communicates
- R&V coordinates buyer requirements with a network of partner workshops; it does not claim that partner facilities are owned by R&V.
- MOQ, pricing, capacity, sample availability, QC scope and lead times are evaluated and confirmed per project.
- Stock imagery is explicitly identified as illustrative, not proof of R&V's facilities, customers, products or completed work.
- The buyer-facing trust section explains written quotations, sample approval, payment verification, QC and responsibilities.
- The homepage RFQ form currently collects product, quantity, fabric, size range, target date, delivery destination and details to prepare a buyer-approved Instagram message in the visitor's browser. It does **not** submit to or store data on an R&V server.
- The operational contact identity shown publicly is R&V Apparel Solutions / DENIM CONNECT, operational PIC Ahmad Zecky, service area Bandung Raya. The contracting legal entity and payment beneficiary must be verified and named in the commercial documents before a buyer commits.
- The form requires explicit consent before opening the Instagram message flow.
- A standalone privacy notice and an educational buyer guide are published and included in the sitemap.

## RFQ intake backend (not yet live)
The optional Google Apps Script implementation is in `rfq-apps-script/`.
It can create a private Google Sheet RFQ register, validate buyer input, record consent, reduce repeated submissions and notify the owner by email.

The installation is now packaged as a **single Code.gs file**; no separate HTML file or manifest editing is required. The owner only needs to:
1. Open https://script.new while signed in to the Google account that should own the RFQ register.
2. Replace the default Code.gs with the complete source at https://raw.githubusercontent.com/ahmadzecky04-droid/Rv-apparel-solutions/main/rfq-apps-script/Code.gs.
3. Run setupRfqSystem() once and approve Google's Sheets/Gmail permissions.
4. Deploy as a Web app, execute as the owner, and allow anonymous public access if Google offers that option.
5. Test the /exec URL in an Incognito browser and confirm one private Sheet row plus the owner Gmail notification.

The homepage is not connected until the owner privately provides the production /exec URL and the test succeeds. The privacy notice and public RFQ flow will only be switched after that verification.

See [RFQ deployment instructions](rfq-apps-script/README.md). Never expose a private Sheet ID, token, password or deployment secret in the public repository.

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
