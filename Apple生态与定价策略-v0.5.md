# Home Evidence · Apple 生态专版与定价策略（v0.5）

更新日期：2026-11-29　适用版本：0.5　平台范围：iPhone / iPad 独占（不做 Windows、不做 Android）

---

## 一、平台范围决定（这一条先钉死）

| 项目 | 决定 | 理由 |
|---|---|---|
| 目标平台 | iPhone + iPad（iOS/iPadOS 17+） | 你的用户在美国是“手机上当场拍、当场出包”的房东，桌面端不是主战场 |
| 不做平台 | Windows、Android、Web 独立端 | 三端并行会把“分享面板 / StoreKit / 沙盒存储”三套逻辑各写一遍，成本翻三倍，且 Android 侧没有 AirDrop 等价物 |
| 技术形态 | 原生壳 + 本地 Web 视图（当前预览即此形态） | 拍照、Files、Share Sheet、StoreKit 都由原生壳提供；业务逻辑复用现有前端 |
| 数据位置 | 设备本地（IndexedDB/沙盒）+ 用户自己的 iOS 加密备份 | 不上云、不做账号体系，天然规避大量合规义务 |
| 收费方式 | StoreKit 2 内购（唯一入口） | App Store 指南 3.1.1：解锁数字功能必须走 IAP，站外支付链接不可用 |

### 已经落地的 Apple 适配（v0.5 代码现状）

| 能力 | 实现 | 状态 |
|---|---|---|
| 安全区 / 刘海 / 底部横条 | `viewport-fit=cover` + `env(safe-area-inset-*)` 上下内边距 | 已落地 |
| 添加到主屏全屏运行 | `apple-mobile-web-app-capable`、`status-bar-style`、`title` | 已落地 |
| 电话号码/地址不被自动识别成链接 | `format-detection=telephone=no,address=no` | 已落地 |
| 文件分享 | `navigator.share({files})` → 原生 UIActivityViewController（AirDrop / Mail / Messages / Files / iCloud Drive / 其它 App 全在同一面板） | 接口已接，需真机验收 |
| 分享失败降级 | 生成 ZIP 后走下载/文件存储，并提示“用‘存储到文件’再分享” | 已落地（Windows 上 `NotAllowedError` 已验证） |
| 邮件交付 | 生成 `.eml`（ZIP 作为附件），在 Mail 里打开后由用户自己发送 | 已落地 |
| 内购 | `window.webkit.messageHandlers.homeEvidenceStore` 桥；`resolve` 回传；120 秒超时；恢复购买 / 管理订阅 | 接口已接，需真机 + 沙盒账号验收 |
| 购买条款 | Apple 为 merchant of record、24 小时前取消、设置→Apple Account→订阅 | 已落地（付费墙与购买页） |
| 备份与删除语义 | 明确写“加密设备备份可恢复；删除 App / 抹掉设备即永久丢失” | 已落地（存储面板 + 隐私页） |
| 触控细节 | 禁用点击高亮、禁止字体自动放大、44pt 触控区 | 已落地 |

### 上架前必须补的原生项（不在网页里能做）

1. `UIActivityViewController` 用文件 URL 分享（不要只传 blob），否则 AirDrop 到另一台 iPhone 容易变成无名文件。
2. `UIDocumentPickerViewController` 支持“存储到文件 / iCloud Drive / 用其它 App 打开”。
3. StoreKit 2：`Product.products(for:)` → `purchase()` → `Transaction.currentEntitlements` 校验 → 监听 `Transaction.updates`（跨设备恢复、退款、家长批准都靠它）。
4. 账号删除入口（指南 5.1.1(v)）；本 App 没有账号，则需明确写“无账号，数据仅在本机”。
5. App Privacy 营养标签：选择“不收集数据”（照片、地址、合同都留在设备）。
6. 出口合规：`ITSAppUsesNonExemptEncryption = NO`（仅用系统加密与 SHA-256）。
7. 本地化：App Store 元数据至少 en-US / es-MX / zh-Hans；应用内已有 31 种语言导航。

---

## 二、竞品调查：这个市场在按什么收费

### 2.1 收租 / 房东管理类（我们的近邻，但重心不同）

| 产品 | 公开价格 | 计价单位 | 备注 |
|---|---|---|---|
| Landlord Studio PRO | $12/月起（免费版 3 units） | 账号 | 记账 + 收租 + 报税 |
| RentRedi | $12/月（年付）｜$29.95/月（月付） | 账号 | 租客 App 较强 |
| TurboTenant | Essentials $12.42/月、Pro $16.58/月（年付折算） | 账号 | 免费版可发广告 |
| Avail | $9/unit/月 | 按单元 | 按套计价最典型 |
| TenantCloud | $15/月（年付） | 账号 | 有免费档 |
| Hemlane | $30/月起 | 账号 | 含远程运维 |
| Stessa | $12/月 | 账号 | 财务向 |
| Baselane | Smart $20/月（年付） | 账号 | 银行 + 记账 |
| Buildium | $62/月起 | 账号 | 专业 PM |
| AppFolio | $1.49/unit，≥50 units | 按单元 | 只服务大组合 |
| DoorLoop | $2.50/unit，$199 起 | 按单元 | 中小 PM |
| Innago | 免费（租客侧付费） | — | 靠租客费赚钱 |

