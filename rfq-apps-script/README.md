# R&V DENIM CONNECT — RFQ Intake (Google Apps Script)

Optional no-subscription intake backend for the static GitHub Pages website.

## What it does
- Receives RFQ submissions on a Google Apps Script web app.
- Stores each accepted brief in a private Google Sheet owned by the deploying Google account.
- Emails the owner a notification through Gmail.
- Validates required fields, limits field lengths, checks consent, uses a honeypot and applies a short duplicate-submission throttle by contact.
- Does not promise prices, MOQ, capacity, samples or lead times.

Google Apps Script quotas and Google account/service policies apply. This is not an unlimited SLA or a guaranteed delivery service.

## Deploy it
1. Sign in to the Google account that should own R&V's RFQ register and receive alert emails.
2. Open https://script.new and create a blank Apps Script project.
3. Replace the default Code.gs contents with this repository's Code.gs.
4. Click + beside Files, choose HTML, name it exactly Index, and paste the contents of Index.html.
5. Save the project.
6. In the function selector, choose setupRfqSystem and click Run once. Review and authorize the requested Google Sheets and Gmail permissions.
7. Confirm the execution result returns the intended owner email and a private RFQ spreadsheet URL. Keep the Sheet private; do not share it with buyers.
8. Choose Deploy → New deployment → Web app.
9. Configure Execute as: Me and Who has access: Anyone, so buyers do not need to sign in. Deploy and complete the Google authorization steps.
10. In the access setting, choose public access that allows buyers who are not signed in to Google, if your Google account offers it. Do not choose a domain-only option. Google distinguishes access for logged-in users from anonymous public access; Workspace administrators may restrict anonymous deployment. Copy the deployment URL ending in /exec. Keep it private until tested.
11. Test the /exec URL in a private/incognito browser window using a clearly marked test inquiry. Confirm: (a) the browser reports success, (b) one row appears in the RFQ Sheet, and (c) the owner receives the email notification. Remove the test row/email afterward if desired.
12. Send the /exec URL to the R&V website maintainer. The homepage should only be switched to the live intake after the deployed URL has been tested end-to-end and the privacy notice has been updated to reflect the live data flow.

## Important safety and privacy notes
- Do not paste passwords, OAuth tokens, deployment secrets or private spreadsheet IDs into GitHub.
- Do not make the RFQ spreadsheet public.
- Anyone can open the deployed web app; the intake form includes basic spam controls but no CAPTCHA. Review the Sheet periodically for spam.
- The script stores the submitted contact and project details in the owner's Google Sheet and sends the owner an email notification. It does not share buyer details with prospect companies.
- Google Apps Script / Sheets / Gmail quotas may apply.
- The present GitHub Pages form must remain clearly labeled as a copy-to-DM form until the /exec endpoint is deployed and tested. Do not claim server-side lead capture before that point.
