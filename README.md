# デプロイガイド (Deployment Guide) - 海斗ダウンローダー

このアプリケーションを **Render** / **Vercel** / **Google Apps Script (GAS)** にデプロイする手順です。

---

## 1. Render にデプロイする (Render Web Service)

Node.js フルスタックサーバーとして常時起動・運用できます。

1. [Render Dashboard](https://dashboard.render.com) にログインします。
2. **New +** ボタンを押して **Web Service** を選択します。
3. GitHub リポジトリ `kaitodownloader` を選択して連携します。
4. 設定を以下のように指定します：
   - **Name**: `kaitodownloader`
   - **Environment**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm run start`
   - **Instance Type**: Free
5. **Create Web Service** をクリックすると、自動ビルドが実行され数分でURLが発行されます。

---

## 2. Vercel にデプロイする (Vercel Serverless)

フロントエンドの静的配信と `/api/` Serverless Function が自動構成されます。

1. [Vercel Dashboard](https://vercel.com/dashboard) にログインします。
2. **Add New...** -> **Project** を選択します。
3. GitHub リポジトリ `kaitodownloader` をインポートします。
4. **Framework Preset**: `Vite` が自動選択されます。
5. **Deploy** をクリックします。
   - リポジトリ内の `vercel.json` および `api/index.ts` により、サーバーレス環境で即座に公開されます。

---

## 3. Google Apps Script (GAS) にデプロイする

完全無料で自分専用のダウンロードWebアプリを構築・運用できます。

### 【手順1】GASプロジェクトを作成
1. [Google Apps Script](https://script.google.com/) にアクセスし、**「新しいプロジェクト」**を作成します。
2. プロジェクト名を「`海斗ダウンローダー`」等に設定します。

### 【手順2】コードを貼り付ける
1. アプリ画面上の **「GASコード」** タブを開きます。
2. **`Code.gs`** のコードをコピーし、GASのエディタ (`Code.gs`) に貼り付けます。
3. エディタ左側の「ファイルを追加 (`+`)」から **「HTML」** を選択し、ファイル名を **`Index`** に指定します。
4. アプリ画面上の **`Index.html`** コードをコピーし、GASの `Index.html` に貼り付けます。

### 【手順3】Webアプリとしてデプロイ
1. 右上の **「デプロイ」** -> **「新しいデプロイ」** をクリックします。
2. 歯車アイコンから **「ウェブアプリ」** を選択します。
   - **説明**: `海斗ダウンローダー v1`
   - **次のユーザーとして実行**: `自分`
   - **アクセスできるユーザー**: `全員`
3. **「デプロイ」** をクリックし、アクセス権限を承認します。
4. 発行された **「ウェブアプリのURL」** (例: `https://script.google.com/macros/s/.../exec`) を取得します。
