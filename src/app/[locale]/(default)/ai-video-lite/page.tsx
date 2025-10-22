"use client";

import { useMemo, useState } from "react";
import { AspectRatioSelector } from "@/components/ai-video-lite/AspectRatioSelector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  Download,
  Film,
  Loader2,
  RefreshCcw,
  Share2,
  Sparkles,
} from "lucide-react";

type GenerationMode = "text" | "image";

interface VideoResult {
  id: string;
  title: string;
  prompt: string;
  mode: GenerationMode;
  model: string;
  ratio: string;
  duration: number;
  style: string;
  videoUrl: string;
  thumbnail: string;
  createdAt: string;
}

const videoDemos: Array<Pick<VideoResult, "videoUrl" | "thumbnail">> = [
  {
    videoUrl: "/videos/sora-bg-1.mp4",
    thumbnail: "/imgs/showcases/sticker-1.webp",
  },
  {
    videoUrl: "/videos/sora-bg-2.mp4",
    thumbnail: "/imgs/showcases/ghibli-showcase.webp",
  },
  {
    videoUrl: "/videos/sora-bg-3.mp4",
    thumbnail: "/imgs/showcases/selfiewithceleb.webp",
  },
  {
    videoUrl: "/videos/sora-bg-4.mp4",
    thumbnail: "/imgs/showcases/aidoll.webp",
  },
];

const stylePresets = [
  {
    id: "cinematic",
    name: "Cinematic",
    description: "电影级光效与镜头语言",
  },
  {
    id: "product",
    name: "Product Demo",
    description: "适合产品广告与发布会",
  },
  {
    id: "anime",
    name: "Anime",
    description: "二次元、番剧风格表现",
  },
  {
    id: "documentary",
    name: "Documentary",
    description: "真实纪录片质感",
  },
];

