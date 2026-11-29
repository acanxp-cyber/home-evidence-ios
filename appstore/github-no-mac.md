# 没有 Mac：用 GitHub Actions 构建并上传 App Store

整条链路：Windows 上做签名材料 → 推到 GitHub → `macos-15` 跑构建 → 直接上传 App Store Connect → TestFlight 里装、提交审核。全程不需要 Mac。

---

## 0. 这个仓库里已经准备好的东西

| 路径 | 作用 |
|---|---|
| `.github/workflows/ios-release.yml` | macOS runner：装依赖 → 测试 → `cap sync` → 签名 → Archive → 导出 ipa → 上传 App Store Connect → 存 artifacts |
| `.github/workflows/pages.yml` | 把 `docs/` 发成静态站，直接当 Privacy Policy / Support URL |
| `appstore/ExportOptions.ci.plist` | 手动签名的导出配置（team / bundle / profile 由 CI 注入） |
| `scripts/apple-signing/new-csr.ps1` | 在 Windows 生成私钥 + CSR（OpenSSL，Git 自带） |
| `scripts/apple-signing/make-p12.ps1` | 把 Apple 下发的 `.cer` + WWDR + 私钥合成 `.p12`，并输出 base64 |
| `scripts/publish-github.ps1` | 建私有仓库、推送、设 repo 变量 |
| `appstore/screenshots/` | 三套 App Store 截图 |
| `appstore/metadata.md` | 商店文案、IAP、审核备注 |

---

## 1. 先决条件（只有三件）

1. **Apple Developer Program**（$99/年）已开通，且能在 developer.apple.com 登录。
2. **GitHub 账号**，并允许创建私有仓库。GitHub Actions 私有仓库每月有 2,000 分钟（macOS 按 10 倍计费，约 200 分钟可用；一次构建约 8–12 分钟，够 15 次左右）。
3. 本机有 Git 自带的 OpenSSL（`C:\Program Files\Git\usr\bin\openssl.exe`，已存在）。

不需要：Mac、Xcode、Transporter、钥匙串。

---

## 2. 在 Windows 上做出签名材料（约 15 分钟）

### 2.1 生成私钥与 CSR

```powershell
cd C:\Users\Administrator\Doubao\chats\2026-11-29\new-chat
powershell -ExecutionPolicy Bypass -File scripts\apple-signing\new-csr.ps1 -Email you@example.com
```

产出 `signing\distribution.key` 与 `signing\HomeEvidence.certSigningRequest`。**私钥不要提交、不要外发**（`.gitignore` 已排除 `signing/`）。

### 2.2 在 Apple 开发者后台签发证书

1. Certificates, Identifiers & Profiles → **Identifiers** → `+` → App ID
   - Bundle ID：`com.homeevidence.app`（Explicit）
   - Capabilities 勾选 **In-App Purchase**
2. **Certificates** → `+` → **Apple Distribution** → 上传 `HomeEvidence.certSigningRequest` → 下载 `distribution.cer`
3. 顺手下载 WWDR 中间证书：<https://www.apple.com/certificateauthority/> → `AppleWWDRCAG3.cer`
4. **Profiles** → `+` → **App Store** → 选上面的 App ID + 刚签的证书 → 命名 `Home Evidence App Store` → 下载 `HomeEvidence.mobileprovision`

### 2.3 合成 p12 并转 base64

```powershell
powershell -ExecutionPolicy Bypass -File scripts\apple-signing\make-p12.ps1 `
  -Certificate "$env:USERPROFILE\Downloads\distribution.cer" `
  -Intermediate "$env:USERPROFILE\Downloads\AppleWWDRCAG3.cer" `
  -Password "换成你自己的强密码"
