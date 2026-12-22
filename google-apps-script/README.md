# Fresh Datespot Google Sheets connection

New destination: https://docs.google.com/spreadsheets/d/15GfFqb3MHWjfiqDX9vDyJrm6wX1kqAMFkZR04WNp4iM/edit

The **Leads** tab contains: Date, Full Name, Phone Number, Status, Notes, Payment Screenshot, **Plan**.

## How plans and slots work

| Plan | Price | Slots per month |
|------|-------|-----------------|
| Monthly | Rs 199 | 25 |
| 6 Months | Rs 999 | 50 |
| One Year | Rs 1999 | 100 |

A successful screenshot upload saves the image privately in Google Drive, adds a row with the plan, and takes one slot from **that plan only**. Counters reset automatically on the 1st of every month (Asia/Kolkata). One phone number takes one slot per plan per month (re-uploads do not take another). When a plan reaches 0, further uploads for it are rejected. Payment is **not** verified automatically; check the screenshots in the sheet.

Edit the quotas in `PLAN_SLOTS` (top of `Code.gs`) and in `src/app/plans.ts` together.

## Deploy before merging the website change

1. Open the Apps Script project that backs the current `/exec` URL (Extensions > Apps Script on the Leads spreadsheet).
2. Replace its `Code.gs` with `google-apps-script/Code.gs` from this repo and save.
3. Run `authorizeScreenshotStorage` once and grant Google Sheets and Drive permissions.
4. Deploy > **Manage deployments** > edit the existing Web app deployment > **New version** > Deploy. Keeping the same deployment keeps the same `/exec` URL, so `SHEET_URL` in `src/app/slots.tsx` needs no change. (If you create a brand new deployment instead, paste its URL into `SHEET_URL`.)
5. Check `/exec?action=slots&callback=dsCheck` returns `dsCheck({"plans":{"monthly":25,"six":50,"year":100}});`.
6. Test a real signup from a preview build for each plan: upload an image, submit a name and phone, confirm one `Leads` row with a screenshot link and the plan name, and that only that plan's count dropped by 1.
7. After those backend tests pass, merge the pull request. A GitHub commit **does not** deploy Google Apps Script.

**Do not merge without deploying and verifying the Apps Script**, or the slot cards will show the default counts and uploads will fail. Do not publish the screenshot folder or personal details publicly.

## Payment screenshots

Screenshots are not uploaded or stored anywhere. The site only shows a short "verifying" screen, then sends the member to the Telegram link. The sheet row gets the name, phone, plan and "Verify on Telegram" in the screenshot column, and one slot is taken. Check payments manually in your bank app and Telegram.

No Drive permission is needed. After pasting a new Code.gs use Deploy > Manage deployments > Edit (pencil) > Version: New version > Deploy.