const starterResults: VideoResult[] = [
  {
    id: "sample-hero",
    title: "AI Store Launch Teaser",
    prompt:
      "A quick cinematic reveal of a sleek AI-powered mobile app, neon reflections, futuristic city skyline at dusk, dynamic drone motion.",
    mode: "text",
    model: "sora-pro",
    ratio: "16:9",
    duration: 8,
    style: "cinematic",
    videoUrl: videoDemos[0].videoUrl,
    thumbnail: videoDemos[0].thumbnail,
    createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: "sample-fashion",
    title: "Lookbook Motion Clip",
    prompt:
      "Transform this portrait into a looping fashion showcase with soft studio lighting and glossy reflections.",
    mode: "image",
    model: "runway-gen3",
    ratio: "9:16",
    duration: 6,
    style: "product",
    videoUrl: videoDemos[1].videoUrl,
    thumbnail: videoDemos[1].thumbnail,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
];

const promptIdeas = [
  "A camera fly-through of a futuristic co-working space filled with collaborative robots and AR displays, warm morning lighting.",
  "Create a dynamic product hero shot where a smartwatch assembles itself from floating components, high contrast studio setup.",
  "Generate a travel montage showcasing Tokyo nightlife with neon reflections and timelapse transitions, energetic soundtrack cues.",
  "Evolve this sketch into a kinetic UI reveal for a finance dashboard, smooth motion, depth of field, elegant transitions.",
];

export default function AIVideoLitePage() {
  const [mode, setMode] = useState<GenerationMode>("text");
  const [model, setModel] = useState("sora-pro");
  const [prompt, setPrompt] = useState("");
  const [referenceAsset, setReferenceAsset] = useState("");
  const [stylePreset, setStylePreset] = useState("cinematic");
  const [ratio, setRatio] = useState("16:9");
  const [duration, setDuration] = useState(8);
  const [results, setResults] = useState<VideoResult[]>(starterResults);
  const [currentResultId, setCurrentResultId] = useState<string | null>(
    starterResults[0]?.id ?? null,
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const currentResult = useMemo(
    () => results.find((item) => item.id === currentResultId) ?? results[0],
    [results, currentResultId],
  );

  const durationLabel = useMemo(() => {
    if (duration <= 6) return "短片";
    if (duration <= 12) return "标准";
    return "长镜头";
  }, [duration]);

  const handleGenerate = () => {
    if (!prompt.trim()) {
      setValidationError("请先填写提示词，描述想要生成的画面。");
      return;
    }

    if (mode === "image" && !referenceAsset.trim()) {
      setValidationError("已切换到图生视频，请提供参考图或视频链接。");
      return;
    }

    setValidationError(null);
    setIsGenerating(true);

    const demoAsset =
      videoDemos[(results.length + videoDemos.length) % videoDemos.length];

    window.setTimeout(() => {
      const newResult: VideoResult = {
        id: `demo-${Date.now()}`,
        title: `${
          stylePresets.find((s) => s.id === stylePreset)?.name ?? "AI"
        } Clip`,
        prompt: prompt.trim(),
        mode,
        model,
        ratio,
        duration,
        style: stylePreset,
        videoUrl: demoAsset.videoUrl,
        thumbnail: demoAsset.thumbnail,
        createdAt: new Date().toISOString(),
      };

      setResults((prev) => [newResult, ...prev]);
      setCurrentResultId(newResult.id);
      setIsGenerating(false);
      setPrompt("");
      setReferenceAsset("");
    }, 1400);
  };

  const handlePickIdea = () => {
    const randomIdea =
      promptIdeas[Math.floor(Math.random() * promptIdeas.length)];
    setPrompt(randomIdea);
    setValidationError(null);
  };

  const handleDownload = (result: VideoResult | undefined) => {
    if (!result) return;
    const link = document.createElement("a");
    link.href = result.videoUrl;
    link.download = `${result.title.replace(/\s+/g, "-").toLowerCase()}-${
      result.id
    }.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async (result: VideoResult | undefined) => {
    if (!result) return;
    const shareMessage = `AI 视频生成（模型：${result.model}，比例：${result.ratio}）：${result.prompt}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: result.title,
          text: shareMessage,
          url: result.videoUrl,
        });
        return;
      } catch {
        // 用户取消或设备不支持，降级处理
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareMessage}\n${result.videoUrl}`);
      alert("链接已复制，可以分享给同事/好友。");
    } catch {
      alert("浏览器无法复制链接，请手动选择文本。");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-slate-50 pb-16">
      <header className="border-b border-slate-200 bg-white/70 backdrop-blur">
        <div className="container mx-auto flex items-center justify-between px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 text-white shadow-lg">
              <Film className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-sky-600">
                Soravideo Studio
              </p>
              <h1 className="text-2xl font-semibold text-slate-900">
                AI Video Generator
              </h1>
            </div>
          </div>
          <div className="hidden items-center gap-6 md:flex">
            <div className="flex flex-col text-right">
              <span className="text-xs font-medium uppercase text-slate-500">
                Available Credits
              </span>
              <span className="text-lg font-semibold text-slate-900">
                742
              </span>
            </div>
            <Button variant="outline">升级 Pro</Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <Card className="shadow-sm">
            <CardHeader className="space-y-3 pb-4">
              <div className="flex items-center gap-2 text-sky-600">
                <Sparkles className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">
                  配置面板
                </span>
              </div>
              <CardTitle className="text-2xl font-bold text-slate-900">
                生成你的视频创意
              </CardTitle>
              <p className="text-sm text-slate-500">
                复用了 AI 生图组件的结构，保留熟悉的比例与样式选择，快速搭建视频生成器的前端体验。
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <Tabs
                value={mode}
                onValueChange={(value) => setMode(value as GenerationMode)}
              >
                <TabsList className="grid h-auto grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                  <TabsTrigger
                    value="text"
                    className="rounded-lg px-4 py-2 data-[state=active]:bg-white data-[state=active]:text-sky-600"
                  >
                    文生视频
                  </TabsTrigger>
                  <TabsTrigger
                    value="image"
                    className="rounded-lg px-4 py-2 data-[state=active]:bg-white data-[state=active]:text-sky-600"
                  >
                    图生视频
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="text" className="pt-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-600">
                    输入一句描述即可生成 4K 级视频，支持运动镜头、场景切换与字幕。
                  </div>
                </TabsContent>
                <TabsContent value="image" className="pt-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-600">
                    上传参考图或视频，Soravideo 将自动补全镜头，实现剧情延展。
                  </div>
                </TabsContent>
              </Tabs>

              <div className="space-y-3">
                <Label className="text-sm font-semibold text-slate-700">
                  模型选择
                </Label>
                <Select value={model} onValueChange={setModel}>
                  <SelectTrigger className="h-11 border-slate-300">
                    <SelectValue placeholder="选择模型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sora-pro">
                      Sora Pro · 旗舰 4K 视频
                    </SelectItem>
                    <SelectItem value="sora-core">
                      Sora Core · 极速生成
                    </SelectItem>
                    <SelectItem value="runway-gen3">
                      Runway Gen-3 · 商业广告
                    </SelectItem>
                    <SelectItem value="pika-labs">
                      Pika Labs · 快速创意草稿
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold text-slate-700">
                    提示词
                  </Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1 text-sky-600 hover:text-sky-700"
                    onClick={handlePickIdea}
                    type="button"
                  >
                    <RefreshCcw className="h-4 w-4" />
                    灵感库
                  </Button>
                </div>
                <Textarea
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder="描述想要的故事节奏、镜头、氛围或产品特点..."
                  className="min-h-[120px] resize-y border-slate-300"
                />
                {validationError && (
                  <p className="text-xs text-rose-500">{validationError}</p>
                )}
              </div>

              {mode === "image" && (
                <div className="space-y-3">
                  <Label className="text-sm font-semibold text-slate-700">
                    参考素材 URL
                  </Label>
                  <Input
                    value={referenceAsset}
                    onChange={(event) => setReferenceAsset(event.target.value)}
                    placeholder="粘贴图像或短片链接，支持 PNG/JPG/MP4"
                    className="border-slate-300"
                  />
                </div>
              )}

              <div className="space-y-3">
                <Label className="text-sm font-semibold text-slate-700">
                  画幅比例
                </Label>
                <AspectRatioSelector
                  value={ratio}
                  onChange={setRatio}
                  selectedModel={model}
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold text-slate-700">
                    时长预设
                  </Label>
                  <Badge variant="outline" className="border-sky-100 text-sky-600">
                    {durationLabel} · {duration}s
                  </Badge>
                </div>
                <Slider
                  value={[duration]}
                  min={4}
                  max={18}
                  step={2}
                  onValueChange={(values) => setDuration(values[0] ?? 8)}
                />
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-semibold text-slate-700">
                  风格模板
                </Label>
                <div className="grid gap-2 md:grid-cols-2">
                  {stylePresets.map((style) => {
                    const isActive = stylePreset === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => setStylePreset(style.id)}
                        className={cn(
                          "rounded-lg border p-4 text-left transition-all",
                          isActive
                            ? "border-sky-500 bg-sky-500/10 shadow-sm"
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50",
                        )}
                      >
                        <p className="text-sm font-semibold text-slate-800">
                          {style.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {style.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                <div>
                  <p className="font-semibold text-slate-800">预计消耗</p>
                  <p className="text-xs text-slate-500">
                    Sora Pro 每 1 秒视频消耗 8 积分
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-slate-900">
                    {duration * 8} credits
                  </p>
                  <p className="text-xs text-slate-500">余额 742</p>
                </div>
              </div>

              <Button
                className="h-12 w-full gap-2 bg-sky-600 text-base font-semibold shadow-md hover:bg-sky-700"
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    开始生成视频
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card className="flex h-full flex-col shadow-sm">
            <CardHeader className="space-y-3 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-600">
                  <Film className="h-5 w-5" />
                  <span className="text-sm font-semibold uppercase tracking-wide">
                    结果预览
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => handleDownload(currentResult)}
                  >
                    <Download className="h-4 w-4" />
                    下载 MP4
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => handleShare(currentResult)}
                  >
                    <Share2 className="h-4 w-4" />
                    分享
                  </Button>
                </div>
              </div>

              {currentResult ? (
                <div className="space-y-2">
                  <h2 className="text-lg font-semibold text-slate-900">
                    {currentResult.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {currentResult.prompt}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Badge variant="secondary">模型 · {currentResult.model}</Badge>
                    <Badge variant="secondary">比例 · {currentResult.ratio}</Badge>
                    <Badge variant="secondary">时长 · {currentResult.duration}s</Badge>
                    <Badge variant="secondary">
                      风格 ·{" "}
                      {
                        stylePresets.find((style) => style.id === currentResult.style)
                          ?.name
                      }
                    </Badge>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  暂无生成记录，先在左侧填写提示词试试看。
                </p>
              )}
            </CardHeader>

            <CardContent className="flex flex-1 flex-col gap-5">
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-black/90 shadow-inner">
                {isGenerating && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-950/70">
                    <Loader2 className="h-10 w-10 animate-spin text-sky-400" />
                    <p className="text-sm text-sky-100">
                      根据提示词编排镜头与运动中...
                    </p>
                  </div>
                )}

                {currentResult ? (
                  <video
                    key={currentResult.id}
                    controls
                    poster={currentResult.thumbnail}
                    className="aspect-video w-full bg-black object-cover"
                  >
                    <source src={currentResult.videoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <div className="flex aspect-video items-center justify-center bg-slate-900 text-slate-500">
                    等待生成的视频将显示在这里
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    生成记录
                  </h3>
                  <span className="text-xs text-slate-400">
                    共 {results.length} 条
                  </span>
                </div>
                <ScrollArea className="max-h-[280px] rounded-lg border border-slate-200">
                  <div className="divide-y divide-slate-200">
                    {results.map((result) => {
                      const isActive = currentResult?.id === result.id;
                      return (
                        <button
                          key={result.id}
                          type="button"
                          onClick={() => setCurrentResultId(result.id)}
                          className={cn(
                            "flex w-full items-start gap-3 bg-white p-4 text-left transition-colors",
                            isActive
                              ? "bg-sky-50"
                              : "hover:bg-slate-50/80 focus-visible:bg-slate-100",
                          )}
                        >
                          <div className="relative h-16 w-28 overflow-hidden rounded-md border border-slate-200">
                            <img
                              src={result.thumbnail}
                              alt={result.title}
                              className="h-full w-full object-cover"
                            />
                            <span className="absolute bottom-1 right-1 rounded bg-slate-900/80 px-1.5 text-[10px] text-white">
                              {result.duration}s
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-slate-800">
                              {result.title}
                            </p>
                            <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                              {result.prompt}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1">
                              <Badge variant="outline">
                                {result.model.toUpperCase()}
                              </Badge>
                              <Badge variant="outline">{result.ratio}</Badge>
                              <Badge variant="outline" className="capitalize">
                                {result.style}
                              </Badge>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
