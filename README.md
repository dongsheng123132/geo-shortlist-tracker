# GEO Shortlist Tracker · GEO 推荐追踪表

**买家没提你的品牌时，豆包、DeepSeek 和 ChatGPT 会主动推荐你吗？** 用同一批采购问题记录原答，分开统计入选、官网引用和品牌信息准确性。

[下载单文件工具](https://github.com/dongsheng123132/geo-shortlist-tracker/releases/latest/download/geo-shortlist-tracker.html) · [工厂怎么验收 GEO 服务](https://blog.hequbing.com/post?slug=shenzhen-manufacturing-geo-quote&utm_source=github&utm_medium=referral&utm_campaign=geo-shortlist-tracker&utm_content=readme) · [English](#english)

下载后用浏览器打开。无需登录、安装或模型 API。只有主动点击外部链接才会访问网站。由 [贺去病 AI 咨询](https://blog.hequbing.com/post?slug=shenzhen-manufacturing-geo-quote&utm_source=github&utm_medium=referral&utm_campaign=geo-shortlist-tracker&utm_content=author#contact)（深圳）维护。

![GEO 推荐追踪表界面](preview.png)

## 怎样做一轮 GEO 复测

1. 选深圳电子、东莞模具、佛山钣金、中山灯饰或企业服务。改写目标订单，填入品牌。匿名题里避免公司名、独有产品代号和网址等提示。
2. 每个平台用新对话分别问前 7 题，再问 3 道点名题。写下日期、地区、联网模式、登录状态和模型版本。
3. 对照原答选择结果，贴原答摘录、网址或截图编号。只有选定结果并填入依据才计分。证据需自行复核。
4. 保存 JSON 以便下次载入，导出文本报告方便评审。文件可能包含商业信息，请妥善保管。关闭页面不保留输入。

## 判读

假设 7 道匿名题中有 2 次入选，另有 1 次平台失败和 1 份原答遗失，其余 3 次未入选。有依据的入选比例为 **2 / 5**。若其中仅 1 次同时附有目标官网链接，官网引用计 **1 / 5**。点名查到官网不会增加这个分子。该比例只适用于这轮问题。

- [四个行业的匿名采购题与核对清单](field-guide.md)
- [GEO Master](https://github.com/dongsheng123132/geo-master) 可另查网页正文和可抓取性。
- [采购先问 AI，你的工厂能进初选吗？](https://blog.hequbing.com/post?slug=factory-geo-seo&utm_source=github&utm_medium=referral&utm_campaign=geo-shortlist-tracker&utm_content=guide)

## English

Offline, evidence-based tracker for generative engine optimization (GEO). Compare unprompted mentions, cited supplier sites and branded answers across Doubao, DeepSeek and ChatGPT. The Chinese-language UI generates editable buyer scenarios. Run prompts manually, save JSON and export a plain-text review. No model calls, trackers or ranking guarantees.

## Development

Node.js 22+, no packages. Edit `engine.js`, `app.js`, `style.css` or `page.html`, then run:

```sh
node --test test.js
node build.js
```

Open `index.html` directly in a browser. [MIT](LICENSE).
