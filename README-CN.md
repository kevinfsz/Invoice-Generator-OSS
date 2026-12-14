# Invoice Generator 发票生成器

[English](README.md) · **简体中文**

[![CI](https://github.com/kevinfsz/Invoice-Generator-OSS/actions/workflows/ci.yml/badge.svg)](https://github.com/kevinfsz/Invoice-Generator-OSS/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-12685c)](LICENSE)

在浏览器中制作发票，给自己留一份可编辑的草稿，再为客户导出多页 A4 PDF。可以从空白发票开始，也可以从 **25 个行业模板**中选择。使用编辑器无需注册，也无需配置数据库或 API 密钥。

- **实时预览**　编辑明细、增值税信息、折扣、运费、备注或公司标志时，预览会同步更新。
- **六种编辑器语言**　简体中文、英语、法语、德语、西班牙语和巴西葡萄牙语。
- **七种货币**　支持 USD、EUR、GBP、AUD、CAD、CNY 和 BRL。切换币种只改变显示格式，金额不会按汇率换算。

## 在本地运行

安装 Git 和自带 npm 的 Node.js 24，打开终端后执行以下命令。

```sh
git clone https://github.com/kevinfsz/Invoice-Generator-OSS.git
cd Invoice-Generator-OSS
npm ci
npm run dev
```

打开[中文编辑器](http://127.0.0.1:8080/zh-cn/)或[行业模板目录](http://127.0.0.1:8080/zh-cn/industries)。如果 8080 端口已被占用，请使用终端中 Vite 显示的地址。本地制作发票无需配置环境变量。

## 制作第一张发票

1. 选择行业模板，按实际业务修改示例明细。模板单价默认为零，请先确认币种再填写价格。
2. 填写开票方和客户名称，核对发票编号及日期。系统随机生成初始编号，请对照已有记录检查是否重复。需要显示增值税信息时，开启相应选项。
3. 填写每行的数量和单价，在备注中写明付款方式等信息，然后核对预览中的合计金额。
4. 离开页面前点击**保存草稿**。交付给客户时，点击**下载 PDF**，或点击**打印**打开浏览器的打印窗口。

| 文件 | 包含内容 | 使用方式 |
| --- | --- | --- |
| JSON 草稿 | 可编辑的发票字段，包括客户资料、公司标志和税号 | 点击**打开草稿**，选择文件并确认替换当前发票。 |
| A4 PDF | 每页发票的图像 | 发给客户或打印。文字无法直接搜索，编辑器也无法重新导入 PDF。 |

**刷新页面、切换语言或更换模板前，请先保存草稿。** 编辑器不会自动保存，也不保留发票历史。草稿未经加密，可能包含当前预览中隐藏的税号，请妥善保管。点击**新建发票**并确认后，编辑器会清空当前内容。

### 金额如何计算

每行金额先四舍五入到小数点后两位，再相加得到小计。税额和折扣分别按同一个小计计算，各自保留两位小数，最后加一次运费。

| 示例 | 金额 |
| --- | ---: |
| 服务 2 小时 × 单价 50.00 | 100.00 |
| 税率 10% | +10.00 |
| 折扣 20% | −20.00 |
| 运费 | +5.00 |
| **合计** | **95.00** |

数量可以是小数，例如 1.5 × 8.03 的行金额为 12.05。使用前请核对计算规则和发票字段是否符合业务要求。本项目生成发票文档，不对接税务开票系统，也不代收款或自动发送发票邮件。

### 常见问题

| 遇到的问题 | 排查方法 |
| --- | --- |
| 无法下载或打印 | 填写双方名称、发票编号和日期，确认到期日不早于开票日。每行都需填写说明，数量须大于零，单价不能为负且最多保留两位小数。请删除多余的空行。 |
| 打不开草稿 | 请选择本编辑器生成的 JSON 草稿。文件上限为 2 MiB，最多包含 200 行明细。无效草稿不会覆盖当前发票。 |
| 公司标志加载失败 | 使用不超过 1 MiB 的有效 PNG、JPEG 或 WebP 图片。 |
| 部署后刷新模板页出现 404 | 在托管平台配置路由回退，让前端页面请求返回 `index.html`，保留静态资源和 API 原有路径。 |

## 自行部署

### 静态网站

在项目根目录的 `.env.production.local` 文件或托管平台的构建环境中设置以下变量。请将示例域名换成自己的域名，然后在项目根目录执行构建命令。

```dotenv
VITE_SITE_URL=https://invoice.example.com
VITE_PRIVACY_MODE=true
```

```sh
npm run sitemap
npm run build
npm run preview
```

将 `dist/` 目录发布到静态托管平台。部署后，直接访问 `/zh-cn/industries` 并刷新页面，确认路由正常。`npm run sitemap` 会重写 `public/sitemap.xml` 和 `public/robots.txt`。发布自己的版本前，请检查品牌名称、赞助链接、条款页面和联系方式。

### 可选服务与隐私

发票数据处理及 PDF 生成都在浏览器内完成。以下服务可以按需启用。

- **联系表单**　[Vercel 函数](api/contact.ts)通过 Resend 发送联系表单中的内容，不会附加发票。请在服务端配置 `RESEND_API_KEY`、`RESEND_FROM` 和 `RESEND_TO`。仅运行 Vite 或部署静态文件无法使用此接口。每个运行实例独立限流，同一 IP 每分钟最多请求 5 次。
- **统计与广告**　隐私模式会禁用内置的 Cookiebot、统计和广告脚本。如需启用，请配置自己的 Cookiebot 和服务商 ID，关闭隐私模式并重新构建。统计和广告分别需要用户同意统计类和营销类用途。
- **密钥管理**　以 `VITE_` 开头的变量会暴露给前端。请勿为私密密钥添加此前缀，也不要将密钥提交到 Git。完整变量列表见[环境变量示例](.env.example)和[英文配置说明](CONFIGURATION.md)。

## 开发与贡献

项目使用 React、TypeScript、Vite 和 Tailwind CSS。可以按下表找到需要修改的代码。

| 功能 | 源码 |
| --- | --- |
| 表单与预览 | [InvoiceForm](src/components/InvoiceForm.tsx) · [InvoicePreview](src/components/InvoicePreview.tsx) |
| 金额计算与草稿校验 | [invoice.ts](src/lib/invoice.ts) · [draft.ts](src/lib/draft.ts) |
| 使用 html2canvas 和 jsPDF 分页导出 | [pdf.ts](src/lib/pdf.ts) |
| 行业模板与翻译 | [模板数据](seo-industries.json) · [行业文案](src/lib/industryCopy.ts) · [编辑器翻译](public/i18n/) |
| 测试 | [单元和集成测试](src/lib/__tests__/) · [浏览器测试](e2e/) |

修改功能时，请为变更添加回归测试。提交拉取请求前运行以下检查。示例、截图和问题报告请使用虚构的客户资料。

```sh
npm run lint
npm run typecheck
npm run test:coverage
npx playwright install chromium
npm run test:e2e
npm run build
```

Vitest 对[配置中指定的核心模块](vite.config.ts)设置了 80% 的覆盖率门槛。Playwright 验证编辑、草稿恢复、行业模板、PDF 下载和打印流程。[GitHub Actions](.github/workflows/ci.yml) 会执行检查并上传构建产物，网站需另行部署。

## 许可证

本项目采用 [MIT 许可证](LICENSE)。第三方依赖沿用各自的许可证。
