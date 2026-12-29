/// <reference types="vite/client" />
import { useRef, useState } from "react";
import toolHtml from "../../../public/cover/index.html?raw";

/**
 * 根路径（/）就是封面工具本体 —— 用户不用再去 /cover/。
 *
 * 工具是一个自包含的静态页（public/cover/index.html：抠图模型和 4 张排版缩略图都
 * base64 内联在里面），所以这里用整屏 iframe 挂到根路径，而不是把样式和脚本搬进
 * React：页面里全是 canvas 渲染和 MediaPipe 抠图逻辑，搬进来只会把工具拆成两半。
 *
 * 关键：页面的内容用 ?raw 打进 JS bundle，再通过 srcDoc 渲染，**不依赖平台的静态
 * 文件服务**。踩过的坑：线上 `<appId>/<版本>/client/` 那棵静态树不是每次都把
 * public/ 拷全（线上出现过 NoSuchKey: …/client/cover/index.html），而 JS/CSS 这条
 * 通道是稳的 —— 所以工具跟着 bundle 走，静态树只当兜底。
 *
 * 之前挂在这个路由上的是旧的 React 原型（src/pages/CoverMaker/*），已经不再使用。
 */
const NETWORK_URL = `${import.meta.env.BASE_URL}cover/index.html`;

export default function CoverToolPage() {
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const shown = useRef<"inline" | "network">("inline");

  // 判定"内联脚本真跑起来了"：工具页的脚本会给每个排版缩略图的 <img> 挂上 blob:
  // URL（页面静态标记里没有 src），这是脚本执行过的痕迹。注意不能查 `window.LAYOUTS`
  // —— 那是 classic script 的 `const`，属于词法全局，不挂在 window 上。
  //
  // 拿不到就说明内联脚本被平台的 CSP 拦了（srcdoc 继承父文档的 CSP），此时换成网络
  // 加载的那一份 —— 它是一份独立文档，有自己的响应头，不受父文档 CSP 约束。
  const onLoad = (e: React.SyntheticEvent<HTMLIFrameElement>) => {
    let ok = false;
    try {
      const doc = e.currentTarget.contentDocument;
      ok = !!doc && [...doc.querySelectorAll<HTMLImageElement>(".layout img")].some((i) => (i.getAttribute("src") || "").startsWith("blob:"));
    } catch {
      ok = false;
    }
    if (ok) return;

    if (shown.current === "inline") {
      shown.current = "network";
      setSrc(NETWORK_URL);
      return;
    }
    setFailed(true);
  };

  if (failed) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 text-center text-sm text-muted-foreground">
        封面工具加载失败：请刷新重试，或直接打开
        <a className="mx-1 underline" href={NETWORK_URL}>
          {NETWORK_URL}
        </a>
      </div>
    );
  }

  return (
    <iframe
      {...(src ? { src } : { srcDoc: toolHtml })}
      title="封面排版工具"
      className="fixed inset-0 h-full w-full border-0"
      onLoad={onLoad}
    />
  );
}
