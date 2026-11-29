# App Store 提交元数据（Home Evidence · v0.6）

Bundle ID：`com.homeevidence.app`（如已被占用，改成你自己的，同时改 `capacitor.config.ts` 与 Xcode）
版本：1.0.0（build 1）　平台：iOS / iPadOS（Mac：Apple Silicon 上「Designed for iPad」直接可装）

---

## 1. App Store 信息（英文主语言）

| 字段 | 内容 | 字符数 |
|---|---|---|
| Name | Home Evidence: Rental Proof | 26/30 |
| Subtitle | Rental photo & document proof | 29/30 |
| Primary category | Business |
| Secondary category | Utilities |
| Age rating | 4+ |
| Price | Free（含 App 内购买） |

**Promotional text（170 字符内）**

> Turn a move-in walkthrough into a defensible evidence package: original photos, meter readings, appliance inventory and signed contracts — exported as one ZIP you can AirDrop to a tenant, an insurer or a lawyer.

**Description**

```
Rental proof, not rental panic.

Home Evidence turns the walkthrough you already do into an evidence package you can actually hand over. Photograph each room once at move-in, once at move-out, and keep the originals, the meter readings, the appliance inventory and the signed contracts in one private, on-device record.

BUILT FOR SMALL LANDLORDS
• 12 core move-in scenes (31 with a full single-family exterior set)
• Room-by-room 2D layout so you can see what is still missing
• Move-in vs move-out pairs, side by side, with condition notes
• Deduction worksheet with a response letter and a deadline you can see
• Appliance and furniture inventory with brand, model, serial, owner and warranty
• Electric, water and gas readings with photos, plus the bills that prove the charge
• Contract vault: lease, purchase, closing, deed, HOA — versioned, never overwritten

ONE PACKAGE, REAL FILES
Export a ZIP that contains the original files, the PDF drafts, the editable letter and a JSON manifest. Share it through the iOS share sheet to Mail, Messages, AirDrop, Files, iCloud Drive or another app. The recipient gets originals, not screenshots.

PRIVATE BY DESIGN
No account. No upload. No tracking. Photos and documents stay in the app's protected storage on your iPhone or iPad and travel only when you share them. Deleting the app deletes the data — the app says so plainly instead of promising a cloud it does not have.

WHAT IT DOES NOT DO
Home Evidence is not a law firm, a process server or a forensic examiner. It does not decide whether a deduction is legal or fair, and a file hash proves integrity — not the time, place or author of a photo. Every draft is a starting point you must check.

FREE FOR ONE PROPERTY
Every capture scene, the inventory, the meters, the contract vault and the ZIP export are free for one property. A Portfolio in-app purchase unlocks unlimited properties, the cross-property dashboard and portfolio-wide archives.

Terms and privacy are inside the app and at the links below.
```

**Keywords（100 字符内，逗号分隔，不重复 App 名）**

```
rental,landlord,deposit,move-in,walkthrough,inspection,tenant,lease,inventory,property,evidence,receipt
```

**Support URL**：`https://<your-domain>/support`（可用一个 Notion/Feishu 页面代替，但必须是公开可访问）
**Marketing URL**：可选
**Privacy Policy URL**：`https://<your-domain>/privacy`（本包内 `privacy-policy.html` 可直接托管）

---

## 2. 中文（简体）本地化

| 字段 | 内容 |
|---|---|
| 名称 | Home Evidence：租房证据 |
| 副标题 | 入住退租照片与文件取证 |
| 关键词 | 租房,房东,押金,入住,退租,验房,租客,合同,清单,物业,证据,收据 |
| 宣传文本 | 把一次验房变成一份能交给租客、保险和律师的完整证据包：原始照片、水电读数、家电清单和签署合同，打包成一个 ZIP。 |

---

## 3. App 内购买项目（必须在提交审核前创建并「准备提交」）

| Product ID | 类型 | 价格 | 显示名 | 审核截图 |
|---|---|---|---|---|
| `com.homeevidence.portfolio.monthly` | 自动续期订阅（1 个月） | $4.99 | Portfolio Monthly | 付费墙截图 |
| `com.homeevidence.portfolio.annual` | 自动续期订阅（1 年） | $39.99 | Portfolio Annual | 付费墙截图 |
| `com.homeevidence.portfolio.lifetime` | 非消耗型 | $99.99 | Portfolio Lifetime | 付费墙截图 |

订阅组：`Portfolio`，组内排序 Monthly → Annual（Annual 设为默认展示）。
每个订阅都需要：显示名、描述、审核备注、至少一张 640×920 以上的截图。
年订阅可加「7 天免费试用」介绍优惠（Introductory Offer），需单独配置。

---

## 4. App 隐私（Nutrition Label）

选择 **Data Not Collected**。理由：无账号、无分析 SDK、无广告 SDK、无崩溃上报；照片与文件仅存本地。

---

## 5. 审核备注（App Review Notes，务必填）

```
No account or login is required. The app opens in a local demo workspace with sample data; use "Start fresh" in Home archive to see the empty state.

Portfolio purchases use StoreKit 2. On a device without a sandbox account the paywall runs in preview mode and never charges; nothing is unlocked without a verified transaction.

Photos are imported through the system photo picker or Files. Nothing is uploaded. The share sheet exports a ZIP with the original files.

Files of interest:
- Paywall: Property portfolio → Unlock portfolio
- Evidence map: Evidence → 2D map
- Share: Documents → Share evidence ZIP
```

---

## 6. 截图（已生成，直接上传）

| 设备槽位 | 文件 | 像素 |
|---|---|---|
| iPhone 6.9"（必填） | `screenshots/iphone-6.9-*.png` | 1320×2868 |
| iPhone 6.5"（可选，兼容旧机型） | `screenshots/iphone-6.5-*.png` | 1284×2778 |
| iPad 13"（必填，若支持 iPad） | `screenshots/ipad-13-*.png` | 2064×2752 |

每组 6 张，顺序：Overview → Evidence map → Compare → Archive → Documents/Share → Portfolio。

---

## 7. 版本与构建号

- `MARKETING_VERSION = 1.0.0`
- `CURRENT_PROJECT_VERSION = 1`（每次上传 +1）
- 出口合规：`ITSAppUsesNonExemptEncryption = NO`（已写入 Info.plist）
