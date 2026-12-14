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
- The homepage RFQ form currently collects product, quantity, fabric, size range, target date, delivery destination and details to prepare a buyer-approved message in the visitor's browser. It does **not** submit to or store data on an R&V server.
- The form requires explicit consent before opening the Instagram message flow.
- A standalone privacy notice and an educational buyer guide are published and included in the sitemap.

## RFQ intake backend (not yet live)
The optional Google Apps Script implementation is in `rfq-apps-script/`.
It can create a private Google Sheet RFQ register, validate buyer input, record consent, reduce repeated submissions and notify the owner by email.

Before it is described as live or connected to the homepage, the owner must:
1. Deploy the Apps Script as a Web App using the owner's Google account.
2. Set execution to the owner and access to the level required for public buyer submissions.
3. Run the setup function and retain the private register URL securely.
4. Test an actual inquiry end-to-end: browser success, one private Sheet row, owner email alert.
5. Update the homepage only after the deployed endpoint and privacy notice have been reviewed.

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

## Maintenance
Update `index.html`, `privacy.html`, `sitemap.xml` and this README together when public service, data handling, or contact arrangements change.