### 2.2 巡检 / 入住退租检查类（我们功能上最近的对手）

| 产品 | 公开价格 | 计价单位 |
|---|---|---|
| RentCheck | $1.00 / $1.25 / $1.75 per door/月 | 按门 |
| zInspector | 5 units 以下免费；Core/Plus/Max ≈ $0.60 / $0.85 / $1.16 per unit | 按单元 |
| Property Inspect | $49/月起 | 账号 |
| SnapInspect / HappyCo | 报价制（HappyCo 通常 ≥500 units） | 企业 |

### 2.3 家居清单 / 资产证据类（最接近“物品侧”）

| 产品 | 公开价格 | 计价单位 |
|---|---|---|
| HomeZada | Essentials 免费；Premium $118/年（或 $21.98/月）；Deluxe $218/年（2 套房，超出 $98/年/套） | 按房产 |
| Manifest | $11.99/年 或 $39/年 | 账号 |
| Under My Roof | $34.99/年 | 账号 |
| Home Contents | $5.99 买断 | 账号 |
| Sortly | 免费 100 件；Advanced $24/月；Ultra $74/月 | 按账号/容量 |
| Encircle | 免费家居清单已于 2025-12-17 关闭 | — |

### 2.4 竞品的共同空白（这就是我们的位置）

1. **都在管“流程”，没人管“原件”。** 收租 App 有收据截图，巡检 App 有检查项打分，家居清单 App 有物品照片——但没有一个把“原始照片 + 原始合同 PDF + 表计读数 + 账单 + 完整清单”打成**一个可以直接交给房东/租客/保险/律师/税务的包**。
2. **按套计价的都在 $1–$12/门/月**，一个 5 套房的房东一年要付 $60–$720；我们是**按人**收费，5 套房 $39.99/年，价格锚点完全不同。
3. **买断几乎绝迹**（只有 Home Contents $5.99 这种玩具级），房东对“年年涨价”极度敏感，终身档是强差异点。
4. **没有 Apple 生态打磨**：多数是跨端 Web 套壳，AirDrop 分享原件、Files 里可读、离线可用这三件事都做得很差。

---

## 三、定价策略

### 3.1 三档 SKU（已写入代码）

| SKU | 价格 | 定位 | Apple 抽成后净收入（美国） |
|---|---|---|---|
| `portfolio.monthly` | $4.99/月 | 试水 / 短租旺季 | 30% → $3.49；15% → $4.24 |
| `portfolio.annual` | $39.99/年（省 33%，标 MOST POPULAR） | 主力档 | 30% → $27.99；15% → $33.99 |
| `portfolio.lifetime` | $99.99 一次性 | 老房东 / 反订阅人群 | 30% → $69.99；15% → $84.99 |

> 抽成口径：美国标准 30%；加入 Small Business Program（年营收 <$100 万）为 15%；订阅满一年后自动降为 15%。欧盟自 2026-10-01 起统一为 26%（SBP/订阅次年 15%）；中国区标准 25%、优惠 12%。做收入模型时按地区分别算。

### 3.2 价格锚点怎么讲

| 对比对象 | 一年花费 | 我们 |
|---|---|---|
| AVAL $9/unit/月 × 5 套 | $540 | $39.99 |
| RentRedi 年付 | $144 | $39.99 |
| HomeZada Premium（1 套房） | $118 | $39.99（不限套数） |
| HomeZada Deluxe（2 套房） | $218 | $39.99 |
| 一次押金争议（常见扣款） | $300–$3,000 | $39.99 |
| 一次律师咨询 | $150–$400/小时 | $99.99 终身 |

**一句话卖点：一个押金争议就赚回来了。**

### 3.3 免费档边界（决定转化率的关键）

| 能力 | 免费（1 套） | Portfolio |
|---|---|---|
| 全部 31 / 43 个取证场景 | ✅ | ✅ |
| 电器家具清单、表计、合同库 | ✅ | ✅ |
| 单套 ZIP 证据包 + PDF 文书 + 分享 | ✅ | ✅ |
| 第二套及以上房产 | ❌ | ✅ |
| 组合总览 / 跨房产覆盖率 | ❌ | ✅ |
| 组合归档（每套一个文件夹 + index） | ❌ | ✅ |

理由：免费档必须“一个人用一套房能完整跑通”，否则拿不到口碑和 App Store 评分；组合能力是唯一要钱的东西，边界干净、审核无争议（不是把已有功能锁起来）。

