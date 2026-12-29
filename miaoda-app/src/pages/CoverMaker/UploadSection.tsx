import { useRef, useState } from 'react';
import { Upload, X, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Image } from '@/components/ui/image';

interface UploadSectionProps {
  imageUrl: string | null;
  isSample: boolean;
  onImageSelect: (dataUrl: string) => void;
  onClear: () => void;
}

export default function UploadSection({ imageUrl, isSample, onImageSelect, onClear }: UploadSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  function handleFile(file?: File | null) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('仅支持 JPG / PNG / WebP 等图片文件');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => onImageSelect(String(reader.result));
    reader.readAsDataURL(file);
  }

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
            1
          </span>
          上传图片
        </h2>
        {imageUrl && isSample && <Badge variant="secondary">当前为示例图</Badge>}
      </div>

      {imageUrl ? (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-lg border border-border">
            <Image src={imageUrl} alt="原图预览" className="block h-44 w-full object-cover" />
            <Button
              size="icon"
              variant="secondary"
              className="!absolute right-2 top-2 z-20 h-7 w-7 rounded-full shadow-sm"
              onClick={onClear}
              aria-label="移除图片"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <Button variant="outline" className="w-full" onClick={() => inputRef.current?.click()}>
            <RefreshCw className="size-4" />
            更换图片
          </Button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-10 text-center transition-colors ${
            dragging
              ? 'border-primary bg-primary/5'
              : 'border-border bg-muted/30 hover:border-primary/50'
          }`}
        >
          <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Upload className="size-5" />
          </div>
          <p className="text-sm font-medium">点击或拖拽图片到此处上传</p>
          <p className="text-xs text-muted-foreground">支持 JPG / PNG / WebP</p>
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </section>
  );
}
