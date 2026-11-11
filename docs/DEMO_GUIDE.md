# Presenter walkthrough

## Access

Run `D:\DriveMatch\Start-DriveMatch.ps1`. Open only **http://localhost:7180**. Read the generated username/password from `D:\DriveMatch\.local\DEMO_ACCESS.txt`. The primary named salesperson is Riya; the second account belongs to an isolated boundary-test tenant and cannot open Riya's purchases. A single assigned branch is selected automatically; the API rejects a supplied unassigned branch.

If the session expires (30 minutes idle or eight hours absolute), sign in again and resume the saved purchase from Leads. Use one of the fictional sample Mobile/Aadhaar/PAN numbers below. Do not enter real customer identifiers.

## Successful demonstration (SC01)

Customer onboarding now uses lookup only. There is no profile-permission role-play, OTP/code, resend or identity-simulation action to complete. Lookup records simulated retrieval, without marking consent or genuine verification. Screen 5 now uses one final salesperson submission action; separate dealer/bank sharing choices are no longer required in this local demo. [Current verification](ONBOARDING_SIMPLIFICATION_RESULTS_20261105.md).

The page starts with one identifier input and a short empty-state message. A successful lookup shows **Customer Profile** and **Financial Summary — Simulated**, followed by **Continue to Vehicle →**. Missing information displays **Not supplied**, while actual zero shows **₹0.00**. Existing saved corrections are retained. [Current screen and test evidence](CUSTOMER_SCREEN_RESULTS_20261105.md); [stored-field mapping](CUSTOMER_PROFILE_RESULTS_20261105.md).

1. On Dashboard, click **New application**. Enter **0000000001**, then press **Enter**. This retrieves Asha from the local simulated database without saving a purchase. **Continue to Vehicle** saves the internal draft; the permanent DM reference arrives at bank selection. [All 15 customers and their Mobile/Aadhaar/PAN test values](DEMO_CUSTOMER_LOOKUP.md) include four additional customers with different financial profiles.
2. The same **Customer Details** page shows a read-only customer profile, employment/address, income, existing total EMI, obligations and illustrative credit score below the input. Wait for loading to finish. Asha can also be found by Aadhaar **000000000001** or PAN **DEMOA0001A**; Esha uses mobile **0000000005**. Sample numbers are documented here rather than in an extra screen panel. Changing the input clears the old result and removes continuation until the new lookup succeeds. Searching saves no customer or draft; refreshing before Continue clears the unsaved preview.
3. Select **Continue to Vehicle** to save the selected customer/profile and open Vehicle. Repeated clicks/retries save one internal draft. Return to Customer or refresh the saved purchase to restore its identifier and profile. To correct a profile, expand **Edit profile details / view history** and save with a reason. Repeating a search saves nothing. A new intentional purchase creates a separate draft only when Continue is clicked. The final DM reference is created at bank selection.
4. In Vehicle, click the **City / Comfort / Blue** car card. Wait for the **Vehicle quotation** panel to load automatically: it shows every price component, INR 820,000 total and **Valid until**. Click **Continue to Finance →**; this saves the displayed quotation and opens Finance. Selecting a card alone saves nothing. There is no separate Save button. Tourer and Cross are alternate catalogue cards. Returning with the same saved choice preserves its quotation, expiry and comparison; choosing a different car requires a new comparison. Prices remain illustrative database values and cannot be overridden here. If retrieval fails or the preview expires, click the selected card again to refresh it; Continue stays disabled until a current quotation loads.

   Cards show a local thumbnail, variant and colour swatch. You can click anywhere on a card or use the arrow keys on the radio group. The saved choice remains visible when reopening a purchase. If it is no longer available, it stays checked and disabled with an explanation; choose an available car for a new quotation rather than expecting the application to switch it for you.

   After **Continue to Finance**, wait for **Saving quotation…**. Car choices and the stage buttons are locked until saving and confirmation finish. Finance opens automatically with the saved quotation. If a temporary save/read error appears, stay on Vehicle and retry Continue: the selected car, prices and validity remain visible. An expiry or conflict requires clicking the car again to refresh its quotation first. An unchanged retry reuses the saved quotation rather than adding a version.

   If this purchase already has a DM reference, changing its car keeps that reference and its existing lead status. Compare the new quotation and select a current offer again. Documents prepared for the earlier quotation remain in history, but you must replace/review them where required before final submission. Returning from Finance or reopening from Leads restores the saved car. Choosing a different card without Continue does not change Finance's saved quotation.
