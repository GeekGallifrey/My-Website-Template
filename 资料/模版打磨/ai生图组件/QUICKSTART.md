# 🚀 快速开始 (5分钟搭建)

这份指南将帮助你在 5 分钟内快速搭建一个可运行的 AI 图片生成器。

## ⚡ 超快速开始 (适合快速测试)

### 1. 创建新项目

```bash
npx create-next-app@latest my-ai-generator --typescript --tailwind --app
cd my-ai-generator
```

选择:
- ✅ TypeScript
- ✅ App Router
- ✅ Tailwind CSS
- ✅ src/ directory (可选)

### 2. 一键安装所有依赖

```bash
npm install lucide-react sonner next-auth next-intl clsx tailwind-merge class-variance-authority tailwindcss-animate @radix-ui/react-dialog @radix-ui/react-select @radix-ui/react-label @radix-ui/react-progress @radix-ui/react-tooltip @radix-ui/react-separator @radix-ui/react-tabs @radix-ui/react-slot @radix-ui/react-dropdown-menu @radix-ui/react-alert-dialog
```

### 3. 初始化 shadcn/ui

```bash
npx shadcn-ui@latest init
```

选择默认配置,然后添加组件:

```bash
npx shadcn-ui@latest add button card input select textarea dialog progress badge alert resizable scroll-area tooltip label separator
```

### 4. 复制组件文件

从本包复制以下文件到你的项目:

```bash
# 假设你在项目根目录
# 组件复用包路径: /path/to/组件复用/

# 复制 AI 生成器组件
cp -r /path/to/组件复用/components/ai-generator ./components/

# 复制 Hook
cp -r /path/to/组件复用/hooks ./

# 复制类型定义
cp -r /path/to/组件复用/types ./

# 复制或合并工具函数
cp -r /path/to/组件复用/utils/* ./lib/
```

### 5. 创建测试页面

创建 `app/page.tsx`:

```tsx
"use client";

import { ImageGeneratorContainer } from '@/components/ai-generator/ImageGeneratorContainer';

export default function Home() {
  return (
    <main className="min-h-screen p-6">
      <div className="container mx-auto">
        <h1 className="text-4xl font-bold mb-6 text-center">
          AI Image Generator
        </h1>
        <ImageGeneratorContainer />
      </div>
    </main>
  );
}
```

### 6. 创建 Mock API (用于测试)

创建 `app/api/v2/image-generator/route.ts`:

```typescript
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const body = await request.json();

  // Mock 流式响应
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // 开始
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({
          type: 'started',
          progress: 0,
          message: 'Starting generation...'
        })}\n\n`)
      );

      await new Promise(resolve => setTimeout(resolve, 1000));

      // 进度 50%
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({
          type: 'progress',
          progress: 50,
          message: 'Generating image...'
        })}\n\n`)
      );

      await new Promise(resolve => setTimeout(resolve, 2000));

      // 完成 - 使用示例图片
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({
          type: 'completed',
          data: {
            imageUrls: ['https://picsum.photos/1024/1024'],
            originalPrompt: body.prompt,
            model: body.model_id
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

创建 `app/api/check-user-credits/route.ts`:

```typescript
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      credits: {
        left_credits: 1000 // Mock 积分
      }
    }
  });
}
```

### 7. 运行项目

```bash
npm run dev
```

访问 `http://localhost:3000`

🎉 **完成!** 你现在有一个可以工作的 AI 图片生成器了!

## 🔧 配置调整 (可选)

### 禁用认证要求

如果你暂时不想设置认证,可以修改 `ParameterPanel.tsx`:

找到 `checkUserLogin` 函数,注释掉或修改:

```typescript
const checkUserLogin = (): boolean => {
  // 暂时禁用认证检查
  return true;

  // 原代码:
  // if (!session?.user) {
  //   toast.error(t('please_sign_in_to_generate'));
  //   setShowSignModal(true);
  //   return false;
  // }
  // return true;
};
```

