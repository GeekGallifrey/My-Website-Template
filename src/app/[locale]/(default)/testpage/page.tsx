"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type ProviderId = "kie" | "fal";

interface TestAction {
  id: string;
  title: string;
  description: string;
  defaultUrl: string;
  defaultPayload: Record<string, unknown>;
}

interface RequestState {
  url: string;
  body: string;
  response: string;
  error: string | null;
  loading: boolean;
  status?: number;
  ok?: boolean;
}

const providerActions: Record<ProviderId, TestAction[]> = {
  kie: [
    {
      id: "text-to-video",
      title: "Text to Video",
      description: "标准文本生成视频模型（sora-2-text-to-video）。",
      defaultUrl: "https://kie.ai/sora-2?model=sora-2-text-to-video",
      defaultPayload: {
        remove_watermark: true,
        aspect_ratio: "landscape",
        prompt:
          "A man stands at the front of a bank, enthusiastically giving a lecture. On the blackboard behind him are colorful chalk diagrams. With an animated gesture, he declares to the students: “Sora 2 is now available , making it easier than ever to create stunning videos.” The students listen attentively, some smiling and taking notes.",
      },
    },
    {
      id: "text-to-video-pro",
      title: "Pro Text to Video",
      description: "高质量文本生成视频模型（sora-2-text-to-video-pro）。",
      defaultUrl: "https://kie.ai/sora-2?model=sora-2-text-to-video-pro",
      defaultPayload: {
        prompt: "a happy dog running in the garden",
        aspect_ratio: "portrait",
        n_frames: "10",
        size: "high",
        remove_watermark: true,
      },
    },
    {
      id: "image-to-video",
      title: "Image to Video",
      description: "单图生成视频（sora-2-image-to-video）。",
      defaultUrl: "https://kie.ai/sora-2?model=sora-2-image-to-video",
      defaultPayload: {
        prompt:
          "A claymation conductor passionately leads a claymation orchestra, while the entire group joyfully sings in chorus the phrase: “Sora 2 is now available on Kie AI.",
        image_urls: [
          "https://file.aiquickdraw.com/custom-page/akr/section-images/17594315607644506ltpf.jpg",
        ],
        aspect_ratio: "landscape",
        remove_watermark: true,
      },
    },
    {
      id: "image-to-video-pro",
      title: "Pro Image to Video",
      description: "高质量图生视频（sora-2-image-to-video-pro）。",
      defaultUrl: "https://kie.ai/sora-2?model=sora-2-image-to-video-pro",
      defaultPayload: {
        aspect_ratio: "landscape",
        n_frames: "10",
        size: "standard",
        remove_watermark: true,
        prompt: "jjjjjjj ijjjjj",
        image_urls: [
          "https://tempfile.aiquickdraw.com/kieai/file/kie-ai/1760374645800uwbm7hj4.png",
        ],
      },
    },
    {
      id: "watermark-remover",
      title: "Sora Watermark Remover",
      description: "调用Kie.ai的水印去除工具（sora-watermark-remover）。",
      defaultUrl: "https://kie.ai/sora-2?model=sora-watermark-remover",
      defaultPayload: {
        video_url:
          "https://sora.chatgpt.com/p/s_68e83bd7eee88191be79d2ba7158516f",
      },
    },
  ],
  fal: [
    {
      id: "text-to-video",
      title: "Text to Video",
      description: "Fal.ai 标准文本生成视频模型。",
      defaultUrl: "https://fal.run/fal-ai/sora-2/text-to-video",
      defaultPayload: {
        prompt:
          "A cinematic shot of an astronaut exploring a neon-lit alien forest.",
        aspect_ratio: "16:9",
        num_frames: 120,
        seed: 42,
      },
    },
    {
      id: "text-to-video-pro",
      title: "Pro Text to Video",
      description: "Fal.ai 专业版文本生成视频模型。",
      defaultUrl: "https://fal.run/fal-ai/sora-2/text-to-video/pro",
      defaultPayload: {
        prompt: "A majestic dragon flying above a futuristic city skyline.",
        aspect_ratio: "16:9",
        num_frames: 150,
        quality: "high",
        seed: 1234,
      },
    },
    {
      id: "image-to-video",
      title: "Image to Video",
      description: "Fal.ai 图生视频模型。",
      defaultUrl: "https://fal.run/fal-ai/sora-2/image-to-video",
      defaultPayload: {
        prompt: "Animate this concept art into a cinematic fly-through.",
        image_url:
          "https://file.aiquickdraw.com/custom-page/akr/section-images/17594315607644506ltpf.jpg",
        aspect_ratio: "16:9",
        num_frames: 120,
      },
    },
    {
      id: "image-to-video-pro",
      title: "Pro Image to Video",
      description: "Fal.ai 专业版图生视频模型。",
      defaultUrl: "https://fal.run/fal-ai/sora-2/image-to-video/pro",
      defaultPayload: {
        prompt:
          "Turn this portrait illustration into a living, breathing scene.",
        image_url:
          "https://tempfile.aiquickdraw.com/kieai/file/kie-ai/1760374645800uwbm7hj4.png",
        aspect_ratio: "9:16",
        num_frames: 150,
        guidance_scale: 7.5,
      },
    },
    {
      id: "video-to-video",
      title: "Video Remix",
      description: "Fal.ai 视频转视频 Remix 模型。",
      defaultUrl: "https://fal.run/fal-ai/sora-2/video-to-video/remix",
      defaultPayload: {
        prompt:
          "Remix this clip into a dreamy, slow-motion cinematic sequence.",
        video_url:
          "https://file.aiquickdraw.com/custom-page/akr/section-images/1759431520451z8pcjrkk.mp4",
        strength: 0.75,
        aspect_ratio: "16:9",
      },
    },
  ],
};

