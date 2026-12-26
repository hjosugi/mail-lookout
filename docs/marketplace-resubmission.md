# Microsoft Marketplace resubmission

Product ID: `9fdc0ebf-bcce-472e-972f-95e0ea8ca78b`

This file contains the text to copy into Partner Center. Updating this file does not update the
Marketplace listing by itself.

## Previous certification findings

- **1100.1.5 First Run Experience:** version 1.1.13 shows a one-time, localized welcome screen
  before either Outlook task pane is used. It explains the value of the add-in, the review flow,
  the data it reads, the scheduled-send limitation, and links to the privacy policy and terms.
- **1120.4.20 EventBasedLaunch - Disclaimer:** add the disclosure below to every Marketplace
  listing language. It states which event launches the add-in and what the handler does.

## English long description

Copy the complete text below into the English **Description** field.

```text
Mail Lookout helps prevent common email mistakes before a message leaves your Outlook draft. It highlights external recipients and gives you a checklist for recipients, attachments, subject, and body. After the checklist is complete, a cancellable countdown gives you one more chance to stop the send.

In Settings, you can require a subject check for every message and add up to 20 reminders for internal and external mail. For example, check the delivery date, quantity, unit price and order reference. You verify these details yourself. Mail Lookout does not check figures automatically or read the contents of attached files.

Mail Lookout is free and requires no separate account. The add-in follows your Outlook display language and supports English, Japanese, Simplified Chinese, Traditional Chinese, Korean, German, French, Spanish and Brazilian Portuguese.

How it works

1. Compose a message in Outlook.
2. Select Send.
3. Mail Lookout opens Outlook's Smart Alerts prompt when the message needs review.
4. Open the review, check each required item, and select Send.
5. Keep the review pane open until the countdown completes, or cancel to return to the checklist.

EventBasedLaunch Disclaimer

This offer enables Outlook LaunchEvents functionality. Mail Lookout uses the OnMessageSend event and starts automatically when the user selects Send. It reads the recipients, attachment metadata, subject, and body of the current draft to build the review. When review is required, it stops the first send attempt and asks the user to open the review pane. It does not run this review for Scheduled Send / Send later messages.

Smart Alerts Disclaimer

This offer enables Outlook Smart Alerts functionality in SoftBlock mode. Smart Alerts displays an Outlook-provided prompt when a message needs review. The user can return to the draft or open Mail Lookout's review pane. Outlook may allow sending without review if the add-in is unavailable or if the user has enabled the option to send anyway.

Privacy

The review runs inside the Outlook add-in. Mail Lookout does not send draft content, recipients, attachment metadata, or review results to a separate Mail Lookout server. See the linked privacy policy for details.

Requirements

- New Outlook on Windows or Outlook on the web
- Mailbox requirement set 1.15 or later
- An internet connection when the event handler starts

Scheduled Send / Send later and Outlook mobile are not supported.
```

## Japanese long description

Copy the complete text below into the Japanese **説明** field if a Japanese listing is present.

```text
Mail Lookoutは、Outlookのメールを送信する前に、よくあるミスを防ぐためのアドインです。社外の宛先を強調し、宛先・添付ファイル・件名・本文をチェックリストで確認できます。すべて確認したあとも、キャンセル可能なカウントダウン中に送信を止められます。

設定で毎回の件名確認を必須にしたり、社内・社外のどちらのメールにも適用する確認項目を最大20件追加したりできます。納期、数量、単価、注文番号などを自分で確認するための機能です。数値の正誤判定や添付ファイルの内容の読み取りは行いません。

Mail Lookoutは無料で、専用アカウントの登録は不要です。Outlookの表示言語に合わせて、日本語、英語、中国語（簡体字・繁体字）、韓国語、ドイツ語、フランス語、スペイン語、ポルトガル語（ブラジル）で利用できます。

使い方

1. Outlookでメールを作成します。
2. 送信ボタンを押します。
3. 確認が必要な場合、Mail LookoutがOutlook標準のSmart Alertsを表示します。
4. 確認画面を開き、必要な項目をチェックして「送信する」を押します。
5. カウントダウンが終わるまで確認ペインを開いたままにするか、キャンセルして確認に戻ります。

EventBasedLaunchに関する説明

このアドインはOutlookのLaunchEvents機能を使用します。Mail LookoutはOnMessageSendイベントを使用し、ユーザーが送信ボタンを押したときに自動起動します。確認画面を作成するため、編集中の下書きの宛先、添付情報、件名、本文を読み取ります。確認が必要な場合は最初の送信を止め、確認ペインを開くよう求めます。予約送信／後で送信するメールには、この確認処理を行いません。

Smart Alertsに関する説明

このアドインはOutlookのSmart Alerts機能をSoftBlockモードで使用します。確認が必要な場合、Smart AlertsがOutlook標準のメッセージを表示します。ユーザーは下書きへ戻るか、Mail Lookoutの確認ペインを開けます。アドインが利用できない場合や、確認を省略できる設定をユーザーが有効にした場合は、Outlookで確認せずに送信できることがあります。

プライバシー

確認処理はOutlookアドイン内で行われます。下書き内容、宛先、添付情報、確認結果をMail Lookout専用サーバーへ送信しません。詳しくはリンク先のプライバシーポリシーをご覧ください。

動作要件

- 新しいOutlook（Windows）またはOutlook on the web
- Mailbox requirement set 1.15以降
- イベントハンドラ起動時のインターネット接続

予約送信／後で送信、およびOutlookモバイルには対応していません。
```

