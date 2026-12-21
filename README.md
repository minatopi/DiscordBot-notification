# ちゃんプロ日報の案内ページ
日報は [Vercel 側](https://github.com/minatopi/DiscordBot)だけで配信します。Discordの /report、/ranking、/ai、/help は Vercel で処理します。Render のデプロイや環境変数は不要です。

案内ページを公開する場合のみ Render Static Site で Build Command は空欄、Publish Directory は public を指定してください。ローカルプレビューは node index.js で起動します。
