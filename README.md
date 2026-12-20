# 旦史独支 · David

[中文主页](https://danshiduzhi.github.io/) · [English](https://danshiduzhi.github.io/en.html) · [项目索引](https://danshiduzhi.github.io/#github-projects) · [荣誉与经历](https://danshiduzhi.github.io/awards.html)

我用 3D 打印制作实物原型，也做帮助人学习、处理资料的 AI 工具。这里记录我的机械设计、增材制造、航天实验和软件作品。

My bilingual portfolio covers 3D printing, mechanical prototypes, aerospace experiments and AI tools. The [project index](https://danshiduzhi.github.io/en.html#github-projects) links to code, screenshots and deployment notes.

## 公开项目

| 项目 | 从哪里看 |
| --- | --- |
| [Scribe 转写助手](https://github.com/Danshiduzhi/zhuanxie-zhushou) | [下载与安装](https://github.com/Danshiduzhi/zhuanxie-zhushou/releases/tag/v2.3) · 录音转写、逐句回听和文档导出 |
| [学科实验平台](https://github.com/Danshiduzhi/lab-platform-docs) | [课堂界面截图](https://github.com/Danshiduzhi/lab-platform-docs/tree/main/docs/screenshots) · 学生操作、教师评分和部署模板 |
| [MiniMax H3 部署记录](https://github.com/Danshiduzhi/minimax-h3-8g-deploy) | 8 GB 显存的测试环境、模型文件校验与工作流 |
| [彩虹贪吃蛇](https://github.com/Danshiduzhi/Snake001) | 用一个 HTML 文件练习 Canvas、计时和触屏交互 |

## 本地预览

用 Python 3 在仓库根目录运行下列命令，然后打开 [本地首页](http://127.0.0.1:4173/)。

```sh
python -m http.server 4173 --bind 127.0.0.1
```

网站使用原生 HTML、CSS 和 JavaScript，不需要安装前端依赖。修改页面时，请同步检查中英文内容和对应章节的跳转。

| 页面或资源 | 文件 |
| --- | --- |
| 主页 | [中文](index.html) · [English](en.html) |
| 荣誉与经历 | [中文](awards.html) · [English](awards-en.html) |
| 样式和交互 | [styles.css](styles.css) · [script.js](script.js) · [orders-chart.js](orders-chart.js) |
| 部署 | [GitHub Pages 工作流](.github/workflows/pages.yml) 在 `main` 有新提交时运行 |