5. In Finance, enter **650000.00** loan, **170000.00** down payment, **60 months**. Save inputs and compare. Bank A and B are complete; C remains visibly unavailable. Bank A at 8.20% gives EMI 13,241.96, final instalment 13,241.97, total scheduled 794,517.61 and upfront 2,360.00. Cash outflow excluding down payment is 796,877.61. Read fees, sample tax and validity; choose **Confirm selection & create lead**.
6. Record the newly allocated **DM-year-sequence**. Nothing has been dispatched yet. In Documents choose **Get demo sample documents**. Download all three links. Upload each PDF into its matching checklist card. These watermarked PDFs contain this purchase's actual reference/customer code, vehicle and frozen quotation version/total. Do not reuse a different purchase's forms or an earlier quotation's samples. Generation alone approves nothing.
7. Wait for actual safety processing. Choose **Review exact version**, compare the original preview with each field, record the review reason and confirm. Unknown captures require manual transcription. Critical source mismatches cannot be edited into a different purchase; upload a correct replacement. Each replacement keeps the original version/history and invalidates readiness.
8. Open **Review**. The full-width **Review before sharing** summary shows the saved customer, quotation, selected lender and exact included filenames/versions. Submission checks follow below the files. Resolve each linked submission check. Missing files take you back to Documents; open **Review exact version**, then **Confirm exact version and purchase** for each required file. There are no separate sharing-choice buttons. Checks run automatically when Review opens and as saved work changes; **Recheck current evidence** is optional. If a check fails to load, submission pauses and checks retry when connected. Earlier-quotation warnings require new matching samples and exact-version review; they are not bypassed.
9. In **Final submission**, when **All current submission checks pass** appears, click **Submit to Dealer CRM** once. The button shows **Submitting…** and prevents repeated clicks. Both local deliveries remain: Dealer CRM / DMS and the selected bank. Wait for **Your purchase and submission are saved**, then view the two independent delivery cards. If saved details changed, read the updated Review and resolve its checks before clicking again. If submission is saved but delivery details cannot load, reload the same purchase; do not create another application. A lost response triggers a saved-state read, never an automatic repeat submission. Duplicate requests reuse the existing snapshot. `SIMULATED_SENT` means only local simulator acceptance, never a sanction. This action records staff demo intent, not genuine customer consent.
10. Refresh, reopen from Leads, stop/start the application and compare the reference, snapshot hash, originals and receipts. They persist.

**Reading delivery status:** **Application submitted** means the application is saved. The separate Dealer CRM and selected-bank lines show pending, retry waiting, blocked or receipt confirmation independently. **Delivery confirmed by the local simulator** requires that destination's saved receipt. A failure at one destination does not resend the successful one; use only its existing permitted retry action. Neither submission nor a local receipt means loan approval.

Test runs intentionally retain fictional purchases so restart/history can be checked. For a fresh presentation, choose **New application → 0000000001 → Enter**. Do not delete the database to clear the dashboard.

## Customer lookup errors

- Invalid format: correct the message beside the identifier field; no lookup request is sent.
- No match: **No customer record found. Check the entered details and try again.** No default customer or new purchase is created by that failed lookup.
- Not unique: use another identifier; the application does not choose a customer for you.
- Temporary failure: press Enter to retry. Previous search results are cleared and Continue stays unavailable until the required profile loads. If Continue cannot confirm its save, retry Continue to reuse the same save request. If a preview expires or changes, press Enter to review the current profile again.

Aadhaar and PAN appear masked in Customer Profile. Identifiers are submitted in the authenticated request body, not in the URL. [Current error-handling tests](CUSTOMER_ERROR_RESULTS_20261105.md).

