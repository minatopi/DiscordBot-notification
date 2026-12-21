# DiscordBot-notification
Render Web Service で Node 24、Build は npm ci、Start は npm start。常時接続にはスリープしないプランを使う。

Discord Developer Portal の Bot で Message Content Intent を有効化。Bot にチャンネルの閲覧、履歴の閲覧、送信、埋め込みリンクを許可する。

Vercel と同じ DISCORD_TOKEN、DISCORD_CHANNEL_ID、BOT_SECRET を設定し、ANALYZE_URL に https://自分のドメイン/api/analyze を指定する。

指定チャンネルで「@Bot 閲覧数の伸びを分析して」のように直接メンションする。直前20件の本文もOpenAIに渡るため、参加者に周知した専用チャンネルを使う。
