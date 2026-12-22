# DiscordBot-notification
Render Web Service で Node 24、Build は npm ci、Start は npm start。環境変数は Vercel と同じ DISCORD_TOKEN と、ANALYZE_URL（https://discordbot-ruddy.vercel.app/api/analyze）です。DISCORD_CHANNEL_ID は不要です。

参加先が1つなら自動で対象サーバーを選択します。複数の場合はチャンネル 1578927844996816920 が属するサーバーを使います。任意で両サービスの DISCORD_GUILD_ID を同じサーバーIDに設定して固定できます。

Message Content Intent を有効化し、Bot に閲覧、履歴の閲覧、送信、埋め込みリンクを許可してください。対象サーバーで「レポート」と送ると即時日報、それ以外のテキスト投稿には「AIを起動します」と返信後、同じ場所に分析結果が届きます。AI は依頼元の直前20件までの本文と質問を OpenAI に送信します。スリープ中は通常投稿を検知できません。定時配信と

対象サーバー内で「レポート」とだけ送ると即時日報を表示します。ほかの本文がある投稿はメンション不要で「AIを起動します」と返信し、質問と同じチャンネルの直前20件までの本文をOpenAIに送ります。雑談も課金対象です。回答は投稿元で公開されます。Bot、Webhook、システム通知、本文なしの添付は対象外です。スラッシュコマンドは廃止しました。

## Scratch 通知
Render に SCRATCH_TOKEN（fre_bull 用の新しいトークン）と CRON_SECRET（外部チェック専用のランダムな秘密文字列）を設定して再デプロイします。Vercel の設定変更は不要です。

外部監視サービスで GET または POST を指定します。URL に秘密値を含めないでください。

- URL は https://discordbot-notification.onrender.com/scratch/check
- HTTP ヘッダーは Authorization: Bearer <Render の CRON_SECRET>

初回は最新40件のIDを記録するだけです。次回から未記録の通知を1つのEmbedにまとめ、対象サーバーのシステムチャンネルまたは投稿可能な公開テキストチャンネルに送ります。コメント本文は送信しません。チェック間に40件を超える新着がある場合、取得できるのは最新40件だけです。通常の / へのアクセスではチェックしません。

1インスタンスを想定し、直近400件のIDをローカルファイルに保存します。ファイルが消えると再度初回扱いになります。永続ディスクを利用する場合は SCRATCH_STATE_DIR にマウント済みのディレクトリを設定してください。外部からの定期アクセスは別途設定してください。
