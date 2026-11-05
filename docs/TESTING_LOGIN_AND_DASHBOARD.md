# Testing sign-in, saved work and dashboard totals

Updated 5 November 2026. Open http://localhost:7180. Use **riya**, not the old `riya.demo` username. The current passwords are in the private file `D:\DriveMatch\.local\DEMO_ACCESS.txt`. Use **boundary** only for the separate tenant/isolation checks.

## 1. What “reopen saved work” means

It means returning to the **same saved purchase** after signing out. You are checking that the application kept the record on the server. You are not creating another application or restoring an old signed-in session.

1. Sign in as **riya**. Note the selected **Authorized branch**.
2. Open **New application**, select SC01 / Asha, then **Save draft and continue**. Alternatively, open an existing saved purchase.
3. Note the reference displayed above the journey. An early purchase has a **DRAFT-…** reference. After bank selection and lead creation it has a permanent **DM-year-sequence** reference. A new draft does not yet have a DM reference.
4. Save any step you are testing using that step's Save/Confirm button. Simply typing into a field does not prove it was saved.
5. **Sign out**, then sign in again as **riya** to the same branch.
6. Click **Saved purchases** on the Dashboard, or choose **Leads**. Search for the exact reference you noted.
7. Click the record's **Resume** action for work in progress, or **View** for submitted/withdrawn work.
8. Confirm that the same customer, reference, last saved step and previously saved information are present. Submitted work should retain its frozen summary, documents and destination history.

**PASS:** the same purchase reopens; saved information is unchanged; no second purchase or submission is created merely by opening it. **Do not click New application again** to perform this check. An incomplete field edit that was never saved is not expected to survive sign-out.

## 2. Clickable dashboard totals

The entire card, including its number, is clickable and keyboard accessible. Clicks open a clean Leads view in the same authorized branch. A status link stays selected after a page reload.

| Card | Records opened | What to check |
|---|---|---|
| Saved purchases | All saved statuses | Status is All statuses; previous search/bank/vehicle/date restrictions are cleared. |
| Leads created | Current status LEAD_CREATED | Each row has this current status. Submitted leads are counted under Submitted instead. |
| Submitted | Current status SUBMITTED | Open a record with View to inspect the saved snapshot and independent local delivery outcomes. Submitted does not mean bank loan approval. |
| Withdrawn | Current status WITHDRAWN | The record and history remain available; it is not a deleted purchase. |

The number is for the whole current branch, while the list is paginated at ten records per page. For example, a total of 26 with ten visible rows is expected; use Next. A zero count opens a clear empty view. The cards show current status counts, not historical lifetime transition totals. Use Tab and Enter to check keyboard access.

## 3. Disabled staff, revoked sessions and assignment dates

This phase has no staff-administration screen. Selecting another role or branch is not a valid test of disabling a user. These are server-enforced conditions checked by owner-run automation.

Start DriveMatch, then run this in PowerShell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "D:\DriveMatch\Test-DriveMatch-StaffAccess.ps1"
```

The command creates one temporary synthetic identity inside the isolated boundary tenant. It does **not** disable or edit `riya`, `boundary`, their passwords or their assignments, and it does not create any customer purchases. At completion the test identity/assignment are disabled and its sessions revoked. The disabled test record is retained for traceability, not offered as a presenter login.

| Check | Expected result |
|---|---|
| Active staff with a current assignment | Login succeeds and the assigned dashboard opens. |
| Staff disabled after signing in | The existing session cannot read or create purchases; a fresh login is denied. |
| Assignment made inactive | Current access is denied; fresh login cannot choose the inactive assignment. |
| Assignment starts tomorrow | Access is denied until the start date; no client role/branch choice overrides it. |
| Assignment ended in the past | Access is denied. An unset end date remains valid while other conditions are satisfied. |
| Session revoked | The old session receives 401; an otherwise active user may sign in to obtain a new session. Revoking a session is different from disabling the account. |
| Unassigned branch requested | The server rejects the branch switch. |
| Test assignment restored, then logout | Access works after restoring the valid conditions; logout invalidates that session. |
| Cleanup and presenter preservation | The generated test identity is disabled; original presenter accounts and assignments match their initial state. |

The console prints PASS/FAIL lines and the evidence directory. Open `results.json` in that directory. Expected rejection responses are a **passing security check**, not a broken login. Failed assertions produce a nonzero exit code and should be investigated, not bypassed. The command needs local workspace/Docker access; ordinary staff do not receive an account-disable button.

## Suggested testing order

1. Sign-in and assigned branch.
2. Save one draft, sign out, sign back in and reopen that exact reference.
3. Click all four totals and check filters, pagination and keyboard focus.
4. Run the staff-access command and inspect its results.
5. Continue the existing SC01 presenter walkthrough for finance, documents and submission. Use the updated usernames when following an older video/PDF.

These checks validate the local salesperson demonstration. They do not certify organization SSO, live bank/CRM integration or physical devices.
