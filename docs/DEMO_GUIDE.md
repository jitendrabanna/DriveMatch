# Presenter walkthrough

## Access

Run `D:\DriveMatch\Start-DriveMatch.ps1`. Open only **http://localhost:7180**. Read the generated username/password from `D:\DriveMatch\.local\DEMO_ACCESS.txt`. The primary named salesperson is Riya; the second account belongs to an isolated boundary-test tenant and cannot open Riya's purchases. A single assigned branch is selected automatically; the API rejects a supplied unassigned branch.

If the session expires (30 minutes idle or eight hours absolute), sign in again and resume the saved purchase from Leads. No phone number, PAN, Aadhaar or `test:` alias syntax is required.

## Successful demonstration (SC01)

1. On Dashboard, click **New application**. Choose **New fictional customer** and **SC01 — Successful comparison**. Save the draft. Its initial DRAFT reference is temporary; the DM reference arrives at bank selection.
2. In the customer role-play panel, read and **Accept profile retrieval**. Choose **Create demo code**, then **Show current demo code**. Enter that six-digit code and **Verify demo contact**. The panel is a visible local role-play; no SMS is sent. Codes expire in 120 seconds, resend after 30 seconds, five invalid attempts lock a challenge. A new code invalidates the previous challenge.
3. Choose **Run identity simulation & retrieve profile**. This separate action retrieves the fictional aggregate income/EMI/score. It is not an RBI/identity/bureau lookup. Edit address/employment/amounts if desired; record a reason and save a new profile version. Unknown optional amounts remain unknown and require completion before comparison can become selectable.
4. Continue to Vehicle. Choose **Demo Aurora / City / Comfort / Blue**. Save the versioned quotation. The fixture totals INR 820,000. Prices are illustrative and cannot be overridden.
5. In Finance, enter **650000.00** loan, **170000.00** down payment, **60 months**. Save inputs and compare. Bank A and B are complete; C remains visibly unavailable. Bank A at 8.20% gives EMI 13,241.96, final instalment 13,241.97, total scheduled 794,517.61 and upfront 2,360.00. Cash outflow excluding down payment is 796,877.61. Read fees, sample tax and validity; choose **Confirm selection & create lead**.
6. Record the newly allocated **DM-year-sequence**. Nothing has been dispatched yet. In Documents choose **Get demo sample documents**. Download all three links. Upload each PDF into its matching checklist card. These watermarked PDFs contain this purchase's actual reference/customer code, vehicle and frozen quotation version/total. Do not reuse a different purchase's forms or an earlier quotation's samples. Generation alone approves nothing.
7. Wait for actual safety processing. Choose **Review exact version**, compare the original preview with each field, record the review reason and confirm. Unknown captures require manual transcription. Critical source mismatches cannot be edited into a different purchase; upload a correct replacement. Each replacement keeps the original version/history and invalidates readiness.
8. Open Review. Resolve every linked blocker. In the separate customer role-play choices accept **dealer sharing** and **bank sharing**. They cover different data/documents and this exact scope. A change requires renewed permission.
9. Click **Submit to both local destinations** once. Duplicate requests are safe, but the UI does not automatically resend offline. See one immutable snapshot and independent delivery cards. `SIMULATED_SENT` means only the local adapter accepted its payload; it is never a sanction.
10. Refresh, reopen from Leads, stop/start the application and compare the reference, snapshot hash, originals and receipts. They persist.

Test runs intentionally retain fictional purchases so restart/history can be checked. For a fresh presentation, choose **New application → New fictional customer → SC01**. Do not delete the database to clear the dashboard.

If an old retired screen appears in an existing browser, open `http://localhost:7180` in a fresh private window. Old site caches can then be cleared for this origin only; the new application does not register an offline service worker.

## Scenario guide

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

- **Return to staff · hide demo code** hides the revealed code and focuses the staff identity/profile section. The code also disappears after verification, expiry, navigation or session change. A changed permission requires a new challenge; another sign-in cannot reveal this session's code.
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

On Review, resolve each linked check and accept dealer/bank sharing separately. The choices cover the current evidence; changing the quotation, selection, files or destination configuration requires review again. Explicit final submission freezes the purchase once. If the connection drops, reload the saved purchase and open Delivery & history; do not start another purchase.

CRM and selected-bank results are independent. Retry this destination only keeps its scheduled 5s/30s delay and three-attempt budget. A simulated pending observation is unresolved, never a sanction. A blocked integrity/configuration result needs the demo owner; creating a replacement job is not recovery. Customer withdrawal prevents unsent sharing and retains already accepted simulator copies/history.

## Connection loss and shared-tablet sessions

When the connection drops, the screen identifies the last confirmed server save. Unsaved edits and interrupted requests are not confirmed. Reconnect automatically reloads saved state when the browser regains its network, or use **Reconnect and reload saved state** after a server outage. Neither path resends an upload or submission. Check the saved result before choosing an explicit retry.

Sign out before handing the tablet to another presenter. Other open tabs clear their workspace when that session is signed out or switched. The code panel is customer role-play for a synthetic demonstration; it is not real authentication or legal consent evidence. Local HTTP is limited to loopback; physical device/trusted HTTPS testing has not been accepted.

Private settings remain in .local and ordinary startup preserves their bytes. The startup helper checks private Windows file permissions and refuses incomplete key configuration. Restore the existing files if missing; do not generate replacement encryption keys for saved work. See SECURITY_VALIDATION_20261022.md for tested security and operational boundaries. Scanner updates and package/image downloads are separate from business integration; the installation is not air-gapped.

## Current names and older recordings

Use `riya` for the presenter journey and `boundary` for isolated tenant checks. Read the current password from `.local/DEMO_ACCESS.txt`. Sign in again after the naming update; old sessions and old `.demo` usernames no longer work. The previously recorded walkthrough predates this rename: use the new names when following it. Current customers appear as Asha, Esha, etc.; already submitted evidence retains the original names.
