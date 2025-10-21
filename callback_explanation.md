# Callback URL (Webhook) 工作原理详解

## 什么是 Callback URL？

Callback URL（回调URL）是一种**被动接收**通知的方式，也叫 Webhook。

## 🔄 工作流程

```
步骤1：客户端发送请求（带上callback URL）
客户端 → 服务器
{
  "prompt": "生成视频",
  "callbackUrl": "https://your-domain.com/api/callback/video-complete"
}

步骤2：服务器立即返回任务ID
服务器 → 客户端
{
  "taskId": "vgen_xxx",
  "status": "pending"
}

步骤3：服务器在后台处理任务
服务器处理中...（客户端不需要反复查询）

步骤4：任务完成后，服务器主动调用你的callback URL
AI服务器 → 你的callback URL
POST https://your-domain.com/api/callback/video-complete
{
  "taskId": "vgen_xxx",
  "status": "completed",
  "videoUrl": "https://cdn.com/video.mp4",
  "metadata": {...}
}

步骤5：你的服务器接收回调并处理
你的服务器 → 更新数据库，通知用户等
```

## 📝 代码示例

### 1. 发送请求时提供 callback URL

```typescript
// 前端/服务器发起视频生成请求
const response = await fetch('https://ai-provider.com/generate', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    prompt: "一只猫在跳舞",
    
    // ⭐ 关键：提供你的callback URL
    callbackUrl: "https://your-website.com/api/webhooks/video-callback",
    
    // 可选：提供验证token，确保回调是真实的
    callbackToken: "your-secret-token"
  })
});

// 立即得到响应
const { taskId } = await response.json();
console.log('任务已创建:', taskId);
```

### 2. 在你的服务器上创建 callback endpoint

```typescript
// /api/webhooks/video-callback/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { videoRequests } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    // 1. 接收AI服务器发来的回调数据
    const body = await request.json();
    
    // 2. 验证回调是否合法（可选但推荐）
    const token = request.headers.get('X-Callback-Token');
    if (token !== process.env.CALLBACK_SECRET_TOKEN) {
      return NextResponse.json(
        { error: 'Invalid callback token' },
        { status: 403 }
      );
    }
    
    // 3. 提取回调数据
    const {
      taskId,
      status,
      videoUrl,
      thumbnailUrl,
      metadata,
      error
    } = body;
    
    console.log(`[Webhook] 收到任务 ${taskId} 的回调，状态: ${status}`);
    
    // 4. 更新数据库
    await db
      .update(videoRequests)
      .set({
        status: status,
        resultUrl: videoUrl,
        thumbnailUrl: thumbnailUrl,
        metadata: metadata,
        errorMessage: error,
        completedAt: new Date()
      })
      .where(eq(videoRequests.providerTaskId, taskId));
    
    // 5. 可以在这里触发其他操作
    // - 发送通知给用户
    // - 上传到CDN
    // - 触发后续处理流程
    if (status === 'completed') {
      // 例如：通知用户
      await notifyUser(taskId, videoUrl);
      
      // 例如：上传到CDN
      await uploadToCDN(videoUrl);
    }
    
    // 6. 返回成功响应（告诉AI服务器：我收到了）
    return NextResponse.json({
      success: true,
      message: 'Callback received'
    });
    
  } catch (error) {
    console.error('[Webhook] 处理回调失败:', error);
    
    // 返回错误（AI服务器可能会重试）
    return NextResponse.json(
      { error: 'Failed to process callback' },
      { status: 500 }
    );
  }
}

// 辅助函数
async function notifyUser(taskId: string, videoUrl: string) {
  // 通过 WebSocket、推送通知等方式通知用户
  // 或者更新数据库，让用户下次刷新时看到
}

async function uploadToCDN(videoUrl: string) {
  // 将视频上传到你的CDN
}
```

## 📦 Queue（队列）方式 - Kie 提供的方式

**Queue 方式**是一种特殊的**异步处理机制**，结合了异步处理和轮询的特点：

### 工作流程

```
步骤1：提交任务到队列
客户端 → 服务器: POST /generate
服务器 → 客户端: {
  "taskId": "task_123",
  "status": "queued",        // ⭐ 注意：任务在队列中
  "queuePosition": 15        // ⭐ 队列位置
}

步骤2：任务在队列中等待
队列: [任务1, 任务2, ..., 任务15(你的任务), ...]
系统按顺序处理，当前任务逐渐前移

步骤3：客户端可以查询队列位置（可选）
客户端 → 服务器: GET /queue/task_123
服务器 → 客户端: {
  "taskId": "task_123",
  "status": "queued",
  "queuePosition": 8,        // 位置更新了
  "estimatedWaitTime": 120   // 预计等待时间（秒）
}

步骤4：任务开始处理
{
  "status": "processing",
  "queuePosition": 0,
  "progress": 25
}

步骤5：轮询或等待完成
客户端继续轮询，直到任务完成
{
  "status": "completed",
  "videoUrl": "https://..."
}
```

