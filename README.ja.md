<!-- i18n: language-switcher -->
[English](README.md) | [日本語](README.ja.md)

# Mail Lookout

新しいOutlookとOutlook on the web向けの送信確認アドインです。

送信ボタンを押したときに動きます。Outlook標準のSmart Alertsダイアログから、宛先・添付ファイル・件名・本文をチェックできる確認ペインを開きます。必要な項目をチェックしたあと、確認ペインが送信します。
目的は小さなミスを防ぐことです。宛先の間違い、添付の付け忘れ、件名の
空欄、といったものです。

**スケジュール送信/Send laterは対象外です。** Outlookの下書きに
未来の配信時刻が設定されている場合、Mail Lookoutは確認フローを
スキップし、Outlookにそのまま予定送信させます。そのため、
スケジュール送信メールはこのアドインでは確認されません。

名前はそのままの意味で、送信メールの見張り役です。メッセージが
出ていく前に問題を知らせます。

> 英語版: [README.md](./README.md)

## インストール

Mail LookoutはMicrosoft Marketplaceで一般公開されています。
[Mail LookoutをOutlookに追加](https://marketplace.microsoft.com/ja-jp/product/WA200011471?tab=Overview)
し、**今すぐ入手**からMicrosoft 365の案内に沿ってインストールしてください。
通常のインストールでは、マニフェストのダウンロードやサイドロードは
不要です。

## 機能

このアドインは送信時に4つのことを行います。

1. **宛先確認。** すべての宛先をフィールド別（To/Cc/Bcc）に
   一覧表示し、社外の宛先には印を付けます。
2. **添付ファイル確認。** 実体のある添付をすべて一覧表示し、ファイル
   を確認できるようにします。
3. **本文確認。** 本文のプレビューを表示します。
4. **確認ペインで確認完了。** 1回目の送信を止め、task paneで必要な
   項目をチェックさせます。

加えて2つの警告を出します。

- **件名が空。** 件名が空のとき、明示的なチェックを求めます。
- **添付の付け忘れ。** 本文が添付に言及している（「添付」「see
  attached」など）のにファイルが添付されていないとき警告します。

### 送信前のチェック項目を設定する

メールの作成中に **Mail Lookout → Settings（設定）** を開きます。
**件名を毎回確認する** をオンにすると、入力済みの件名も確認が必須になります。
オフのときも、件名が空欄なら確認が必要です。

**独自のチェック項目** に、確認したい内容を1行に1項目ずつ入力します。
たとえば、発注メールには次のような項目を使えます。

```text
納品日を確認した
数量を確認した
単価を確認した
注文番号を照合した
```

**保存** を押します。変更や削除は該当する行を編集して保存します。
最大20行、1項目120文字までです。空行は無視し、同じ文言は1つにまとめます。

標準の確認項目をすべてオフにしても、社内・社外どちらの宛先でも、
独自の項目をすべてチェックするまで確認ペインの送信ボタンは有効になりません。
日付や金額の正誤、添付文書の内容は利用者自身が確認します。

これらの設定は、社内ドメインや送信待ち時間とともに Outlook のメールボックスに
保存されます。設定を変更したら確認ペインを開き直してください。
必須の項目が変わると、同じ下書きでもチェックをやり直します。

## 動作要件

- 新しいOutlook（Windows）またはOutlook on the web。
- Mailbox requirement set 1.15以降。
- 開発には [`.bun-version`](./.bun-version) に指定された Bun を使用。

このアドインはOutlookモバイルでは動きません。クラシックOutlookについては「制限事項」を参照してください。

## アーキテクチャ

ロジックがOfficeに依存しないようにコードを分けています。

```
src/
  domain/    純粋なロジック。OfficeもDOMも時刻も使わない。全テスト済み。
  config/    設定の型とデフォルト値。
  i18n/      型安全なメッセージ。1言語につき1ファイル。
  shared/    ブラウザだけのpreviewで使う共有メッセージ型。
  office/    Officeアダプタ。下書きを読み、Smart Alertsハンドラを動かす。
  commands/  送信ハンドラをOfficeに登録する。
  dialog/    ブラウザだけの確認previewを描画する。
```

`domain`層が中核です。メッセージのプレーンなスナップショットと
設定を受け取り、フラットでJSON化できるモデルを返します。何を表示し
何を必須にするかをここで決めます。ホストのAPIに一切触れないため、
すべてのルールをプレーンなデータでテストできます。価値はテストに
あります。

`office`層は薄いアダプタです。Office APIで下書きを読み、プレーンな
スナップショットを`domain`に渡し、Outlook標準のSmart Alertsダイアログで送信を中止または許可します。中核層はOfficeを一切importしないので、この分離は構造として保たれます。新しいホスト呼び出しは
`office`層に置いてください。

## 開発環境のセットアップ

```sh
# 1. 依存関係をインストールする。
bun install

# 2. ローカルのHTTPS証明書を信頼する。OutlookはHTTPSを要求する。
bun run dev-certs

# 3. https://localhost:3000で開発サーバーを起動する。
bun run dev:outlook
```

そのあと、ローカル開発用としてOutlookに`manifest.xml`を
サイドロードします。手順はホストによって異なります。

- **Outlook on the web:** 設定を開き、アドインのページで「カスタム
  アドインを追加」→「ファイルから追加」を選び、`manifest.xml`を
  指定します。
- **新しいOutlook（Windows）:** 同じアカウントのOutlook on the webから、同じアドイン管理ページを使います。

サイドロード後、新規メールを開き、宛先を入れて送信を押します。
Outlook標準のSmart Alertsダイアログが表示されます。「確認画面を開く」を
押してtask paneを開き、必要な項目を確認してから
確認ペインで「送信する」を押します。カウントダウンが終わるまでペインを開いたままにします。

### Outlookなしのローカルemulator

Outlookを使わず、ブラウザだけで確認フローを試せます。

```sh
bun install
bun run dev:emulator
```

または通常の開発サーバーを起動して
Viteが表示するURLの`/emulator.html`を開きます。3000番ポートが使われている場合、
`https://localhost:3001/emulator.html` のように次の空きポートを使います。
このemulatorはOutlookのAPIや Office.jsを使わず、実際のドメインロジックとダイアログrendererを
そのまま使います。「件名を毎回確認する」と「独自のチェック項目」を設定し、
「送信前の確認」を押すと、確認画面が開きます。エミュレーターでは見本の
`example.com` も社内ドメインとして扱います。実際にメールは送信されません。

Outlookにサイドロードして試す場合は`bun run dev:outlook`を使います。
`manifest.xml`は`https://localhost:3000`固定なので、このscriptは
3000番ポートが使われていると意図的に失敗します。

## コードを検証する

```sh
bun run check
```

lint、書式、両 tsconfig の型チェック、カバレッジ付きテスト、本番ビルドを実行します。
カバレッジの対象は送信判定、設定、翻訳と Office 連携部分です。

ビルド後に Node.js と Chrome、Chromium、Brave のいずれかを用意して、
`bun run test:browser` を実行します。ブラウザーが PATH にない場合は
`MAIL_LOOKOUT_BROWSER` に実行ファイルのパスを指定します。
ビルド済みの画面を使い、外部通信を遮断して Office.js の応答を模擬します。
実際のメールは送信しません。CI とリリース時にもビルド後に実行します。

`bun run check:publish` は上記に加えて開発用マニフェストと公開中の配信先も確認します。
実際のメールボックスで確認する手順は [Outlook 検証表](docs/outlook-verification.md) にまとめています。

```sh
bun run typecheck      # srcとbuild設定へのtsc
bun run lint           # oxlint
bun run format         # oxfmt --write
bun run test           # vitestを1回実行
bun run test:coverage  # Office 連携部分を含むカバレッジ付き vitest
bun run build          # tsc --noEmitのあとvite build
bun run validate       # office-addin-manifest validate
```

## 本番デプロイ

Marketplace公開版はCloudflare Pagesでホストしたアドインを読み込みます。
このリポジトリには`wrangler.toml`が含まれているため、Pages側では
`bun run build`でビルドし、`dist/`を公開できます。そのビルド中に
`scripts/generate-manifest.js`が`https://avishaikofun.com`を
埋め込んだ`dist/manifest.xml`を生成します。

アドインの実行環境は apex の
[`avishaikofun.com`](https://avishaikofun.com/)
で、このホストはこのリポジトリのものです。コーポレートサイトはここには
ありません。
[hjosugi/avishaikofun-site](https://github.com/hjosugi/avishaikofun-site)
に分離し、`www`から配信しています。マーケティングページの文言修正が、
このプロジェクトのビルド・テスト・リリースゲートを通らなくなりました。
apexの`/`はそちらへリダイレクトし（`public/_redirects`）、それ以外の
パスはすべてアドインです。

Mail Lookoutの製品ページ — `support.html` / `privacy.html` /
`terms.html` — は意図的に残しています。マニフェストが`SupportUrl`を
埋め込み、Marketplace掲載もこれらのURLを指しているため、移すと再認証が
必要になるからです。

一般利用者は
[Microsoft Marketplace](https://marketplace.microsoft.com/ja-jp/product/WA200011471?tab=Overview)
からインストールしてください。公開サイトの`/manifest.xml`は、開発・
テスト用途で引き続き利用できます。

タグ付きリリースでは、GitHub Releasesに
`mail-lookout-manifest.xml`も添付します。常に最新ではなく固定版を
使いたい場合は、そのファイルを使います。

patch versionを上げて、commit、branch push、GitHub Releases用の
tag pushまで行うには:

```sh
bun run version:patch
```

このscriptは`package.json`と`manifest.xml`の
versionをまとめて更新し、version commitを作り、現在のbranchを
pushしてから`v*` release tagを作成・pushします。そのtagを契機に
GitHub ActionsがRelease assetを作ります。minor/majorは
`bun run version:minor`、`bun run version:major`、明示指定は
`bun run version:set 1.2.3`を使います。scriptは次のversionを表示して
`y/N`確認してからファイル変更に進みます。push/tagなしでローカルの
version commitだけ作りたい場合は`bun run version:bump patch`を使います。

手順は[CLOUDFLARE.md](./CLOUDFLARE.md)を参照してください。

元のマニフェストはプレースホルダ値で出荷されます。本番運用や
Marketplace公開の前には置き換えてください。

1. **GUID。** `manifest.xml`の`<Id>`を自分のGUIDに置き換える。
2. **URL。** Cloudflare Pagesでは`https://avishaikofun.com`を
   使う。ほかのホストでは、`manifest.xml`内のすべての
   `https://localhost:3000`を自分のホストに置き換えるか、
   `ADDIN_HOST_URL=https://your-domain.example bun run build`を
   実行する。`dist/`フォルダをそのホストのHTTPSで配信する。
   エントリJSは安定した名前（`/assets/commands.js`）を保つため、
   ビルドごとにマニフェストのURLは変わらない。
3. **社内ドメイン。** `src/config/defaults.ts`の`internalDomains`
   を編集する。出荷時の既定値は`avishaikofun.com`。このリストが
   間違っていると、すべての宛先が社外に見える。
4. **メタデータ。** `manifest.xml`の`ProviderName`・`SupportUrl`・
   `AppDomains`を置き換える。

そのうえで、組織向けにMicrosoft 365管理センターから公開するか、
個人向けにサイドロードします。

Mail Lookoutは
[Microsoft Marketplace](https://marketplace.microsoft.com/ja-jp/product/WA200011471?tab=Overview)
で一般公開されています。今後Marketplace版を更新するときは、ホストした
ビルドをデプロイ・検証し、マニフェストのバージョンを上げてから、
Partner Centerで更新パッケージを提出します。

Marketplaceの説明文と認証担当者向けメモは
[`docs/marketplace-resubmission.md`](./docs/marketplace-resubmission.md)にまとめています。

## 設定

出荷時の既定値は[`src/config/defaults.ts`](./src/config/defaults.ts)
にあります。変更するにはこのファイルをフォークしてください。実行時は
設定タスクペインが、以下のうち「設定ペインでも変更可」と書いたものを
ユーザーごとに上書きします。主なオプション:

### デフォルト送信待機時間の設定方法

OutlookのリボンでMail Lookoutの**Settings**を開き、
**デフォルトの待ち時間（分）**に値を入力して保存します。`0`は即時送信、
`0.1`は6秒、`1.5`は90秒です。設定はOutlookのローミング設定に
保存され、同じユーザーの次回以降の確認ペインで使われます。

- `internalDomains`: 社内として扱うドメイン（設定ペインでも変更可）。
- `sendDelaySeconds`: 確認後に送信するまでのカウントダウンの既定値
  （設定ペインでも変更可）。
- `requireRecipientConfirmation`: 送信時の確認に宛先を含める
  （設定ペインでも変更可）。
- `requireAttachmentConfirmation`: 送信時の確認に添付ファイルを含める
  （設定ペインでも変更可）。
- `requireSubjectConfirmation`: 入力済みの件名も確認を必須にする
  （既定はオフ、設定ペインで変更可）。
- `customChecks`: 追加で確認する項目を表示順に指定する
  （既定は空、設定ペインで変更可）。
- `requireBodyConfirmation`: 送信時の確認に本文プレビューを含める
  （設定ペインでも変更可）。
- `allowSendAnyway`: 中止された送信にOutlookの**とにかく送信**を出す
  （設定ペインでも変更可）。既定はオフ。何に届いて何に届かないかは
  [SendMode](#sendmode)を参照。
- `attachmentKeywords`: 本文が添付に言及しているか判定する語。
  添付付け忘れ警告で使う。
- `warnOnEmptySubject`: 件名が空のとき警告する。
- `fallbackLocale`: ホストの言語が不明なときに使う言語。
- `dialog`: ダイアログの幅と高さ（画面に対する割合）。

## 表示言語

確認画面、Smart Alerts、設定、初回案内は Outlook の表示言語に合わせて切り替わります。
エミュレーターではブラウザーの言語が初期値です。入力内容を維持したまま言語を変更できます。

日本語、英語、中国語（簡体字・繁体字）、韓国語、ドイツ語、フランス語、
スペイン語、ポルトガル語（ブラジル）に対応しています。中国語は文字体系の指定を優先し、
指定がなければ台湾・香港・マカオで繁体字、それ以外で簡体字を使用します。
ポルトガル語はブラジル向けの訳を使用します。未対応の言語では
`fallbackLocale`（既定は英語）を使います。ユーザーが入力した独自の確認項目は翻訳しません。

添付忘れの判定では、表示言語に関係なく各言語の添付を示す語句を調べます。
返信時は Outlook の [`BodyMode.HostConfig`](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook/insert-data-in-the-body)
で今回の返信部分を切り出せる場合に限り、引用元だけにある語句を除外します。
切り出せない場合は全文で判定します。送信直前の変更確認には常に引用元を含む全文を使います。

### 言語を追加する

1. `src/i18n/locales/en.ts` を複製して翻訳し、`src/i18n/catalog.ts` に登録します。
   必要に応じて地域ごとの選択条件も追加します。
2. `src/emulator/messages.ts` にエミュレーターの文言を追加し、
   `manifest.xml` にリボンのラベル、ツールヒント、説明の訳を追加します。
3. `src/config/defaults.ts` の添付関連語句を確認し、
   `test/i18n.test.ts` と `test/browser/locales.test.mjs` にテストを追加して
   `bun run check:publish` を実行します。

## SendMode

マニフェストは`SendMode="SoftBlock"`を使います。SoftBlockでは、
アドインが送信を中止したとき、ユーザーは下書きに戻って編集する必要
があります。既定ではワンクリックの「とにかく送信」はありません。これ
は意図的です。すべての中止がワンクリックで回避できる確認ツールは、
ほとんど確認になりません。

1回目の送信ではSmart Alertsダイアログを表示し、送信を中止します。
ダイアログのアクションボタンから、チェックボックス付きの確認ペインを
開きます。確認ペインで下書きを確認済みにしたあと、Outlookのcompose
API経由で送信します。予期しないエラーが起きた場合も、ハンドラは送信を
中止します。確認なしに実メールを送ることはありません。

### SoftBlockでカバーされないこと

SendModeは、アドイン自身では判断できない場合 — ホストに到達できない、
ブラウザ拡張がフレームを止めている等でランタイムが読み込まれなかった
場合 — の挙動も決めます。`SoftBlock`では**Outlookはそのメールを送信
します**。ダイアログも警告もログも残りません。アドインは「壊れている」
のではなく「静かに不在」になります。

ここで送信を拒否できる唯一のモードは`Block`ですが、**使えません**。
AppSourceがマニフェストを拒否します。

```
Error #1: Block SendMode is not allowed
```

`PromptUser`も解決になりません。アドインが利用不可のときはやはり送信
してしまう上、すべての中止に恒久的な回避ボタンが付くだけです。したが
ってMarketplace配布のアドインでは**この穴は塞げず、監視するしかありま
せん**。`scripts/heartbeat.js`が6時間ごとにホストを確認しています。
塞ぐにはサイドロードまたは管理者展開で自分でマニフェストを配布し、
`SendMode="Block"`にする必要があります。

### ユーザーごとに緩める

**設定 → 送信が中止されたとき → 「とにかく送信」を出す** をオンにすると、
中止された送信にOutlookが **とにかく送信** ボタンを出すようになります。
既定はオフです。

この方向はAPIによって強制されたもので、設計上の好みではありません。
`sendModeOverride`が受け付ける値は`promptUser`ただ1つなので、実行中の
ハンドラはマニフェストが宣言したモードを**緩めることはできても、厳しく
することはできません**。したがって厳しい側をマニフェストに置き、これを
opt-outとするしかありません。逆（`PromptUser`を出荷して設定で厳しく
する）は表現できません。

同じ非対称性が限界も決めます。設定ペインでもチェックボックスの横に
明記しています。**この設定は、アドインが実際に走ったときにしか適用され
ません。**上に書いた「読み込み失敗」のケースは、どちらの方向にも変え
られません。

## 制限事項

これが何で、何でないかを正直に書きます。

- **送信イベントから独自のOfficeダイアログは開けない。**
  `OnMessageSend`はevent-based activationで実行されるため、
  `Office.context.ui.displayDialogAsync`などのOffice UI APIは
  ブロックされます。本番の送信フローは、ブラウザpreviewの
  ダイアログではなくOutlook標準のSmart Alertsダイアログを
  使います。
- **送信ディレイは確認ペイン内で動く。** OutlookのSmart Alerts送信ハンドラは短時間で終わる必要があるため、確認ペインが
  カウントダウンを持ち、その後Outlookのcompose送信APIを呼びます。
  閉じると送信を中断します。同じ下書きを待機時間内に開き直すと再開し、
  期限後はもう一度「送信する」を押す必要があります。「キャンセル」で
  チェックを消去し、「編集に戻る」では保持します。
- **確認中の変更。** 送信直前に下書きと予約時刻を再取得します。
  内容が変わっていれば再確認を求め、読み取れない項目があれば送信を止めます。
  送信結果が不明な場合は、再送前に送信済みアイテムと送信トレイを確認してください。
- **スケジュール送信/Send laterは意図的に対象外。** Mail Lookoutは
  送信時に`delayDeliveryTime`を確認します。未来の配信時刻が設定されて
  いる場合、アドインはすぐにイベントを許可し、確認ペインを開きません。
  スケジュール送信が即時の`sendAsync`送信に変わることを避けるためです。
  その代わり、スケジュール送信メールはMail Lookoutでは保護されません。
- **クラシックOutlook（Windows）は対象外。** そのホストは送信
  ハンドラにJavaScript専用ランタイムを使います。本プロジェクトは
  HTMLページ経由で読み込むESモジュールをビルドします。これは
  新しいOutlookとOutlook on the webが使うブラウザランタイム
  向けです。マニフェストはスキーマ上の理由でJS専用オーバーライドを
  宣言しますが、クラシック経路はサポートもテストもしていません。
- **Outlookモバイルは非対応。** 送信時のSmart Alertsはそこでは
  動きません。
- **アドインが読み込めないと、メールは未確認のまま送信される。**
  Outlookは送信のたびにホストから`commands.html`を読み込みます。これ
  に失敗すると — ホスト障害、拡張機能によるフレームのブロック —
  `SoftBlock`はダイアログも警告も無しに送信を通します。我々のコードが
  1行も走らないため、どの設定でも変えられません。ここで拒否できるのは
  `SendMode="Block"`だけですが、AppSourceはMarketplace向けアドインに
  Blockを許可していません。これがこのアドインの実質的な弱点で、
  `scripts/heartbeat.js`が6時間ごとにホストを監視して発生頻度を
  抑えています。[SendMode](#sendmode)を参照。

## 免責

本アドインは自己責任で使用してください。本ソフトウェアの使用、使用不能、
導入、または改変に関連して生じたいかなる損害、損失、誤送信、業務中断、
その他の責任についても、作者およびコントリビューターは責任を負いません。
本番環境で使用する前に、設定と挙動を十分に確認してください。

### OutlookOkanとの関係

[OutlookOkan](https://github.com/t-miyake/OutlookOkan)はOutlook向けの
既存の送信確認ツールです。Mail Lookoutはそのツールの目的に敬意を持っています。

Mail Lookoutは独立したプロジェクトです。OutlookOkanおよびその作者と
提携、関係、承認、後援を受けているものではありません。

## 統合マニフェストへの移行

本プロジェクトはアドイン専用マニフェスト（`manifest.xml`）で出荷
します。これは現在、Outlook on the webと新しいOutlookで十分に
サポートされています。Microsoft 365の統合マニフェストはより新しい
形式で、Microsoftが進んでいる方向です。必要なら、
`office-addin-manifest`ツールでXMLマニフェストを統合形式に変換
できます。本プロジェクトのランタイムコードは変わりません。変わるのは
マニフェストだけです。

## ライセンス

[MIT](./LICENSE)
