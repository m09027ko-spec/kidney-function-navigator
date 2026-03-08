# 腎機能指標ナビ

患者の腎機能を複数の指標で算出し、**用途ごとに参照すべき指標を明確に表示**する臨床補助Webアプリです。

---

## 起動方法

```bash
# 依存パッケージのインストール
npm install

# 開発サーバーの起動
npm run dev
# → http://localhost:3000 でアクセス

# プロダクションビルド
npm run build
npm start

# テスト実行
npm test
```

---

## 技術構成

| 項目 | 採用技術 |
|------|---------|
| フレームワーク | Next.js 15 (App Router) |
| 言語 | TypeScript |
| スタイリング | Tailwind CSS |
| 状態管理 | React Context + useReducer |
| テスト | Jest + ts-jest |
| バックエンド | なし（フロントエンドのみ） |
| DB / 認証 | なし |

---

## 採用計算式

### 1. BSA（体表面積）— Mosteller式

```
BSA (m²) = √(身長cm × 体重kg / 3600)
```

### 2. 標準化eGFR（Crベース）— 日本人式

```
eGFR = 194 × Cr^(-1.094) × 年齢^(-0.287)
女性: × 0.739
単位: mL/min/1.73m²
```

### 3. 個別化eGFR

```
個別化eGFR = 標準化eGFR × BSA / 1.73
単位: mL/min
```

### 4. Cockcroft–Gault式 CrCl

```
CrCl = ((140 - 年齢) × 体重kg) / (72 × Scr)
女性: × 0.85
単位: mL/min
```

### 5. 標準化eGFRcys（CysCベース）— 日本人式

```
男性: (104 × CysC^(-1.019) × 0.996^年齢) - 8
女性: (104 × CysC^(-1.019) × 0.996^年齢 × 0.929) - 8
単位: mL/min/1.73m²
```

### 6. 個別化eGFRcys

```
個別化eGFRcys = 標準化eGFRcys × BSA / 1.73
単位: mL/min
```

---

## 用途別の主指標

| 用途 | 主指標 |
|------|--------|
| CKD評価 | 標準化eGFR |
| 一般薬 | 個別化eGFR |
| DOAC / 抗凝固 | **CG式CrCl（最優先）** |
| 特殊条件 | 単一の主指標なし（警告優先） |

---

## 画面構成

```
/                   ホーム画面（概要・導線）
/purpose            用途選択画面
/input              患者情報入力画面
/result             結果サマリー画面（全指標一覧）
/result/ckd         CKD評価画面
/result/general     一般薬の投与設計画面
/result/doac        DOAC/抗凝固画面（CrCl最優先）
/result/special     特殊条件画面（警告優先）
/formula            計算式・注意点画面
```

### ルートガード

`/result/*` に直接アクセスしたとき、計算結果がない場合は `/input` にリダイレクトします。

---

## ファイル構成

```
├── app/                   # Next.js App Router ページ
│   ├── layout.tsx
│   ├── page.tsx           # ホーム
│   ├── purpose/page.tsx
│   ├── input/page.tsx
│   ├── result/
│   │   ├── page.tsx       # サマリー
│   │   ├── ckd/page.tsx
│   │   ├── general/page.tsx
│   │   ├── doac/page.tsx
│   │   └── special/page.tsx
│   └── formula/page.tsx
├── components/
│   ├── ui/                # 共通UIコンポーネント
│   │   ├── MetricCard.tsx
│   │   ├── WarningBanner.tsx
│   │   ├── InterpretationBox.tsx
│   │   ├── InputNumberField.tsx
│   │   ├── CheckboxField.tsx
│   │   ├── PageTitle.tsx
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── PageLayout.tsx
│   └── purpose/           # 用途別UIコンポーネント
│       ├── PrimaryMetricPanel.tsx
│       ├── SecondaryMetricsPanel.tsx
│       ├── ClinicalSummaryPanel.tsx
│       └── SpecialFlagsPanel.tsx
├── lib/
│   ├── types.ts           # 型定義
│   ├── calculations.ts    # 計算ロジック（純粋関数）
│   ├── interpretations.ts # 警告・解釈ロジック
│   └── context.tsx        # グローバル状態管理
└── __tests__/
    └── calculations.test.ts  # 単体テスト
```

---

## 特殊条件フラグと警告

以下のフラグが設定されると、推算式の信頼性低下に関する警告が表示されます：

| フラグ | 警告レベル | 内容 |
|--------|-----------|------|
| AKI疑い | 危険 | 推算式は定常状態を前提とするため信頼性が著しく低下 |
| 透析中 | 危険 | 推算式は適用外 |
| 高度サルコペニア/フレイル | 注意 | Crベース指標が過大評価になる可能性 |
| 四肢切断 | 注意 | 体重・筋肉量が乖離する可能性 |
| 浮腫/腹水 | 注意 | CG式が過大評価になる可能性 |
| がんあり | 注意 | 栄養障害・筋肉量低下のリスク |

### 数値乖離警告

以下の場合に自動で警告を表示します：
- 個別化eGFR と CG式CrCl の差が 20% 以上
- 個別化eGFR と 個別化eGFRcys の差が 20% 以上

### DOAC閾値警告

- CrCl < 30 mL/min → 強い警告（多くのDOACが禁忌域）
- CrCl 30–50 mL/min → 閾値付近注意（減量基準に該当する可能性）

---

## 注意事項

- 本アプリは**医療専門職の臨床判断を補助**する目的で提供されています
- 計算結果は参考値であり、最終的な診断・投与量の決定は担当医・薬剤師が責任を持って行ってください
- 薬剤投与量の最終確認は各薬剤の**最新添付文書**を参照してください
- 日本人成人向け推算式を使用しており、小児・非日本人への適用には注意が必要です
- 本ツールは個々の薬剤の詳細な用量推奨を提供するものではありません
