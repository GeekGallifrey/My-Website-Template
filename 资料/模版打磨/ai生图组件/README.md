# AI Image Generator 组件复用包

这个包整理了 GPT Image Generator 项目中可复用的组件,使其能够方便地在其他 Next.js + TailwindCSS + TypeScript 项目中使用。

## 📦 包结构

```
组件复用/
├── components/           # React 组件
│   ├── ai-generator/    # AI 图片生成器核心组件
│   │   ├── ImageGeneratorContainer.tsx     # 主容器组件
│   │   ├── ImageGeneratorLayout.tsx        # 布局组件
│   │   ├── ParameterPanel.tsx              # 参数面板
│   │   ├── ImageDisplayPanel.tsx           # 图片展示面板
│   │   ├── StyleSelector.tsx               # 风格选择器
│   │   ├── AspectRatioSelector.tsx         # 比例选择器
│   │   ├── ImageUpload.tsx                 # 图片上传组件
│   │   └── ImagePreviewModal.tsx           # 图片预览模态框
│   └── ui/              # 基础 UI 组件 (shadcn/ui)
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── select.tsx
│       ├── textarea.tsx
│       ├── dialog.tsx
│       ├── progress.tsx
│       ├── badge.tsx
│       ├── alert.tsx
│       ├── resizable.tsx
│       └── ...
├── hooks/               # React Hooks
│   └── useImageGenerationV2.ts  # 图片生成核心 Hook
├── types/               # TypeScript 类型定义
│   └── image-generator.ts       # 图片生成器类型
├── utils/               # 工具函数
│   └── cn.ts                    # className 合并工具
└── examples/            # 使用示例
    └── basic-usage.tsx          # 基础使用示例

```

## 🎯 核心功能

### 1. AI 图片生成器组件

#### ImageGeneratorContainer (主容器)
- 集成了完整的图片生成流程
- 管理用户积分和权限
- 自动处理错误和状态

#### ImageGeneratorLayout (布局组件)
- 可调整的左右分栏布局 (使用 Resizable)
- 响应式设计
- 美观的渐变头部

#### ParameterPanel (参数面板)
- 模型选择 (GPT-4o, Flux Pro, Imagen 4, Minimax)
- 图片上传 (最多2张,单张10MB)
- 提示词输入 (支持2000字符)
- 风格选择 (8种预设风格)
- 比例选择 (根据模型动态调整)
- 积分显示和检查

#### ImageDisplayPanel (图片展示面板)
- 轮播展示已生成图片
- 支持下载、分享、预览
- 流式生成进度显示
- 样本图片展示

### 2. AI Models 支持

| 模型 | ID | 积分消耗 | 支持图片输入 | 最大图片数 |
|------|-----|---------|-------------|-----------|
| GPT 4o Image | gpt-4o-image | 3 | ✅ | 2 |
| Flux Kontext Pro | flux-kontext-pro | 3 | ✅ | 1 |
| Google Imagen 4 | google-imagen-4 | 3 | ❌ | 0 |
| Minimax Image01 | minimax-image-01 | 1 | ❌ | 0 |

### 3. Styles 风格选项

- Default (默认)
- Anime (日式动漫)
- Figure (手办风格)
- Pixel (像素艺术)
- Sketch (手绘轮廓)
- Cube (方块世界)
- Brick (积木风格)
- 3D Clay (粘土3D)

### 4. Aspect Ratios 比例选项

根据不同模型支持不同比例:

**GPT-4o-image**: 1:1, 3:2, 2:3
**Google Imagen 4**: 1:1, 16:9, 9:16, 3:4, 4:3
**Flux Kontext Pro**: Auto, 1:1, 16:9, 9:16, 4:3, 3:4, 3:2, 2:3
**Minimax**: 1:1, 3:4, 4:3, 16:9, 9:16, 3:2, 2:3

## 🚀 快速开始

### 1. 依赖安装

```bash
npm install next react react-dom
npm install tailwindcss @tailwindcss/typography
npm install lucide-react
npm install sonner # Toast 通知
npm install next-auth # 用户认证
npm install next-intl # 国际化
```

### 2. shadcn/ui 组件安装

```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card input select textarea dialog progress badge alert resizable scroll-area tooltip
```

### 3. 基础使用

```tsx
import { ImageGeneratorContainer } from '@/components/ai-generator/ImageGeneratorContainer';

export default function Page() {
  return (
    <div className="container mx-auto p-6">
      <ImageGeneratorContainer />
    </div>
  );
}
```

## 📖 详细使用示例

### 示例 1: 基础集成

