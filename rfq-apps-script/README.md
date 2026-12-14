# R&V DENIM CONNECT — RFQ Intake (Google Apps Script)

No-subscription RFQ backend using the owner's Google account, Google Sheets and Gmail.

## Current status
- Backend source and manifest are prepared in this repository.
- The public homepage still uses the safe copy-to-Instagram flow.
- The RFQ backend is NOT live until the owner imports the three files, authorizes Google services, deploys the web app, and completes an anonymous end-to-end test.
- Do not put the private spreadsheet URL, spreadsheet ID, deployment URL, passwords or OAuth tokens in the public repository or in a buyer-facing message.

## What the backend does
- Receives RFQ submissions from a public web app.
- Saves accepted briefs in a private Google Sheet owned by the deploying Google account.
- Sends the owner an email alert through Gmail.
- Validates name, contact, product category and consent; limits field lengths; uses a honeypot; and throttles repeated submissions by contact.
- Captures delivery city, material preference, size range, quantity, target date and project notes.
- Does not promise prices, MOQ, capacity, samples or lead times.

Google Apps Script quotas and account policies apply. This is a lightweight intake system, not a guaranteed delivery SLA or a complete CRM.

## One-time owner setup (about 10–15 minutes)

**Use the Google account that should own the RFQ register and receive new-lead notifications.** This step needs the account owner's Google authorization; it cannot be completed by a GitHub commit alone.

1. On a computer or phone browser, sign in to the intended owner Google account and open https://script.new.
2. Create a blank Apps Script project. Give it the project name R&V DENIM CONNECT — RFQ Intake.
3. In the left Files panel, open the default Code.gs. Replace its contents with the complete source from https://raw.githubusercontent.com/ahmadzecky04-droid/Rv-apparel-solutions/main/rfq-apps-script/Code.gs.
4. Click + → HTML, name the file exactly Index (capital I), and paste https://raw.githubusercontent.com/ahmadzecky04-droid/Rv-apparel-solutions/main/rfq-apps-script/Index.html.
5. Open Project Settings (gear icon), enable Show appsscript.json manifest file in editor, return to Files, open appsscript.json, and replace it with https://raw.githubusercontent.com/ahmadzecky04-droid/Rv-apparel-solutions/main/rfq-apps-script/appsscript.json. Save all files.
6. In the function selector, choose setupRfqSystem and click Run. Review Google's authorization screen and allow the requested Sheets and Gmail permissions for this project. Do not share the created spreadsheet publicly.
7. Choose getRfqSystemStatus and click Run. Confirm it reports configured: true, the intended owner email, the private spreadsheet URL and the RFQ Inbox tab. Keep that URL private.
8. Click Deploy → New deployment. Select Web app.
9. Set Execute as to Me (the deploying owner). Set Who has access to Anyone, including anonymous visitors if that option is shown. The manifest is configured as USER_DEPLOYING plus ANYONE_ANONYMOUS. Anonymous access is required so buyers do not need to sign in to Google. If Google Workspace policy blocks anonymous access, stop; do not use a login-only deployment for public buyer intake.
10. Click Deploy, complete any Google authorization prompt, and copy the production URL ending in /exec. Do not use the /dev URL; it is for editor-only testing.
11. Open the /exec URL in a private/incognito browser window where the owner is not signed in. Submit one clearly marked test RFQ using a test contact you control. Confirm all three: (a) the page shows a success message and RFQ ID, (b) exactly one test row appears in the private Sheet, and (c) the owner receives the Gmail notification.
12. Check the row includes Delivery Location. Remove the test row and test email after verification if desired.
13. Send the production /exec URL to the maintainer privately. Do not paste it into a public GitHub issue, README, or public chat. The homepage will only be switched from copy-to-Instagram to server intake after the URL is received and the anonymous test succeeds.
14. After the public form is connected, update the privacy notice so it accurately describes the live data collection, storage, access, and retention.

## What to do if Google does not offer anonymous access
Some Workspace administrators restrict public web apps. Do not lower the setting to anyone in the domain or anyone with a Google account and then advertise the form as open to all buyers. Keep the existing Instagram copy-to-DM form until an approved public intake route is available.

## Privacy and operational safeguards
- The register is private and owned by the Google account that ran setup.
- The script sends notifications only to the owner email saved during setup.
- Basic spam controls are included, but there is no CAPTCHA or IP-level rate limiting. Review submissions and Google quotas periodically.
- Buyer information is used to review and follow up on the production inquiry; do not use it for unrelated marketing without an appropriate basis.
- The live form is not a contract, quotation, purchase order or production commitment.
- The public privacy page must be updated before the server intake is enabled.
- Never commit secrets, private spreadsheet IDs, the deployed /exec URL or OAuth tokens to GitHub.

## Source files
- Code.gs: https://github.com/ahmadzecky04-droid/Rv-apparel-solutions/blob/main/rfq-apps-script/Code.gs
- Index.html: https://github.com/ahmadzecky04-droid/Rv-apparel-solutions/blob/main/rfq-apps-script/Index.html
- appsscript.json: https://github.com/ahmadzecky04-droid/Rv-apparel-solutions/blob/main/rfq-apps-script/appsscript.json