### 代码示例

```typescript
// Fal.ai 的 Queue 实现（从你的项目代码）
export class FalAdapter extends BaseVideoAdapter {
  /**
   * 获取队列位置
   */
  async getQueuePosition(taskId: string): Promise<number> {
    try {
      const response = await this.makeRequest<any>('GET', `/requests/${taskId}/queue`);
      return response.position || 0;  // 返回队列中的位置
    } catch (error) {
      console.error('Failed to get queue position:', error);
      return -1;
    }
  }
}

// 使用示例
async function generateWithQueue() {
  // 1. 提交任务
  const response = await fetch('https://api.kie.ai/generate', {
    method: 'POST',
    body: JSON.stringify({ prompt: '生成视频' })
  });
  
  const { taskId } = await response.json();
  console.log('任务已加入队列:', taskId);
  
  // 2. 轮询队列位置和状态
  let queuePosition = -1;
  const checkInterval = setInterval(async () => {
    const status = await fetch(`https://api.kie.ai/queue/${taskId}`);
    const data = await status.json();
    
    if (data.queuePosition !== queuePosition) {
      queuePosition = data.queuePosition;
      console.log(`队列位置: ${queuePosition}, 状态: ${data.status}`);
    }
    
    // 任务完成
    if (data.status === 'completed') {
      clearInterval(checkInterval);
      console.log('视频已生成:', data.videoUrl);
    }
  }, 3000);  // 每3秒查询一次
}
```

### Queue 方式的特点

✅ **优点**：
1. **透明度高**：可以看到队列位置，用户知道要等多久
2. **公平性**：先来先服务（FIFO）
3. **负载管理**：服务器可以控制并发数，避免过载
4. **用户体验好**：显示"您前面还有X个任务"比单纯的loading更友好

❌ **缺点**：
1. **仍需轮询**：需要反复查询队列状态
2. **等待时间**：高峰期可能排很长的队
3. **实现复杂**：需要维护队列系统

### Queue 属于哪一种？

**Queue 方式 = 异步(Async) + 轮询(Polling) + 队列管理**

它不是四种基本方式之一，而是**异步处理的一种增强实现**：
- 基础：**异步处理**（任务后台执行）
- 增强：**队列管理**（排队机制）
- 查询：**轮询**（查询队列位置和状态）

## ⚖️ 五种方式完整对比

| 方式 | 实时性 | 资源消耗 | 实现难度 | 用户体验 | 适用场景 |
|------|--------|----------|----------|----------|----------|
| **同步(Sync)** | ⭐⭐⭐⭐⭐ | 高（占用连接） | 简单 | 即时响应 | 快速任务(<5秒) |
| **轮询(Polling)** | ⭐⭐⭐ | 高（频繁请求） | 简单 | 有延迟 | 中等任务，简单项目 |
| **Queue(队列)** | ⭐⭐⭐⭐ | 中等 | 中等 | **透明等待** ⭐ | **Kie等AI服务** |
| **Webhook** | ⭐⭐⭐⭐⭐ | 低（被动接收） | 中等 | 即时通知 | 长时间任务，生产环境 |
| **WebSocket** | ⭐⭐⭐⭐⭐ | 中等（长连接） | 复杂 | 实时推送 | 需要实时反馈的场景 |

## 🎯 Webhook 的优缺点

### ✅ 优点
1. **节省资源**：不需要频繁轮询
2. **实时性好**：任务完成立即通知
3. **解耦合**：前端不需要管理轮询逻辑
4. **可靠性**：支持重试机制

### ❌ 缺点
1. **需要公网地址**：你的callback URL必须能从外网访问
2. **安全性**：需要验证回调来源
3. **调试困难**：本地开发不方便（需要ngrok等工具）
4. **需要处理失败**：要考虑重试、幂等性等

## 🛡️ 安全最佳实践

```typescript
// 1. 使用签名验证
const crypto = require('crypto');

function verifyWebhookSignature(payload: string, signature: string, secret: string): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return signature === expectedSignature;
}

// 2. 使用时间戳防止重放攻击
function verifyTimestamp(timestamp: number): boolean {
  const now = Date.now();
  const fiveMinutes = 5 * 60 * 1000;
  
  return Math.abs(now - timestamp) < fiveMinutes;
}

// 3. 在callback endpoint中使用
export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('X-Webhook-Signature');
  const timestamp = request.headers.get('X-Webhook-Timestamp');
  
  // 验证签名
  if (!verifyWebhookSignature(body, signature, process.env.WEBHOOK_SECRET)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 403 });
  }
  
  // 验证时间戳
  if (!verifyTimestamp(parseInt(timestamp))) {
    return NextResponse.json({ error: 'Timestamp expired' }, { status: 403 });
  }
  
  // 继续处理...
}
```

## 🔧 本地开发调试

在本地开发时，AI服务器无法访问 `localhost`，需要使用：

### 方法1: 使用 ngrok
```bash
# 安装 ngrok
npm install -g ngrok