## Notes for certification

Copy this into **Notes for certification**.

```text
Version 1.2.0.0 adds optional subject confirmation, custom checklist items and seven more display languages. The add-in ID, permissions, OnMessageSend event and SoftBlock mode are unchanged.

First-run experience:
- Open either Mail Lookout ribbon command (Open review or Settings).
- On a clean installation, a localized Welcome to Mail Lookout screen appears before the task pane.
- The screen explains the value proposition, automatic OnMessageSend LaunchEvent, Smart Alerts behavior, data used, Scheduled Send limitation, privacy behavior, and links to the Privacy Policy and Terms of Use.
- Select Get started to continue. Completion is saved in Outlook roaming settings with browser storage as a fallback.

Send-flow validation:
1. Use new Outlook on Windows or Outlook on the web and create a standard new message.
2. In Mail Lookout Settings, enable Always confirm the subject. Under Custom checks, enter "Check delivery date" and "Check unit price" on separate lines. Save and close the pane.
3. Add a test recipient, a nonempty subject and a message body. Select Send, then Open review in the Smart Alerts prompt.
4. Verify that the subject and both custom reminders must be checked along with all other required items before Send is available. These are manual checks.
5. Select Send and cancel during the countdown to return to the review. To finish sending to a test mailbox, select Send again and keep the pane open until the countdown finishes.
6. Repeat with an internal or external test recipient. The same reminders apply to both. Restore the original settings when finished.

No external account or sign-in is required. Scheduled Send / Send later is intentionally passed through without Mail Lookout review.
```

## What is automated, and what is not

The Partner Center submission itself is manual. Microsoft's Product Ingestion API covers SaaS,
Azure, container, and Dynamics offer types, not Office add-in offers, so uploading the package
and pressing Submit is a human step — and certification review is a Microsoft-side process with
no API to wait on either.

Everything up to that point is gated in CI:

| Gate | Where | Fails the build when |
| --- | --- | --- |
| Offline manifest lint | `test/manifest.test.ts`, every push and PR | Activation rules, requirement sets, resids, URLs, referenced assets, or the version drift out of agreement |
| Microsoft's validator | `scripts/validate-manifest.js`, on release | The manifest is invalid. A validator outage is reported and skipped, not treated as a failure |
| Deployed host serves this version | `scripts/heartbeat.js`, on release | The host is down, missing a page or icon, or still serving an older `<Version>` than the one being released |
| Deployed host stays up | `.github/workflows/heartbeat.yml`, every 6 hours | Any required URL stops responding |

That last one is not only about listing quality: Outlook fetches `commands.html` from the host on
every send, so an outage breaks the review for existing users, not just new installs.

## Resubmission checklist

1. Run `bun run check:publish`, then verify the production deployment at `https://avishaikofun.com`.
2. Run `bun scripts/heartbeat.js --expect-version=1.2.0.0` and compare the public manifest with the GitHub release asset.
3. Upload `mail-lookout-manifest.xml` from the verified `v1.2.0` release to the existing Mail Lookout offer.
4. Replace the English description with the full English text above.
5. Replace the Japanese description too, if that listing exists.
6. Paste the certification notes above.
7. Confirm the privacy, terms, and support URLs are still public, then resubmit.

References:

- [Microsoft Marketplace certification policies](https://learn.microsoft.com/legal/marketplace/certification-policies)
- [First-run experience tutorial](https://learn.microsoft.com/office/dev/add-ins/tutorials/first-run-experience-tutorial)
- [Activate add-ins with events](https://learn.microsoft.com/office/dev/add-ins/develop/event-based-activation)
- [Marketplace listing options for event-based add-ins](https://learn.microsoft.com/office/dev/add-ins/publish/autolaunch-store-options)
