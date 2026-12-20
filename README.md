# 频域手记 · Spectrum Notes

从信号与系统出发，追踪无线通信、信号处理、6G、通感一体化与智能无线系统。

[打开网站](https://yixiaoyang-stu.github.io/spectrum-notes/) · [文章目录](https://yixiaoyang-stu.github.io/spectrum-notes/library.html) · [每周精选](https://github.com/yixiaoyang-stu/spectrum-notes/releases) · [RSS](https://yixiaoyang-stu.github.io/spectrum-notes/rss.xml)

A Chinese-language reading desk for wireless communications and signal processing. Explore interactive examples and follow research with links to original papers. Preprints and publication records are labeled separately.

## 从课本到前沿

每一讲有一个可操作的实验。可以从感兴趣的地方开始。

- [傅里叶变换是如何应用于 5G 的？](https://yixiaoyang-stu.github.io/spectrum-notes/read-fourier-5g.html) 观察子载波间隔和有效符号时长。
- [为什么 OFDM 子载波可以相互重叠？](https://yixiaoyang-stu.github.io/spectrum-notes/read-ofdm.html) 调节频偏，观察泄漏。
- [拉普拉斯变换在现代通信中有什么用？](https://yixiaoyang-stu.github.io/spectrum-notes/read-laplace.html) 改变 RC 时间常数。
- [模拟电子电路中的功率放大器如何影响 6G？](https://yixiaoyang-stu.github.io/spectrum-notes/read-amplifier.html) 观察多音信号削顶。
- [通感一体化为什么能够让基站感知周围环境？](https://yixiaoyang-stu.github.io/spectrum-notes/read-isac.html) 比较两个相邻目标的响应。

## 订阅与反馈

在仓库选择 Watch → Custom → Releases，可以只订阅周刊。也可以把上面的 RSS 地址加入阅读器。文章末尾可以复制链接或出示二维码。登录讨论区后可点赞、评价、投票和留言。评论经审核后匿名显示，推荐论文和纠错仅发给站主。请避免提交私人信息。

公开页只展示累计和今日浏览次数。访客以浏览器随机标识估计，不精确对应人数。可在页尾停用访问统计。

## 阅读与同步

公开站支持本机收藏、阅读记录、手记及备份。登录云端书房后，书房内的记录按账号同步。本机记录需要自行导出并导入，备份含私人内容，请勿上传到仓库。

## 更新与来源

北京时间每天 08:00、20:00 计划更新。通过 arXiv、Crossref、3GPP 及企业新闻索引获取公开条目。期刊登记与同行评审分开标注。AI 导读由 Qwen3 根据摘要生成，仅辅助阅读，请查阅链接原文核对。

## 本地构建

使用 Node.js 24，执行 `npm ci`、`npm run build`，再用 `python -m http.server 8080 -d dist` 预览。`python scripts/update.py` 刷新索引。模型只用于定时任务，可跳过。