If an old retired screen appears in an existing browser, open `http://localhost:7180` in a fresh private window. Old site caches can then be cleared for this origin only; the new application does not register an offline service worker.

## Automated/API scenario guide (not an onboarding selector)

The following versioned negative fixtures remain for automated regression. New screen lookups use normal SC01 transport; a customer name does not select failure behavior. Legacy code/consent routes remain for saved records and API tests.

| Scenario | What to demonstrate |
|---|---|
| SC01 | Two selectable offers, complete upload/review/share/submit. |
| SC02 | Entering even the current demo code deliberately fails; five attempts lock. This is the negative verification fixture. |
| SC03 | Complete verification/quote; all participating outcomes remain visible but none is selectable. |
| SC04 | Select a bank, omit a required file; preflight remains blocked. |
| SC05 | CRM fails twice; bank succeeds once. Retry only the waiting CRM destination or observe bounded automatic retries. |
| SC05B | Bank fails twice; CRM succeeds once. |
| SC06 | Bank adapter records acceptance, then reports a timeout. Receipt reconciliation completes without a second creation. |
| SC07 | Select an existing customer for another purchase. References and documents remain distinct. |
| SC08 | Edit profile/quote before submit; comparison/permissions become stale. The DM reference remains unchanged. |
| SC09 | Use the isolated account/branch fixture to prove inaccessible records stay inaccessible. |
| SC10 | Bank B has an unknown processing fee; it cannot be ranked/selected. Bank A remains usable. |

## Recovery

- Sample downloads include the type and permanent reference in the filename: `booking-DM-<year>-<sequence>.pdf`, `token-DM-<year>-<sequence>.pdf`, `application-DM-<year>-<sequence>.pdf`. Upload each into its matching card. **Uploaded safely · Review required** means the virus check passed but you still need **Review exact version → Confirm exact version and purchase**. **Replacement required** explains a known sample mismatch; renaming that file does not correct its contents.

- **Save inputs & compare** reuses a still-current comparison for exactly the same inputs. Changing a field disables offer selection until you save again. Retrying **Confirm selection & create lead** returns the same permanent reference and does not queue a CRM/bank delivery. Only the later explicit Submit action dispatches.

- Scanner unavailable/stale: file remains blocked. Restore scanner health and use **Retry safety check**. Infected files require replacement. Never mark one clean manually.
- Interrupted upload: choose **Retry interrupted upload** while this screen remains open. It reuses the same reservation, even if the server finalized before the response was lost. **Discard pending upload** clears the in-memory retry choice; it does not delete saved originals. Navigating away or signing out clears that choice. After reopening, inspect the saved checklist before selecting a new file. Chunk-level resume and persistence of unsaved files across browser restarts are not claimed.
- Quotation expired: save a current quotation and compare again; select again using the same purchase/reference.
- Critical match failure: use a correct replacement; name similarity does not permit reassignment.
- Offline: reconnect and reopen saved work. No business data is stored by a service worker or localStorage; unsaved form edits are not promised to survive a browser close.
- Withdrawal after submission blocks unsent deliveries. It does not delete a previously delivered simulator copy or rewrite the submitted snapshot.

## Physical tablet preparation — not yet accepted

`localhost` on a tablet means the tablet, not this PC. Current port binding is PC-loopback only. A separate approved LAN route, trusted HTTPS certificate, matching canonical origin and secure-cookie configuration are needed. Then test actual Android/iPad device, OS/browser, camera permission, orientation, interruption and fallback. No firewall/router changes or physical-device acceptance have been performed in this build. File-picker upload works in the desktop browser tests.

## Credential recovery

The generated handover file is the source for local demo access; ordinary starts preserve it. Run `node scripts/reset-password.mjs riya` from the project folder to rotate only the primary demo password. Read the replacement from `.local/DEMO_ACCESS.txt`. This revokes that account's sessions and preserves purchases, file bytes and encryption keys. The equivalent command for `boundary` was tested. If `.local` is lost, recover the owner's separately secured key/credential copy; a password reset cannot recover lost encryption keys. No public reset/signup endpoint is exposed.

## Choosing a branch and reading saved evidence