### 禁用国际化

如果不需要国际化,可以将所有 `t('xxx')` 替换为硬编码文本:

```typescript
// 替换前:
<Label>{t('select_model')}</Label>

// 替换后:
<Label>Select Model</Label>
```

或者创建简单的 mock:

```typescript
const t = (key: string) => {
  const translations: Record<string, string> = {
    'select_model': 'Select Model',
    'prompt_title': 'Prompt',
    // ... 添加更多翻译
  };
  return translations[key] || key;
};
```

### 设置无限积分

在 `ParameterPanel.tsx` 中:

```typescript
const [userCredits, setUserCredits] = useState(999999); // 无限积分
```

## 📱 测试功能

### 测试步骤:

1. ✅ 打开浏览器到 `http://localhost:3000`
2. ✅ 在左侧参数面板中:
   - 选择一个模型 (如 GPT 4o Image)
   - 输入提示词 (如 "一只可爱的猫")
   - 选择风格 (可选)
   - 选择比例 (如 1:1)
3. ✅ 点击 "Generate" 按钮
4. ✅ 等待3秒,应该会看到:
   - 进度条显示 0% → 50% → 100%
   - 右侧显示生成的图片 (来自 Lorem Picsum)

## 🎨 自定义主题

编辑 `app/globals.css` 中的 CSS 变量:

```css
:root {
  --primary: 221.2 83.2% 53.3%; /* 主色调 */
  --secondary: 210 40% 96.1%;    /* 次要颜色 */
  /* 修改这些值来改变主题 */
}
```

## 🔌 接入真实 AI API

### 接入 OpenAI:

```bash
npm install openai
```

修改 `app/api/v2/image-generator/route.ts`:

```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  const { prompt } = await request.json();

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({
            type: 'started',
            progress: 0
          })}\n\n`)
        );

        const response = await openai.images.generate({
          model: "dall-e-3",
          prompt: prompt,
          n: 1,
          size: "1024x1024",
        });

        const imageUrl = response.data[0].url;

        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({
            type: 'completed',
            data: {
              imageUrls: [imageUrl],
              originalPrompt: prompt
            }
          })}\n\n`)
        );

        controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
        controller.close();
      } catch (error) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({
            type: 'error',
            message: 'Generation failed'
          })}\n\n`)
        );
        controller.close();
      }
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
    },
  });
}
```

添加环境变量 `.env.local`:

```
OPENAI_API_KEY=sk-...
```

## 📚 下一步

现在你已经有一个可以工作的图片生成器了!接下来可以:

1. 🔐 **添加认证**: 集成 next-auth
2. 💾 **添加数据库**: 保存生成历史
3. 💳 **添加支付**: 集成 Stripe
4. 🎨 **自定义样式**: 修改 Tailwind 配置
5. 🌍 **添加多语言**: 配置 next-intl
6. 📱 **优化移动端**: 添加响应式组件

## 🆘 遇到问题?

### 常见错误:

**1. "Cannot find module '@/components/...'\"**
- 检查 `tsconfig.json` 中的 paths 配置
- 确保文件路径正确

**2. "className did not match"**
- 这是 Next.js 的水合错误,通常在开发模式下会自动恢复
- 刷新页面即可

**3. "Module not found: Can't resolve 'lucide-react'"**
- 运行 `npm install lucide-react`

**4. 样式不生效**
- 检查 `tailwind.config.ts` 的 content 配置
- 确保包含了所有组件路径

## 🎯 完整项目示例

查看 `examples/basic-usage.tsx` 了解更多使用示例。

## 🔗 有用的链接

- [shadcn/ui 文档](https://ui.shadcn.com)
- [Next.js 文档](https://nextjs.org/docs)
- [TailwindCSS 文档](https://tailwindcss.com/docs)
- [Radix UI 文档](https://www.radix-ui.com)

---

祝你使用愉快! 🚀

如果有任何问题,请查看完整的 README.md 和 INSTALLATION.md 文档。
