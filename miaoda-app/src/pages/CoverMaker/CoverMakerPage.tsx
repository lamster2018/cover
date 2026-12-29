import { useState } from 'react';
import { Wand2 } from 'lucide-react';
import { scopedStorage, logger } from '@lark-apaas/client-toolkit-lite';
import { MOCK_COVER_TYPES } from '@/data/covertypes';
import UploadSection from './UploadSection';
import TypeSelectorSection from './TypeSelectorSection';
import PreviewSection from './PreviewSection';

const STORAGE_KEY = 'covermaker_lastType';
const SAMPLE_SOURCE_URL =
  '/spark/app/app_17fn9hpzume/runtime/api/v1/storage/object/bucket_aadky5bpd2sdu_static/static%2Faadky5aikcehu_ve_miaoda';

export default function CoverMakerPage() {
  const [imageUrl, setImageUrl] = useState<string | null>(SAMPLE_SOURCE_URL);
  const [isSample, setIsSample] = useState(true);
  const [selectedId, setSelectedId] = useState(() => {
    const saved = scopedStorage.getItem(STORAGE_KEY);
    return saved && MOCK_COVER_TYPES.some((t) => t.id === saved) ? saved : MOCK_COVER_TYPES[0].id;
  });

  const selectedType = MOCK_COVER_TYPES.find((t) => t.id === selectedId) ?? MOCK_COVER_TYPES[0];

  function handleImageSelect(dataUrl: string) {
    setImageUrl(dataUrl);
    setIsSample(false);
  }

  function handleClear() {
    setImageUrl(null);
    setIsSample(false);
  }

  function handleSelectType(id: string) {
    setSelectedId(id);
    try {
      scopedStorage.setItem(STORAGE_KEY, id);
    } catch (e) {
      logger.warn('保存封面类型偏好失败', String(e));
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 md:px-6 md:py-12">
        <header className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Wand2 className="size-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">封面工坊</h1>
          </div>
          <p className="text-sm text-muted-foreground md:text-base">
            上传一张图片，选择封面类型，即刻生成适配各社交平台的封面图，支持一键下载。
          </p>
        </header>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[400px_1fr]">
          <div className="space-y-6">
            <UploadSection
              imageUrl={imageUrl}
              isSample={isSample}
              onImageSelect={handleImageSelect}
              onClear={handleClear}
            />
            <TypeSelectorSection selectedId={selectedId} onSelect={handleSelectType} />
          </div>

          <div className="lg:sticky lg:top-8">
            <PreviewSection imageUrl={imageUrl} isSample={isSample} coverType={selectedType} />
          </div>
        </div>
      </main>
    </div>
  );
}
