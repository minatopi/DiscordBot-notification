# DiscordBot-notification
Render Web Service で Node 24、Build Command は npm ci、Start Command は npm start。

Vercel と同じ DISCORD_TOKEN と DISCORD_CHANNEL_ID を設定します。Discord Developer Portal の Bot で Message Content Intent を有効化し、Bot にチャンネルの閲覧・履歴の閲覧・送信・埋め込みリンクを許可します。

Render の環境変数 ANALYZE_URL に https://本番ドメイン/api/analyze を必ず設定してください。通常投稿のレポートとAI分析はこのURLへ直接送信します。Discord の Interactions Endpoint URL はスラッシュコマンド専用で、末尾は /api/interactions です。

指定チャンネルで「レポート」とだけ投稿すると即時日報、「@Bot 質問」でAI分析です。Render は署名とメッセージIDを Vercel に送ります。AI は指定チャンネルの全参加者が利用でき、質問と直前20件までの本文が OpenAI に送信されます。回答はチャンネルに公開されるため参加者に周知してください。Render のスリープ中は通常投稿を検知できません。スラッシュコマンドと20時台の配信は Vercel 側で独立して動作します。

「レポート」単独の投稿は、Bot が読み取れるサーバー内の各チャンネルで利用できます。Render はメッセージIDと投稿先チャンネルIDを署名して /api/analyze へ送り、Vercel が公開データのみで元の投稿に返信します。履歴取得や AI 呼び出しは行いません。Render の source channel ID ログで実際の投稿先を確認できます。AI 分析は引き続き DISCORD_CHANNEL_ID のチャンネル限定です。