function createInitialState(): Record<string, RequestState> {
  const state: Record<string, RequestState> = {};
  (Object.keys(providerActions) as ProviderId[]).forEach((provider) => {
    providerActions[provider].forEach((action) => {
      state[buildStateKey(provider, action.id)] = {
        url: action.defaultUrl,
        body: JSON.stringify(action.defaultPayload, null, 2),
        response: "",
        error: null,
        loading: false,
      };
    });
  });
  return state;
}

function buildStateKey(provider: ProviderId, actionId: string) {
  return `${provider}:${actionId}`;
}

export default function VideoApiTestPage() {
  const [requestStates, setRequestStates] = useState<Record<string, RequestState>>(
    () => createInitialState()
  );
  const [activeTab, setActiveTab] = useState<ProviderId>("kie");

  const handleInputChange = (
    provider: ProviderId,
    actionId: string,
    field: "url" | "body",
    value: string
  ) => {
    const key = buildStateKey(provider, actionId);
    setRequestStates((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));
  };

  const handleReset = (provider: ProviderId, action: TestAction) => {
    const key = buildStateKey(provider, action.id);
    setRequestStates((prev) => ({
      ...prev,
      [key]: {
        url: action.defaultUrl,
        body: JSON.stringify(action.defaultPayload, null, 2),
        response: "",
        error: null,
        loading: false,
      },
    }));
  };

  const handleSubmit = async (provider: ProviderId, actionId: string) => {
    const key = buildStateKey(provider, actionId);
    const current = requestStates[key];

    if (!current) return;

    let payload: unknown;
    try {
      payload = current.body ? JSON.parse(current.body) : undefined;
    } catch (error) {
      setRequestStates((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          error: "请求体不是合法的 JSON。",
          response: "",
        },
      }));
      return;
    }

    setRequestStates((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        loading: true,
        error: null,
        response: "",
        status: undefined,
        ok: undefined,
      },
    }));

    try {
      const response = await fetch("/api/test/video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          provider,
          url: current.url,
          payload,
        }),
      });

      const data = await response.json();

      setRequestStates((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          loading: false,
          response: JSON.stringify(data, null, 2),
          status: data.status ?? response.status,
          ok: data.ok ?? response.ok,
          error: data.error && !response.ok ? data.error : null,
        },
      }));
    } catch (error) {
      setRequestStates((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          loading: false,
          response: "",
          error:
            error instanceof Error
              ? error.message
              : "请求发送失败，请稍后再试。",
          status: undefined,
          ok: false,
        },
      }));
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Sora 视频生成 API 测试台
        </h1>
        <p className="text-muted-foreground max-w-2xl text-base">
          在单页内快速测试 Kie.ai 与 Fal.ai 两家供应商的文本生成视频、图生视频、
          Remix 以及去水印等能力。所有请求都会通过服务端代理发送，并自动附加对应的
          API Key。
        </p>
      </header>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as ProviderId)}>
        <TabsList>
          <TabsTrigger value="kie">Kie.ai</TabsTrigger>
          <TabsTrigger value="fal">Fal.ai</TabsTrigger>
        </TabsList>

        {(Object.keys(providerActions) as ProviderId[]).map((provider) => (
          <TabsContent key={provider} value={provider}>
            <div className="grid gap-6 lg:grid-cols-2">
              {providerActions[provider].map((action) => {
                const key = buildStateKey(provider, action.id);
                const state = requestStates[key];
                return (
                  <Card key={action.id} className="flex flex-col">
                    <CardHeader>
                      <CardTitle>{action.title}</CardTitle>
                      <CardDescription>{action.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col gap-4">
                      <div className="space-y-2">
                        <Label htmlFor={`${key}-url`}>请求地址</Label>
                        <Input
                          id={`${key}-url`}
                          value={state?.url || ""}
                          onChange={(event) =>
                            handleInputChange(
                              provider,
                              action.id,
                              "url",
                              event.target.value
                            )
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`${key}-body`}>请求体（JSON）</Label>
                        <Textarea
                          id={`${key}-body`}
                          className="font-mono text-sm"
                          rows={10}
                          value={state?.body || ""}
                          onChange={(event) =>
                            handleInputChange(
                              provider,
                              action.id,
                              "body",
                              event.target.value
                            )
                          }
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          onClick={() => handleSubmit(provider, action.id)}
                          disabled={state?.loading}
                        >
                          {state?.loading ? "请求中..." : "发送请求"}
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => handleReset(provider, action)}
                          disabled={state?.loading}
                        >
                          重置
                        </Button>
                        {typeof state?.status === "number" && (
                          <span className="text-sm text-muted-foreground">
                            状态码：{state.status}{" "}
                            {state.ok ? "（成功）" : "（失败）"}
                          </span>
                        )}
                      </div>
                      {state?.error && (
                        <p className="text-sm text-destructive">{state.error}</p>
                      )}
                      {state?.response && (
                        <div className="space-y-2">
                          <Label>响应结果</Label>
                          <Textarea
                            className="min-h-[200px] font-mono text-sm"
                            value={state.response}
                            readOnly
                          />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
