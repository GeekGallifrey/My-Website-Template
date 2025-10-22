# 安装指南

这份指南将帮助你在 Next.js + TailwindCSS + TypeScript 项目中快速集成 AI Image Generator 组件。

## 📋 前置要求

- Node.js 18+
- Next.js 14+ 或 15+
- React 18+ 或 19+
- TypeScript 5+
- TailwindCSS 3+

## 🚀 快速安装

### 1. 创建 Next.js 项目 (如果还没有)

```bash
npx create-next-app@latest my-ai-app --typescript --tailwind --app
cd my-ai-app
```

### 2. 安装必要依赖

```bash
# 核心依赖
npm install lucide-react sonner next-auth next-intl

# Radix UI 组件 (shadcn/ui 的基础)
npm install @radix-ui/react-dialog @radix-ui/react-select @radix-ui/react-label @radix-ui/react-progress @radix-ui/react-tooltip @radix-ui/react-separator @radix-ui/react-tabs @radix-ui/react-slot @radix-ui/react-dropdown-menu @radix-ui/react-alert-dialog

# 工具库
npm install clsx tailwind-merge class-variance-authority tailwindcss-animate
```

### 3. 初始化 shadcn/ui (推荐)

```bash
npx shadcn-ui@latest init
```

按照提示选择:
- ✅ TypeScript
- ✅ App Router
- ✅ src/ directory (可选)
- ✅ @/ for imports

### 4. 添加 shadcn/ui 组件

```bash
npx shadcn-ui@latest add button card input select textarea dialog progress badge alert resizable scroll-area tooltip label separator tabs
```

### 5. 复制组件文件

将本包中的文件复制到你的项目:

```
组件复用/
├── components/     -> 复制到 your-project/components/
├── hooks/          -> 复制到 your-project/hooks/
├── types/          -> 复制到 your-project/types/
└── utils/          -> 复制到 your-project/lib/ 或 utils/
```

**推荐的项目结构:**

```
your-project/
├── app/
│   └── page.tsx
├── components/
│   ├── ai-generator/       # 从本包复制
│   └── ui/                 # shadcn/ui 组件
├── hooks/
│   └── useImageGenerationV2.ts  # 从本包复制
├── types/
│   └── image-generator.ts       # 从本包复制
├── lib/
│   └── utils.ts            # 从本包复制或合并
└── ...
```

## ⚙️ 配置

### 1. TailwindCSS 配置

确保你的 `tailwind.config.ts` 包含以下内容:

```typescript
import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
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
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
```

### 2. CSS Variables

在 `app/globals.css` 中添加:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 224.3 76.3% 48%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

### 3. Next Auth 配置 (可选但推荐)

创建 `app/api/auth/[...nextauth]/route.ts`:

```typescript
import NextAuth from "next-auth";
import GithubProvider from "next-auth/providers/github";

const handler = NextAuth({
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
      }
      return session;
    },
  },
});

export { handler as GET, handler as POST };
```

### 4. 国际化配置 (可选)

创建 `i18n/request.ts`:

```typescript
import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async ({ locale }) => ({
  messages: (await import(`../messages/${locale}.json`)).default
}));
```

创建 `messages/en.json`:

```json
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
    "please_sign_in_message": "Please sign in first",
    "reference_image_optional": "Reference Image (Optional)",
    "random_prompt": "Random",
    "per_image": "Per Image",
    "creating_masterpiece": "Creating your masterpiece...",
    "generation_time_message": "This usually takes 10-30 seconds",
    "generated_images": "Generated Images",
    "sample_images": "Sample Images",
    "images_count": "images",
    "view_history": "History",
    "panel_hidden_message": "Panel is hidden",
    "start_creating_message": "Start creating amazing images with AI",
    "please_sign_in_to_generate": "Please sign in to generate images"
  }
}
```

## 🔌 API 接口实现

组件需要以下API端点,你需要在项目中实现它们:

### 1. 创建 `/api/v2/image-generator` 端点

```typescript
// app/api/v2/image-generator/route.ts
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { model_id, prompt, style, ratio, source_images } = body;

  // 实现你的图片生成逻辑
  // 可以使用 OpenAI, Replicate, 或其他AI服务

  // 示例: 流式响应
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // 发送开始事件
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: 'started', progress: 0 })}\n\n`)
      );

      // 发送进度事件
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: 'progress', progress: 50 })}\n\n`)
      );

      // 发送完成事件
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({
          type: 'completed',
          data: {
            imageUrls: ['https://example.com/generated-image.jpg'],
            originalPrompt: prompt
          }
        })}\n\n`)
      );

      controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
      controller.close();
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
```

### 2. 创建 `/api/check-user-credits` 端点

```typescript
// app/api/check-user-credits/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const uuid = request.nextUrl.searchParams.get('uuid');

  // 从数据库查询用户积分
  const credits = await getUserCredits(uuid);

  return NextResponse.json({
    success: true,
    data: {
      credits: {
        left_credits: credits
      }
    }
  });
}

async function getUserCredits(uuid: string | null): Promise<number> {
  // 实现你的数据库查询逻辑
  return 100; // 示例返回值
}
```

## ✅ 验证安装

创建一个测试页面 `app/test-generator/page.tsx`:

```typescript
"use client";

import { ImageGeneratorContainer } from '@/components/ai-generator/ImageGeneratorContainer';

export default function TestPage() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Test AI Image Generator</h1>
      <ImageGeneratorContainer />
    </div>
  );
}
```

运行开发服务器:

```bash
npm run dev
```

访问 `http://localhost:3000/test-generator` 验证组件是否正常显示。

## 🔧 故障排除

### 常见问题

**1. 模块找不到错误**

确保所有导入路径正确,特别是 `@/` 别名配置:

```json
// tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

**2. CSS样式不生效**

检查 `tailwind.config.ts` 的 `content` 配置是否包含所有组件路径。

**3. API 调用失败**

检查你的API端点是否正确实现,可以在浏览器开发者工具的Network标签中查看详细错误。

**4. next-intl 错误**

如果不使用国际化,可以移除所有 `useTranslations` 调用,替换为硬编码文本。

## 📚 下一步

- 查看 `examples/basic-usage.tsx` 了解更多使用示例
- 阅读 `README.md` 了解详细的API文档
- 根据你的需求自定义样式和功能

## 💡 提示

1. **积分系统**: 如果不需要积分系统,可以移除相关代码或设置为无限积分
2. **认证**: 可以根据需要选择是否启用用户认证
3. **自定义**: 所有组件都支持通过 className 和 props 进行自定义
4. **性能优化**: 对于大量图片,建议实现虚拟滚动或分页

## 🤝 需要帮助?

- 查看完整文档: README.md
- 查看示例代码: examples/
- 访问官网: https://gptimagegenerator.org

祝你使用愉快! 🎉
