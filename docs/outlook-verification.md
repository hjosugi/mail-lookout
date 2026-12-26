# Verifying Mail Lookout in Outlook

Use a test mailbox and controlled recipients. Use a unique subject for each
case, synthetic order details and a harmless attachment. Record the add-in
build, client, mailbox type, browser and result. Never commit mailbox contents,
personal addresses or sign-in material.

## What the automated checks cover

- `bun run check` builds the add-in and tests its rules, manifest wiring,
  Office callbacks, storage failures and one-use confirmations. The coverage
  minimums are 95% of lines, statements and functions, and 90% of branches
  across the domain, config, i18n and Office adapter modules.
- `bun run test:browser` runs against the current `dist/`. It opens separate
  settings, review and command pages, simulates Office.js and replays the
  send event. It also exercises the emulator. All requests are intercepted.
- `bun run validate` checks the development manifest. Run
  `bun scripts/validate-manifest.js dist/manifest.xml` for the release manifest.
  A validation service outage can produce a skipped check with exit code zero.
  Look for an explicit valid result.
- `bun run heartbeat` checks the currently hosted files. It cannot tell you
  whether an unpublished local change works in Outlook.

## Checks requiring a mailbox

Repeat in Outlook on the web and new Outlook for Windows. Start with a
[development sideload](https://learn.microsoft.com/en-us/outlook/add-ins/sideload-outlook-add-ins-for-testing)
in an isolated test mailbox. Verify the pane loads the intended build over
trusted HTTPS, with no duplicate production installation. Check organisation
policy and the [supported Smart Alerts clients](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/onmessagesend-onappointmentsend-events).

Check **My add-ins** before installing. Two copies with different add-in IDs
can repeatedly ask for approval. Each copy consumes its own confirmation
when the send event runs again. If this happens, stop retrying, check Sent
Items, remove only the temporary copy and reload Outlook. Use a separate
mailbox without the published add-in for the full development send test.
If a localhost pane is blank, check the browser's permission for Outlook to
reach the local test server. Verify the frame's origin and Office host.

The manifest currently requests `ReadWriteItem`. The
[Microsoft reference for MessageCompose.sendAsync](https://learn.microsoft.com/en-us/javascript/api/outlook/office.messagecompose?view=outlook-js-1.15)
lists read/write mailbox permission. Verify the actual send with the shipped
permission before release. Record any permission error separately. A successful
manifest check does not establish runtime permission.

| Case | Expected outcome |
| --- | --- |
| New message, reply, forward, internal only, external only and mixed To/Cc/Bcc | Manual Send opens Smart Alerts. Repeated Send before approval stays blocked. Each address and its classification are visible. |
| Empty subject, attachment keyword with only an inline image, then a real file | Empty subject needs a tick. The warning disappears once the real file is attached. The inline image does not require a tick. |
| Reply to a message mentioning an attachment | In conversation view, check whether HostConfig returns only the new reply. If so, an attachment mentioned only in the quote should not warn. An attachment mentioned in the reply or subject should warn. Edits to the quote still require review. |
| Language and region | Check the host language on first use, settings, Smart Alerts, review, and the countdown. Check both Chinese scripts, untranslated custom checks and fallback to English. Verify the ribbon after reloading an updated manifest. |
| Enable subject and custom checks, save, reopen the compose window | Each required tick gates Send. Editing or reordering the checks resets earlier ticks. Reset restores the defaults. |
| Two identical drafts in separate windows | Checks and timers in one draft have no effect on the other. Verify the per-item [SessionData](https://learn.microsoft.com/en-us/javascript/api/outlook/office.sessiondata) is available in both the pane and event runtime. |
| Change a recipient, attachment, subject or body during the delay | No edited message is submitted. A new review shows the updated draft. |
| Cancel, Back to draft, close and reopen before or after the deadline | Cancel clears checks. Back retains them. Only an active countdown resumes. No delivery while the pane is closed. |
| Send with zero delay and again with a short delay, using different drafts | One sent copy and one delivery per intended recipient for each draft. Confirm the subject, body and file. Verify Bcc stays hidden. |
| Outlook Send later | Outlook retains the scheduled time. The add-in never converts it to an immediate send. Cancel the test schedule after inspection. |
| Denied permission, failed save, unavailable storage or uncertain send result | No silent approval or automatic retry. Check Sent Items and the Outbox before resubmitting. |
| Add-in unavailable, offline or blocked by policy | Record Outlook's own behaviour separately. SoftBlock may permit an unchecked send. Use only isolated test recipients. |
