# AIM STUDIO · 网页瞄准训练室

一个用 React 和 TypeScript 实现的浏览器瞄准训练工具。用户在独立练习区完成定点点击、移动目标跟随和舒尔特方格训练，结束后就能查看本轮结果。

## 体验功能

| 模式 | 练习内容 |
| --- | --- |
| 定位 | 经典点射、六球切换、小球精准，结算命中数和准确率 |
| 跟枪 | 水平跟随、环绕跟随、变速追踪，按指针停留在移动目标内的时间计分 |
| 专注 | 3×3、4×4、5×5 舒尔特方格，记录完成时间和误点 |

定位与跟枪提供 30、60、120 秒和三档难度。开始前有倒计时，支持全屏、Esc 暂停、Enter 开始或继续，切到其他窗口时会自动暂停。成绩存于本轮页面，刷新后清空。

## 本地运行

需要 Node.js 22.13 或更高版本。

```sh
npm ci
npm run dev
```

浏览器打开终端显示的本地地址。

```sh
npm test
npm run build
```

## 实现与验证

- [训练画布与交互](components/training-arena.tsx)用 Pointer Events 处理指针输入，通过 `requestAnimationFrame` 更新移动靶和跟随时间。训练状态覆盖倒计时、进行中、暂停和结算。
- [训练规则](lib/training.ts)独立计算靶点分布、目标轨迹、命中统计和时间边界。渲染使用 HTML/CSS，在浏览器二维坐标里完成。
- [自动化测试](tests/training.test.mjs)覆盖狭窄场地的靶点边界及重叠、切换顺序、延迟帧到达时间上限、有效跟随时间和误点统计。

A browser-based aim and tracking trainer built with React and TypeScript. It includes timed drills, pointer-driven interaction, and unit tests for target placement, timing, and scoring.
