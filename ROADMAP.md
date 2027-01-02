# BillPro roadmap

Updated 2 January 2027. [PRODUCT.md](PRODUCT.md) explains what BillPro does and why. [DESIGN.md](DESIGN.md) covers how it looks and moves.

| Milestone | Status |
|---|---|
| M0 Project base | Built |
| M1 Tariff engine | Built. Waiting for real bills to compare. |
| M2 Core app | Built. Waiting for five people to try it. |
| M3 Splash and motion | Built. Waiting for a test on a low-cost phone. |
| M4 Languages, Firebase, reminders | Built. Waiting for reviewers and tests on a real phone. |
| M5 Sharing and Pro | Sharing, PDF, accounts and payments are built. The purchase is not. |
| M6 Release | Not started |

Milestones are in order and have no dates. Each one ends when its exit check passes.

## Start these now

These depend on other people and can hold up the launch.

- [x] **Get the water tariff.** Gazette Extraordinary 2398/19 of 21 August 2024.
- [ ] **Collect real bills.** At least 10 electricity (EDL and LECO) and 10 water, covering low, middle and high use and different day counts. Remove names, addresses and account numbers. Keep them out of this public repo.
- [ ] **Check the Play developer account.** Personal accounts created after 13 November 2023 need 12 testers opted in for 14 days in a row before production access. An organization account needs a D-U-N-S number.
- [ ] **Line up reviewers.** One native Sinhala and one native Tamil speaker.
- [x] **Choose the package ID.** `lk.infiax.billpro`. It is permanent after the first upload.

## M0: Project base

- [x] React, TypeScript and Vite app with Capacitor 9 and the Android project
- [x] Colours, type scale and motion tokens as CSS variables
- [x] Geist, Geist Mono, Noto Serif Sinhala and Noto Serif Tamil bundled
- [x] GitHub check that runs types, tests and build on every PR

**Exit:** the app opens on a real Android phone in airplane mode and shows all four fonts correctly.

## M1: Tariff engine

Everything else depends on these numbers being right. This milestone has no screens.

