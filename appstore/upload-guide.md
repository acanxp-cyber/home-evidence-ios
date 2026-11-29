# 上架执行手册（从这台 Windows 到 App Store）

> 结论先说：**在这台 Windows 上无法完成“上传”这一步**。Apple 只允许用 macOS + Xcode 的 `xcodebuild` / Transporter 上传构建包，Windows 没有 `xcodebuild`、没有签名证书、也没有 Transporter。所以本包交付的是「可一键归档上传的完整 Xcode 工程 + 全部素材 + 元数据」，最后 20 分钟在你（或同事）的 Mac 上执行。

---

## 0. 前提

| 项目 | 要求 |
|---|---|
| 账号 | Apple Developer Program（个人 $99/年，公司需 D-U-N-S） |
| 机器 | macOS 14+，Xcode 16+ |
| 工具 | CocoaPods（`sudo gem install cocoapods`）；或改用 SPM |
| 证书 | Xcode 自动签名即可（Apple ID 登录 Xcode → Manage Team） |
| 网络 | 能访问 App Store Connect |

---

## 1. 在 Mac 上把工程跑起来（3 分钟）

```bash
cd <项目目录>
npm install
npm run build
npx cap sync ios
cd ios/App
pod install            # 生成 App.xcworkspace
open App.xcworkspace
```

Xcode 里要改三处：

1. **Signing & Capabilities** → Team 选你的开发者团队；Bundle Identifier 改成你拥有的（默认 `com.homeevidence.app`）。
2. **+ Capability** → 添加 **In-App Purchase**。
3. **General** → Version `1.0.0`，Build `1`；Deployment Target 建议 15.0（StoreKit 2 需要 iOS 15）。

Run 到真机，先验证三件事：

- 拍照 / 相册导入 → 记录 SHA-256
- Documents → Share evidence ZIP → 分享面板出现 AirDrop / Mail / Files
- Property portfolio → Unlock portfolio（沙盒账号，见第 3 步）

---

## 2. 生成构建包

Xcode 菜单：`Product → Archive` → Organizer → `Distribute App → App Store Connect → Upload`。

或命令行：

```bash
xcodebuild -workspace ios/App/App.xcworkspace \
  -scheme App -configuration Release \
  -archivePath build/HomeEvidence.xcarchive archive

xcodebuild -exportArchive \
  -archivePath build/HomeEvidence.xcarchive \
  -exportOptionsPlist appstore/ExportOptions.plist \
  -exportPath build/ipa
```

上传（二选一）：

```bash
# A. App Store Connect API Key（推荐，CI 也可用）
xcrun altool --upload-app --type ios -f build/ipa/App.ipa \
  --apiKey "$ASC_KEY_ID" --apiIssuer "$ASC_ISSUER_ID"

# B. Apple ID
xcrun altool --upload-app --type ios -f build/ipa/App.ipa \
  -u "you@example.com" -p "app-specific-password"
```

上传成功后等 10–30 分钟，App Store Connect → TestFlight 会出现构建版本。

---

## 3. App Store Connect 里必须做的配置

### 3.1 新建 App

- 平台：iOS
- 名称：`Home Evidence: Rental Proof`
- 主语言：English (U.S.)
- Bundle ID：与 Xcode 一致
- SKU：`homeevidence-001`

### 3.2 内购（审核前必须存在，否则付费墙会被判“功能不可用”）

订阅组 `Portfolio`：

| Product ID | 类型 | 价格 |
|---|---|---|
| `com.homeevidence.portfolio.monthly` | 自动续期 · 1 个月 | $4.99 |
| `com.homeevidence.portfolio.annual` | 自动续期 · 1 年 | $39.99 |
| `com.homeevidence.portfolio.lifetime` | 非消耗型 | $99.99 |

每个产品都要：显示名（≤30 字）、描述、审核截图、审核备注。年订阅可选加 7 天免费试用（Introductory Offer）。

**本地测试**：Xcode → Scheme → Run → Options → StoreKit Configuration 选一个 `.storekit` 文件；或在真机登录沙盒账号（App Store Connect → Users → Sandbox Testers）。

### 3.3 隐私

- App 隐私：**Data Not Collected**
- 隐私政策 URL：把 `appstore/privacy-policy.html` 托管到任意静态站点（GitHub Pages / Cloudflare Pages 都行），把 `[LEGAL ENTITY NAME]`、`[ADDRESS]`、邮箱换成真实信息。

### 3.4 截图与文案

直接按 `appstore/metadata.md` 填；截图在 `appstore/screenshots/`：

- iPhone 6.9"：1290×2796（6 张）
- iPhone 6.5"：1284×2778（6 张，可选）
- iPad 13"：2064×2752（6 张）

### 3.5 年龄分级与出口合规

- 年龄分级：4+
- 出口合规：`ITSAppUsesNonExemptEncryption = NO`（已写入 Info.plist，上传时不会再问）

---

## 4. 提交审核

1. 版本页选择刚上传的构建。
2. 审核备注直接粘贴 `metadata.md` 第 5 节。
3. 联系方式填真实邮箱（审核被拒时第一时间能回）。
4. 提交。

常见被拒点与对应做法：

| 风险 | 我们的处理 |
|---|---|
| 3.1.1 站外支付 | 只有 StoreKit，无任何外链 |
| 2.1 无法完整体验 | 内置演示工作区，无需登录 |
| 5.1.1(v) 无账号删除 | 无账号体系，文案写明“数据仅在本机” |
| 订阅信息不全 | 付费墙已写价格、周期、自动续期、取消路径 |

---

## 5. Mac 上还要交付的东西（我可以继续做，但需要 macOS 环境）

- [ ] 真机 / 模拟器截图复核（当前截图来自同尺寸 Chromium 渲染，像素与布局一致，但没有 iOS 状态栏与 Home 指示条）
- [ ] 补 `StoreKit Configuration` 文件，方便不连沙盒账号也能走通购买流程
- [ ] 补 App 预览视频（App Store 可选项，30 秒）
- [ ] Mac Catalyst 原生版本（若不想只靠「Designed for iPad」跑在 Apple Silicon 上）

---

## 6. 已交付物清单

| 文件 | 用途 |
|---|---|
| `ios/`（`Home-Evidence-iOS-Xcode.zip`） | 可直接 `pod install` 后归档的 Xcode 工程，含 StoreKit 2 桥 |
| `ios/App/App/StoreBridge.swift` | StoreKit 2 购买 / 恢复 / 管理订阅 |
| `ios/App/App/HomeEvidenceViewController.swift` | 把原生桥挂到 WKWebView |
| `appstore/screenshots/` | 三套 App Store 尺寸截图 |
| `appstore/metadata.md` | 名称、副标题、描述、关键词、审核备注 |
| `appstore/privacy-policy.html` | 可直接托管的隐私政策 |
| `appstore/ExportOptions.plist` | 命令行导出 ipa |