# 启动你的本地服务器（假设端口3000）
npm run dev

# 在另一个终端创建隧道
ngrok http 3000

# 会得到一个公网URL，例如：
# https://abc123.ngrok.io

# 使用这个URL作为callback URL
callbackUrl: "https://abc123.ngrok.io/api/webhooks/video-callback"
```

### 方法2: 使用 smee.io
```bash
# 访问 https://smee.io/ 获取一个webhook URL
# 然后在本地转发
npx smee -u https://smee.io/abc123 -t http://localhost:3000/api/webhooks/video-callback
```

## 📊 你的项目当前使用的方式

从你的代码来看，**目前使用的是轮询（Polling）方式**：

```typescript
// 前端代码（来自文档示例）
const pollInterval = setInterval(async () => {
  const statusResponse = await fetch(`/api/v2/video/status/${gen_id}`);
  const statusData = await statusResponse.json();
  
  setProgress(statusData.progress);
  
  if (statusData.status === 'completed') {
    clearInterval(pollInterval);  // 完成后停止轮询
  }
}, 2000);  // 每2秒查询一次
```

## 🎨 Queue 方式的前端展示

Queue 方式最大的优势是可以给用户更好的视觉反馈：

```tsx
// 前端展示示例
function VideoGenerationProgress() {
  const [queueInfo, setQueueInfo] = useState({
    position: 0,
    status: 'queued',
    estimatedTime: 0
  });

  return (
    <div className="queue-status">
      {queueInfo.status === 'queued' && (
        <>
          <h3>您的视频正在排队中...</h3>
          <p>队列位置: 第 {queueInfo.position} 位</p>
          <p>预计等待: {queueInfo.estimatedTime} 秒</p>
          <ProgressBar 
            value={(100 - queueInfo.position * 5)} 
            label="排队进度"
          />
        </>
      )}
      
      {queueInfo.status === 'processing' && (
        <>
          <h3>正在生成视频...</h3>
          <p>进度: {queueInfo.progress}%</p>
          <ProgressBar value={queueInfo.progress} />
        </>
      )}
      
      {queueInfo.status === 'completed' && (
        <video src={queueInfo.videoUrl} controls />
      )}
    </div>
  );
}
```

## 💡 建议

对于**视频生成**这种**长时间任务**（通常需要30秒到几分钟），建议：

### 根据 API 提供商选择

1. **如果 API 支持 Queue（如 Kie.ai）**：
   - ✅ 使用 Queue 方式
   - 显示队列位置给用户
   - 提供透明的等待体验
   - 比纯轮询体验更好

2. **如果 API 支持 Webhook**：
   - ✅ 生产环境使用 Webhook
   - 节省服务器资源
   - 实时通知
   - 配合 WebSocket 推送给前端

3. **如果只支持普通异步**：
   - ✅ 使用轮询 (Polling)
   - 简单可靠
   - 开发成本低

### 最佳实践：混合方案

```typescript
// 推荐的混合实现
async function smartVideoGeneration(params) {
  // 1. 提交任务
  const { taskId, supportsQueue, supportsWebhook } = await submitTask(params);
  
  // 2. 根据API能力选择方式
  if (supportsWebhook) {
    // 使用 Webhook，无需前端轮询
    await registerWebhook(taskId, callbackUrl);
    return { taskId, method: 'webhook' };
    
  } else if (supportsQueue) {
    // 使用 Queue 轮询（显示队列位置）
    return pollWithQueue(taskId);
    
  } else {
    // 普通轮询
    return pollStatus(taskId);
  }
}
```

## 🚀 实现 Webhook 的完整步骤

### 步骤1: 创建 webhook endpoint
```bash
# 创建文件
touch /Users/peng/Projects/soravideo/sora2/src/app/api/webhooks/video-callback/route.ts
```

### 步骤2: 修改视频生成请求，加入 callbackUrl
```typescript
// src/adapters/kie.adapter.ts
async generateVideo(request: UnifiedVideoRequest): Promise<ProviderResponse> {
  const kieParams = {
    ...this.mapInputParameters(request),
    
    // 添加 callback URL
    callbackUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/video-callback`,
    callbackToken: process.env.WEBHOOK_SECRET_TOKEN
  };
  
  // 发送请求...
}
```

### 步骤3: 配置环境变量
```env
# .env
NEXT_PUBLIC_APP_URL=https://your-domain.com
WEBHOOK_SECRET_TOKEN=your_random_secret_token_here
```

### 步骤4: 部署到生产环境
确保你的webhook endpoint可以从公网访问。