- [x] Tariffs stored as dated data: effective date, blocks, fixed charges, source link
- [x] Electricity calculation with block limits scaled to billing days
- [x] Water calculation ([#24](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/24)). Bills for other than 30 days still need checking against real ones.
- [x] "Units left before the next jump" and its cost
- [x] Each saved estimate records its tariff version

Electricity tests for 30 days, from PUCSL's formula:

| Units | Charge | Fixed | Total |
|---|---|---|---|
| 0 | 0 | 80 | 80 |
| 30 | 150 | 80 | 230 |
| 31 | 159 | 210 | 369 |
| 60 | 420 | 210 | 630 |
| 61 | 860 | 400 | 1,260 |
| 90 | 1,440 | 400 | 1,840 |
| 91 | 1,468 | 1,000 | 2,468 |
| 120 | 2,280 | 1,000 | 3,280 |
| 121 | 2,324 | 1,500 | 3,824 |
| 180 | 4,920 | 1,500 | 6,420 |
| 181 | 5,950 | 2,500 | 8,450 |

The engine matches PUCSL's calculator code on 64,814 cases: 0 to 700 units and 1 to 92 days.

To check against real bills: PUCSL's calculator does not scale the fixed charge for longer bills, although its table calls it a monthly charge. A 60-day bill may cost more than we estimate.

**Exit:** every collected bill matches to within Rs. 1, or the difference is explained and documented. If taxes or LECO bills differ, fix that here.

## M2: Core app

- [x] Language choice on first launch, changeable in Settings, with every text stored as a translation ([#5](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/5))
- [x] One themed selector for language, account, month, dates and reminder day, with no default system popups ([#6](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/6))
- [x] Home, calculator, charge breakdown, bill details and history
- [x] Block watch
- [x] Save, correct and replace a month; enter the actual bill
- [x] Storage on the phone, with a version number so later updates can migrate it
- [x] Empty, error and partial-month states

**Exit:** five people who have not seen BillPro each get an estimate from a real meter reading without help.

## M3: Splash and motion

- [x] App icon and Android splash from the brand kit
- [x] Invisible handover, then the splash contracts into the total
- [x] Floating bottom bar on every page: sliding marker, standard Lucide icons and one short motion per icon ([#12](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/12))
- [x] One shared transition system for pages, tabs and sheets ([#13](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/13))
- [x] Sidebar drawer that follows the finger, iOS style ([#14](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/14))
- [x] Home chart of six months, now a line chart of usage ([#19](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/19), [#48](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/48))
- [x] Maroon theme, one header and the sidebar on every page ([#44](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/44), [#46](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/46))
- [x] Amounts arrive smoothly the first time ([#20](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/20))
- [x] Reduced-motion version
- [x] Splash leaves even if loading fails

**Exit:** on a low-cost Android phone there is no white flash, no stuck splash and no visible stutter. Record the opening in slow motion to check.

## M4: Languages, Firebase, reminders and access

- [ ] All text in English, Sinhala and Tamil, including errors and notifications. Written, and waiting for native reviewers. ([#5](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/5))
- [x] Firebase Analytics, on by default with a switch in Settings, without readings, amounts, names or account numbers ([#2](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/2))
- [x] Firebase Crashlytics, for both Android and JavaScript errors ([#3](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/3))
- [ ] Firebase push notifications for news such as tariff changes. Built, and waiting for a test on a real phone. ([#4](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/4))
- [x] Monthly reminder, sent by the phone so it works offline, days 1 to 28, asking for permission only when turned on ([#34](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/34))
- [x] Reminder survives a restart and a time change
- [x] Screen reader, 200% text and 320 px width pass ([#36](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/36))
- [ ] Separate About, Privacy and Terms pages, opened from the sidebar and Settings. Built, and waiting for a legal review. ([#15](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/15))
- [ ] Deep links on `billprolk.web.app`. They still need the Play signing fingerprint. ([#16](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/16))

**Exit:** both native speakers approve every screen on a phone. A test event, a test crash and a test push all arrive, and the app still works offline.

## M5: Sharing and Pro

- [x] Share a bill as a picture card, with a WhatsApp button ([#11](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/11))
- [ ] One-time purchase and restore through Google Play
- [x] More than one home. Open to everyone until the purchase exists. ([#40](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/40))
- [x] Electricity-only and water-only accounts, added from Home ([#50](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/50))
- [x] Optional account number and name on the bill ([#49](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/49))
- [x] Payment record, with what is left to pay ([#51](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/51))
- [x] PDF export with correct Sinhala and Tamil. Open to everyone until the purchase exists. ([#38](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/38))

The PDF goes through Android's own print system, because common JavaScript PDF libraries often break Sinhala and Tamil letters. Text copied out of the PDF can still come out broken in those two languages.

**Exit:** a shared card arrives readable in WhatsApp. Buy, restore after reinstalling, and refund all work with a Play test account.

## M6: Release

- [ ] Real screenshots for [billpro-listing.md](billpro-listing.md), and remove anything the build does not do
- [x] Public [privacy policy](https://billprolk.web.app/privacy) and support email
- [ ] Publish the website again, so its Privacy page mentions account numbers and payments
- [ ] Data safety form and government-app declaration. The form must cover Firebase. Account numbers, names and payments stay on the phone.
- [ ] Check that Android backup of saved readings matches what the privacy policy says. Cloud backup is off. Copying to a new phone with Android's setup still needs a test.
- [ ] Closed test, then a staged release

**Exit:** closed testers report no wrong estimates and no open crash.

## After launch

Do these only if the evidence supports them.

| Idea | Do it when |
|---|---|
| Update tariffs without an app update | A rate change reaches users too slowly through Play |
| Read a bill from an uploaded PDF with AI ([#9](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues/9)) | Version 1.0 is stable, and we have decided whether the AI runs on the phone or online |
| Tenant bill splitting | Landlords ask for it or buy Pro |
| Home-screen widget | People return monthly but ask for quicker access |
| Backup and restore file | Users report losing history |
| iOS | Android has steady monthly use |

### Measure

- Estimate against actual bill, from testers who agree to share
- Monthly return, installs and uninstalls, from Play Console
- Screens and features used, from Firebase Analytics
- Crash-free users, from Crashlytics
- Share of installs that buy Pro
- Weekly rank for "Sri Lanka electricity bill calculator" and "water bill calculator"

## Keeping tariffs correct

1. Check the PUCSL and NWSDB pages at the start of every month, and when a change is in the news.
2. Open an issue with the decision document linked.
3. Add a new dated tariff. Never edit an old one.
4. Add tests from the official calculator, then release.

## How we work

Every bug or fix follows the same path:

1. **Issue:** what happens, what should happen, steps and phone model
2. **Branch:** one branch per issue, from `main`
3. **Pull request:** includes `Closes #<issue number>`, with a test that fails without the fix where possible
4. **Merge:** after the checks pass. Then delete the branch, so only `main` remains.

Wrong estimates come before every other bug.

Never put a real bill, account number, address, signing key or Firebase file (`google-services.json`, service account keys) in an issue or in this repo. It is public.
