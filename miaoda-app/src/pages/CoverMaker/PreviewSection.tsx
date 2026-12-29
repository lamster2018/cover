import { useEffect, useRef, useState } from 'react';
import { Download, Loader2, RefreshCw, Image as ImageIcon } from 'lucide-react';
import type { ICoverType } from '@/data/covertypes';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface PreviewSectionProps {
  imageUrl: string | null;
  isSample: boolean;
  coverType: ICoverType;
}

interface CoverStyle {
  filter: string;
  accent: string;
}

// 封面类型按比例划分（竖版 3:4 / 横版 4:3 / 横版 2.35:1），不再区分平台，
// 因此统一使用一套调色，胶囊标记改为展示比例。
const COVER_STYLE: CoverStyle = {
  filter: 'saturate(1.08) contrast(1.04)',
  accent: '#3D5BE0',
};

export default function PreviewSection({ imageUrl, isSample, coverType }: PreviewSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const msgTimerRef = useRef<number | null>(null);
  const [rendering, setRendering] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState('');
  const [drawNonce, setDrawNonce] = useState(0);

  const style = COVER_STYLE;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl) return;
    const cw = coverType.width;
    const ch = coverType.height;
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    setRendering(true);
    const img = new window.Image();

    img.onload = () => {
      if (cancelled) return;
      // 等比放大居中裁切，保证不变形
      const scale = Math.max(cw / img.width, ch / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.clearRect(0, 0, cw, ch);
      ctx.save();
      ctx.filter = style.filter;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      ctx.restore();

      // 底部渐变，保证文字可读
      const gh = ch * 0.42;
      const grad = ctx.createLinearGradient(0, ch - gh, 0, ch);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, ch - gh, cw, gh);

      // 比例徽标胶囊
      const pillFs = Math.max(20, Math.round(ch * 0.032));
      ctx.font = `600 ${pillFs}px 'Noto Sans SC', sans-serif`;
      const padding = pillFs * 0.9;
      const textW = ctx.measureText(coverType.ratio).width;
      const pillW = textW + padding * 2;
      const pillH = pillFs * 2;
      const pillX = cw * 0.06;
      const pillY = ch - ch * 0.16 - pillH;
      ctx.fillStyle = style.accent;
      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
        ctx.fill();
      } else {
        ctx.fillRect(pillX, pillY, pillW, pillH);
      }
      ctx.fillStyle = '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.fillText(coverType.ratio, pillX + padding, pillY + pillH / 2 + pillFs * 0.05);

      // 封面类型名称
      const nameFs = Math.max(28, Math.round(ch * 0.05));
      ctx.font = `700 ${nameFs}px 'Noto Sans SC', sans-serif`;
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(coverType.name, pillX, ch - ch * 0.055);

      // 右下角尺寸标注
      const dimFs = Math.max(16, Math.round(ch * 0.024));
      ctx.font = `400 ${dimFs}px 'Noto Sans SC', sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText(`${coverType.width} × ${coverType.height}`, cw - cw * 0.06, ch - ch * 0.06);
      ctx.textAlign = 'left';
      setRendering(false);
    };
    img.onerror = () => {
      if (!cancelled) setRendering(false);
    };
    img.src = imageUrl;

    return () => {
      cancelled = true;
    };
  }, [imageUrl, coverType, style, drawNonce]);

  function showMsg(msg: string) {
    setExportMsg(msg);
    if (msgTimerRef.current !== null) window.clearTimeout(msgTimerRef.current);
    msgTimerRef.current = window.setTimeout(() => setExportMsg(''), 2500);
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl) return;
    setExporting(true);
    canvas.toBlob((blob) => {
      setExporting(false);
      if (!blob) {
        showMsg('导出失败，请重试');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // 名称含 ":"（如 竖版 3:4），需替换为 "-" 才是合法文件名
      a.download = `cover_${coverType.name.replace(/[\s:]+/g, '-')}_${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
      showMsg('封面已下载');
    }, 'image/png');
  }

  function handleRegenerate() {
    setDrawNonce((n) => n + 1);
    showMsg('已重新生成');
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
              3
            </span>
            实时预览
          </h2>
          {rendering && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary">{coverType.ratio}</Badge>
          <span className="tabular-nums">
            {coverType.width} × {coverType.height} px
          </span>
        </div>
      </div>

      <div className="flex min-h-[360px] items-center justify-center bg-muted/40 p-6">
        {imageUrl ? (
          <canvas
            ref={canvasRef}
            className="h-auto max-h-[58vh] w-auto max-w-full rounded-lg shadow-md"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
              <ImageIcon className="size-6" />
            </div>
            <p className="text-sm">上传图片后，这里会实时显示封面效果</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-border px-5 py-4">
        <Button className="flex-1 sm:flex-none" disabled={!imageUrl || exporting} onClick={handleDownload}>
          {exporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
          生成并下载封面
        </Button>
        <Button variant="outline" disabled={!imageUrl} onClick={handleRegenerate}>
          <RefreshCw className="size-4" />
          重新生成
        </Button>
        {isSample && imageUrl && (
          <span className="text-xs text-muted-foreground">当前为示例图，可在左侧上传自己的图片</span>
        )}
        {exportMsg && <span className="text-xs font-medium text-success">{exportMsg}</span>}
      </div>
    </section>
  );
}