Your normal `riya` account has one assigned showroom and opens it automatically. The authorized branch remains visible at every size. An account with multiple active assignments chooses a branch after signing in and can later use **Switch workspace**. Switching rotates the server session; unsaved form edits are left behind, while saved purchases remain in their original branch. No branch editor or role selector has been added.

Leads shows masked contacts. Input validation identifies the affected finance/profile field. The reference/save bar remains visible while reviewing a purchase; unsaved edits still require the relevant Save action. The app does not claim success simply because any request returned.

On portrait screens, document review opens **Original** first; use **Review fields** to compare and confirm. A failed camera request explains the file-picker fallback. Capture stays unavailable until a frame exists. Actual device capture acceptance remains pending.

After submitting, **Frozen submission summary** shows the original quote, selected terms and exact submitted document versions with authenticated downloads. The two destination cards retain separate receipt, attempt and recovery states. A copied or downloaded file is not remotely revoked by signing out.

## Submission and recovery (Section 8)

If submission reports an uncertain result, keep the same purchase/reference. Use **Reconnect and reload saved state** or reopen that purchase. If saved, open **View delivery and history**; do not create another application. If not saved, correct any linked check and retry the same Submit button. A lost response does not mean the submission failed. [Tested failure/retry behavior](REVIEW_IDEMPOTENCY_SAFETY_20261111.md).

On Review, resolve each linked check and click **Submit to Dealer CRM**. This queues the existing CRM and selected-bank simulators independently. Changing the quotation, selection, files or destination configuration requires the current evidence to pass server checks again. Final submission freezes the purchase once without manufacturing customer-consent records. If the connection drops, reload the saved purchase and open Delivery & history; do not start another purchase.

CRM and selected-bank results are independent. Retry this destination only keeps its scheduled 5s/30s delay and three-attempt budget. A simulated pending observation is unresolved, never a sanction. A blocked integrity/configuration result needs the demo owner; creating a replacement job is not recovery. Customer withdrawal prevents unsent sharing and retains already accepted simulator copies/history.

## Connection loss and shared-tablet sessions

When the connection drops, the screen identifies the last confirmed server save. Unsaved edits and interrupted requests are not confirmed. Reconnect automatically reloads saved state when the browser regains its network, or use **Reconnect and reload saved state** after a server outage. Neither path resends an upload or submission. Check the saved result before choosing an explicit retry.

Sign out before handing the tablet to another presenter. Other open tabs clear their workspace when that session is signed out or switched. The code panel is customer role-play for a synthetic demonstration; it is not real authentication or legal consent evidence. Local HTTP is limited to loopback; physical device/trusted HTTPS testing has not been accepted.

Private settings remain in .local and ordinary startup preserves their bytes. The startup helper checks private Windows file permissions and refuses incomplete key configuration. Restore the existing files if missing; do not generate replacement encryption keys for saved work. See SECURITY_VALIDATION_20261022.md for tested security and operational boundaries. Scanner updates and package/image downloads are separate from business integration; the installation is not air-gapped.

## Current names and older recordings

Use `riya` for the presenter journey and `boundary` for isolated tenant checks. Read the current password from `.local/DEMO_ACCESS.txt`. Sign in again after the naming update; old sessions and old `.demo` usernames no longer work. The previously recorded walkthrough predates this rename: use the new names when following it. Current customers appear as Asha, Esha, etc.; already submitted evidence retains the original names.

## Finance repair — current presenter steps

On Finance, enter Requested loan, Down payment and Tenure. The first two amounts must add up to the saved on-road quotation. Valid inputs save and compare automatically after a short pause; there is no Save inputs & compare button. SC01 shows HDFC Bank (A), ICICI Bank (B) and State Bank of India (C) as demonstration display names from the bank master, with unchanged local sample offers. Select a bank explicitly to create/continue the lead. Existing saved comparisons keep their historical financial values until input changes or expiry. [Detailed examples and recovery](FINANCE_REPAIR_RESULTS_20261110.md); [current bank-name mapping and preservation evidence](BANK_DISPLAY_NAMES_20261110.md).