```tsx
"use client";

import { ImageGeneratorContainer } from '@/components/ai-generator/ImageGeneratorContainer';

export default function ImageGeneratorPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">AI Image Generator</h1>
        <ImageGeneratorContainer />
      </div>
    </main>
  );
}
```

### 示例 2: 自定义布局

```tsx
"use client";

import { useImageGenerationV2 } from '@/hooks/useImageGenerationV2';
import { ImageGeneratorLayout } from '@/components/ai-generator/ImageGeneratorLayout';

export default function CustomGeneratorPage() {
  const {
    isGenerating,
    generatedImages,
    currentStreamingData,
    error,
    showCreditsModal,
    creditsInfo,
    generateImage,
    clearError,
    setShowCreditsModal,
  } = useImageGenerationV2();

  return (
    <div className="w-full h-screen">
      <ImageGeneratorLayout
        isGenerating={isGenerating}
        generatedImages={generatedImages}
        currentStreamingData={currentStreamingData}
        error={error}
        showCreditsModal={showCreditsModal}
        creditsInfo={creditsInfo}
        generateImage={generateImage}
        clearError={clearError}
        setShowCreditsModal={setShowCreditsModal}
        userCredits={100}
      />
    </div>
  );
}
```

### 示例 3: 仅使用参数面板

```tsx
"use client";

import { useState } from 'react';
import { ParameterPanel } from '@/components/ai-generator/ParameterPanel';

export default function ParameterOnlyPage() {
  const [selectedModel, setSelectedModel] = useState('gpt-4o-image');

  const handleGenerate = () => {
    console.log('Generate with model:', selectedModel);
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <ParameterPanel
        isGenerating={false}
        onGenerate={handleGenerate}
        credits={100}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
      />
    </div>
  );
}
```

## 🔧 API 接口要求

组件需要以下 API 端点支持:

### POST /api/v2/image-generator
提交图片生成任务

**Request Body:**
```json
{
  "model_id": "gpt-4o-image",
  "prompt": "一只可爱的橘猫",
  "style": "japanese-anime",
  "ratio": "1:1",
  "source_images": [
    {
      "url": "https://...",
      "type": "reference"
    }
  ]
}
```

**Response (Streaming):**
```
data: {"type":"started","progress":0,"message":"Generating..."}
data: {"type":"progress","progress":50,"message":"Processing..."}
data: {"type":"completed","data":{"imageUrls":["https://..."],"originalPrompt":"..."}}
data: [DONE]
```

### GET /api/v2/image-generator/status/:taskId
查询任务状态 (用于 Webhook 模式)

**Response:**
```json
{
  "status": "completed",
  "imageUrl": "https://...",
  "displayUrl": "https://...",
  "taskId": "...",
  "prompt": "...",
  "modelId": "...",
  "createdAt": "..."
}
```

### GET /api/check-user-credits?uuid=xxx
查询用户积分

**Response:**
```json
{
  "success": true,
  "data": {
    "credits": {
      "left_credits": 100
    }
  }
}
```

## 🎨 样式定制

### TailwindCSS 配置

组件使用了以下 Tailwind 配置:

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        // ... 其他颜色
      },
    },
  },
}
```

### CSS Variables

```css
/* globals.css */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  /* ... 其他变量 */
}
```

## 🌍 国际化支持

组件使用 `next-intl` 进行国际化:

```json
// messages/en.json
{
  "image_generator": {
    "select_model": "Select Model",
    "prompt_title": "Prompt",
    "prompt_placeholder": "Describe your image...",
    "style_title": "Style",
    "aspect_ratio": "Aspect Ratio",
    "create_button": "Generate",
    "generating": "Generating...",
    "credits_required": "Credits Required",
    "balance": "Balance",
    "get_credits": "Get Credits",
    "insufficient_credits_message": "Insufficient credits",
    "please_sign_in_message": "Please sign in first"
  }
}
```

## 📋 注意事项

1. **认证要求**: 组件依赖 `next-auth` 进行用户认证,需要配置好 session
2. **Context 依赖**: 需要 `AppContext` 提供用户信息和积分管理
3. **图片上传**: 需要实现图片上传到云存储的 API (如 R2, S3)
4. **流式响应**: API 需要支持 Server-Sent Events (SSE) 或 Webhook 回调
5. **积分系统**: 需要实现完整的积分扣除和充值逻辑

## 🔗 相关依赖

- Next.js 14+
- React 18+
- TypeScript 5+
- TailwindCSS 3+
- shadcn/ui
- lucide-react
- sonner
- next-auth
- next-intl

## 📝 License

MIT License - 可自由使用和修改

## 🤝 贡献

欢迎提交 Issue 和 Pull Request!

## 📮 联系方式

如有问题请访问: https://gptimagegenerator.org
