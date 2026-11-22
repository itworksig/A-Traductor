# A-Traductor 10.0.0

## 重新规划

- 网页：选择目标语言和已启用服务，翻译、恢复原文或重新翻译。
- 文本：输入或粘贴文本，保留服务切换、语言选择、复制和朗读。
- 文档：保留 PDF 检测、转换与外部文档服务入口。
- 阅读偏好：直接访问网站自动翻译、划词按钮、悬停原文及按网站／语言悬停翻译。
- 设置：保留语言、网站、翻译、外观、快捷键、隐私、存储、其他和实验功能，页面标题对应当前分类。

## 兼容与保留

Google、Bing、Yandex、DeepL 文本翻译，以及 OpenRouter、AiHubMix、自定义 AI 的原有设置和实现保留。API 地址、密钥、模型、提示词和连接测试继续在设置中配置。保留强制翻译／排除规则、词典、缓存、导入导出、快捷键、右键菜单、移动浮层及动态内容翻译。

沿用原扩展标识和 storage 配置，不主动清空用户设置。保留手动翻译后记住网站的原有行为。Chrome 使用 MV3 service worker，Firefox 使用 MV3 background scripts。Firefox 最低版本声明修正为 109。

## 改进

- 全新“文 / A”青绿色 Logo，更新 16／32／64／128px 图标和已翻译状态标记。

- 主面板直接选择目标语言／服务；无需先打开高级设置。
- 受限页面或内容脚本无法连接时提示刷新／切换网页并禁用页面操作。
- 菜单支持 Escape 关闭和键盘焦点。
- 文本翻译显示等待和失败状态，忽略过期响应，空白输入不发送请求。
- 统一青绿色界面和深色模式，恢复之前被隐藏的阅读开关。

## 安装

Chrome：解压 Chromium.zip，在 chrome://extensions 启用开发者模式，选择“加载已解压的扩展程序”，选中包含 manifest.json 的目录。更新现有本地安装时替换原目录并点击重新加载。

Firefox：about:debugging#/runtime/this-firefox → 临时载入附加组件 → 选择 Firefox.zip 或解压目录中的 manifest.json。临时安装在浏览器重启后失效。Firefox-unsigned.xpi 为未签名提交／测试包；普通 Firefox 永久安装须经 Mozilla 签名。

此次交付为本地构建，未上传 Chrome Web Store / AMO，未修改线上自动更新源。没有使用签名凭据。

## 验证范围

npm test 覆盖项目原有功能和清单静态回归检查。scripts/browser-smoke.js 使用真实 Chromium 页面和模拟扩展 API，验证新版交互、消息参数、保存行为、错误状态和样式截图；不代表真实扩展端到端或付费 AI 服务的连通性验证。安装包另做清单、版本、脚本引用和图标完整性检查。

Firefox 后台兼容依据：https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background