### 3.4 建议的三个动作

1. **年订阅配 7 天免费试用**（只在 annual 上配，monthly 不配）。订阅类 Trial 转化通常高于直接买，且能吃掉“先试试”的人群；需在 App Store Connect 单独配置 Introductory Offer。
2. **终身档做“创始价”**：$99.99 限前 12 个月或前 500 单，之后调到 $129.99。既制造紧迫感，又给早期用户“买对了”的心理账户。
3. **不做“按套加购”**。按套收费会把 5 套以上房东推去 Buildium/AppFolio，也和“一个包管全部”的产品叙事冲突。真要分层，只加 **Pro（$79.99/年：多用户协作 + 云端加密备份）**，但前提是先有服务端。

### 3.5 收入测算（保守）

| 场景 | 年下载 | 付费转化 | 年订阅占 70% / 终身 30% | 年收入（30% 抽成前） |
|---|---|---|---|---|
| 冷启动 | 10,000 | 4% | 280 年订阅 + 120 终身 | ~$23,182 |
| 有内容营销 | 50,000 | 5% | 1,750 + 750 | ~$144,900 |
| 口碑 + ASO 头部 | 200,000 | 6% | 8,400 + 3,600 | ~$700,000 |

（年订阅按 $39.99、终身按 $99.99 计；未扣抽成、税费、退款。）

---

## 四、合规与上架红线

| 条款 | 要求 | 我们的做法 |
|---|---|---|
| 3.1.1 | 数字功能解锁必须 IAP | 组合解锁只走 StoreKit，无站外支付 |
| 3.1.2 | 自动续订须提供持续价值、跨设备可用 | 订阅页写明“每台登录同一 Apple Account 的设备可用”，恢复购买按钮常驻 |
| 3.1.3(b) | 多平台服务可访问站外已购 | 我们无站外售卖，不触发 |
| 3.1.3(f) | 免费伴侣 App 不得有购买入口 | 不适用（我们是主 App） |
| 5.1.1(v) | 有账号必须能删账号 | 无账号体系，文案明确“数据只在本机” |
| 2.1 | 审核需可完整体验 | 提供演示工作区（DEMO WORKSPACE），免费档即可跑通全流程 |
| 5.1.2 | 数据使用与分享告知 | 隐私页写清“不上传、不追踪、不投放” |

---

## 五、iPhone / iPad 验收清单（真机逐条打勾）

- [ ] 首页顶部安全区不被刘海遮挡，底部横条不压住按钮
- [ ] 拍照 → 相册选择 → 原图与 SHA-256 都记录
- [ ] 分享面板出现 AirDrop / Mail / Messages / 存储到文件 / 其它 App
- [ ] AirDrop 到第二台 iPhone，收到的 ZIP 能解开且文件名可读
- [ ] Mail 附件能被 Outlook / Gmail 正常打开
- [ ] 用“文件”App 打开 ZIP，能看到 `portfolio-index.json` 与每套房的文件夹
- [ ] 沙盒账号购买 annual → 重启 App → 恢复购买 → 组合解锁仍在
- [ ] 订阅管理跳转 Settings → Apple Account → Subscriptions
- [ ] 飞行模式下可读已有证据、可导出
- [ ] 删除 App 后重装，数据为空且提示文案一致（不谎称“云端已备份”）
- [ ] iPad 分屏 / 横屏下地图与表格不溢出
- [ ] 深色模式下正文对比度 ≥ 4.5:1

---

## 六、风险与未决

| 风险 | 说明 | 建议 |
|---|---|---|
| 订阅疲劳 | 房东已被收租 App 订阅过一轮 | 主打“终身 $99.99 + 一个包”的差异，不在收租功能上硬碰 |
| 法务口径 | 各州押金规则差异极大（退还期 14–60 天，上限 1–3 个月） | 免责条款 + 州别提示，不做“自动判断合法” |
| 真机未验收 | AirDrop / Mail / StoreKit 目前只在接口层 | 上 TestFlight 前必须过一遍第五节 |
| 审核被拒风险点 | 组合解锁若被误判为“基础功能收费” | 免费档保留完整单套能力，付费墙文案强调“多房产”而非“解锁已有功能” |

---

### 主要来源

- Apple App Store Review Guidelines：https://developer.apple.com/cn/app-store/review/guidelines/
- Apple 欧盟条款更新：https://developer.apple.com/la/support/apps-in-the-eu
- 竞品价格：https://www.baselane.com/resources/15-best-landlord-software-platforms、https://www.turbotenant.com/property-management-software/cost/、https://rapideyeinspections.com/blog/rentcheck-alternatives/、https://www.homezada.com/homeowners/pricing/、https://manifestme.me/blog/best-home-inventory-app-iphone