```

产出 `signing\distribution.p12` 与 `signing\distribution.p12.base64`。脚本已验证可用（本地用自签证书跑通过）。

### 2.4 创建 App Store Connect API Key

App Store Connect → **Users and Access** → **Integrations** → App Store Connect API → Team Keys → `+`
- 名称 `CI Upload`，权限 **App Manager**
- 下载 `AuthKey_XXXXXXXXXX.p8`（只能下载一次）
- 记下 **Key ID** 与 **Issuer ID**（页面顶部）

转 base64：

```powershell
$b=[Convert]::ToBase64String([IO.File]::ReadAllBytes("$env:USERPROFILE\Downloads\AuthKey_XXXXXXXXXX.p8")); $b | Set-Content signing\asc-key.base64 -NoNewline
$bpr=[Convert]::ToBase64String([IO.File]::ReadAllBytes("$env:USERPROFILE\Downloads\HomeEvidence.mobileprovision")); $bpr | Set-Content signing\profile.base64 -NoNewline
```

---

## 3. 建仓库并推送

```powershell
powershell -ExecutionPolicy Bypass -File scripts\publish-github.ps1 -RepoName home-evidence-ios
```

如果没有登录过 `gh`，先执行 `gh auth login`（浏览器授权一次），或者：
`gh auth login --with-token < 你的PAT`（PAT 需 `repo` + `workflow` 权限）。

---

## 4. 配置 Secrets（7 个）

仓库 → Settings → Secrets and variables → Actions：

| Secret | 值 |
|---|---|
| `APPLE_TEAM_ID` | 10 位 Team ID（developer.apple.com → Membership） |
| `BUILD_CERTIFICATE_BASE64` | `signing\distribution.p12.base64` 的内容 |
| `P12_PASSWORD` | 第 2.3 步的密码 |
| `PROVISIONING_PROFILE_BASE64` | `signing\profile.base64` 的内容 |
| `KEYCHAIN_PASSWORD` | 任意随机串（CI 临时钥匙串用） |
| `ASC_KEY_ID` | API Key ID（10 位） |
| `ASC_ISSUER_ID` | Issuer ID（UUID 形式） |

外加一个 Secret：`ASC_KEY_BASE64`（2.4 的 `signing\asc-key.base64`）。仓库变量 `BUNDLE_ID`、`PROFILE_NAME` 已由脚本设置。

命令行一次性配好：

```powershell
gh secret set BUILD_CERTIFICATE_BASE64 --body (Get-Content signing\distribution.p12.base64 -Raw)
gh secret set PROVISIONING_PROFILE_BASE64 --body (Get-Content signing\profile.base64 -Raw)
gh secret set ASC_KEY_BASE64 --body (Get-Content signing\asc-key.base64 -Raw)
gh secret set P12_PASSWORD --body "你的密码"
gh secret set KEYCHAIN_PASSWORD --body "随便一串随机字符"
gh secret set APPLE_TEAM_ID --body "XXXXXXXXXX"
gh secret set ASC_KEY_ID --body "XXXXXXXXXX"
gh secret set ASC_ISSUER_ID --body "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

---

## 5. 跑构建

Actions → **iOS Release** → Run workflow：

| 输入 | 说明 |
|---|---|
| `version` | `1.0.0` |
| `build_number` | 留空则用 run_number，自动递增 |
| `upload` | 勾上 = 构建完直接上传 App Store Connect |

也可以打 tag 触发：`git tag v1.0.0 && git push origin v1.0.0`。

流程耗时约 10 分钟。成功后：

- Artifacts 里有 `App.ipa` 与 `.xcarchive`
- App Store Connect → TestFlight 出现构建（处理 10–30 分钟）

---

## 6. 商店侧还要做的（不依赖 Mac）

1. **新建 App 记录**：App Store Connect → Apps → `+` → iOS → 名称 `Home Evidence: Rental Proof` → Bundle ID 选 `com.homeevidence.app` → SKU `homeevidence-001`。
2. **IAP**：创建 `portfolio.monthly / annual / lifetime` 三个产品并「准备提交」，否则付费墙会被判功能缺失。
3. **隐私政策 URL**：仓库 Settings → Pages → Source 选 **GitHub Actions**；跑一次 `pages` workflow，得到
   `https://<用户名>.github.io/<仓库名>/privacy.html` 与 `.../support.html`。
4. **截图与文案**：按 `appstore/metadata.md` 上传 `appstore/screenshots/`。
5. **加密合规**：Info.plist 已写 `ITSAppUsesNonExemptEncryption = NO`。

---

## 7. 常见失败与处理

| 报错 | 原因 | 处理 |
|---|---|---|
| `No signing certificate "iOS Distribution" found` | p12 里只有叶子证书、缺 WWDR | 用 `-Intermediate` 重做 p12 |
| `Provisioning profile ... doesn't match bundle identifier` | App ID / profile 与 `BUNDLE_ID` 不一致 | 改 repo 变量 `BUNDLE_ID`，重建 profile |
| `altool: No suitable application records were found` | 还没在 App Store Connect 建 App | 先做第 6.1 步 |
| `Invalid Signature` / `codesign failed` | 私钥与证书不配对 | 用同一个 CSR 重新签证书 |
| macOS runner 排队久 | 免费额度紧张 | 用 tag 触发、减少无谓构建；或改用 Xcode Cloud（见下） |

### 备选：Xcode Cloud

如果 GitHub Actions 额度不够，Apple 的 Xcode Cloud 每月给开发者 25 小时免费算力，直接在 App Store Connect 里连仓库、出构建、进 TestFlight，同样不需要 Mac。仓库推到 GitHub 后，在 Xcode Cloud 里用 GitHub App 授权即可，构建配置与本仓库一致（`npm ci && npm run build && npx cap sync ios`，scheme `App`）。
