# 视频生成API系统设计文档

## 1. 系统架构概述

本系统设计为支持多供应商的视频生成平台，统一管理不同供应商（kie.ai、fal.ai等）的API调用，提供一致的接口给前端使用。

### 1.1 核心特性
- **多供应商支持**：灵活配置不同AI服务提供商
- **用户分级策略**：为不同用户级别配置不同的API服务
- **统一API接口**：屏蔽底层供应商差异
- **配置化路由**：基于用户类型和配置选择API服务
- **任务管理**：统一的任务追踪和状态管理
- **积分计费**：灵活的计费策略支持

### 1.2 系统架构图

```mermaid
graph TB
    subgraph "前端层"
        UI[用户界面]
        SDK[前端SDK]
    end

    subgraph "API网关层"
        Gateway[API Gateway]
        Auth[认证服务]
        RateLimit[限流服务]
    end

    subgraph "业务逻辑层"
        UserService[用户服务]
        RouteService[路由决策服务]
        VideoService[视频生成服务]
        TaskManager[任务管理器]
        CreditService[积分服务]
    end

    subgraph "适配器层"
        KieAdapter[Kie.ai适配器]
        FalAdapter[Fal.ai适配器]
        AdapterManager[适配器管理器]
    end

    subgraph "数据层"
        PostgreSQL[(PostgreSQL)]
        Redis[(Redis)]
        S3[CDN/S3存储]
    end

    subgraph "外部服务"
        KieAPI[Kie.ai API]
        FalAPI[Fal.ai API]
    end

    UI --> SDK
    SDK --> Gateway
    Gateway --> Auth
    Gateway --> RateLimit
    Auth --> UserService
    Gateway --> VideoService

    VideoService --> RouteService
    VideoService --> TaskManager
    VideoService --> CreditService

    RouteService --> AdapterManager
    TaskManager --> PostgreSQL
    TaskManager --> Redis

    AdapterManager --> KieAdapter
    AdapterManager --> FalAdapter

    KieAdapter --> KieAPI
    FalAdapter --> FalAPI

    VideoService --> S3

    UserService --> PostgreSQL
    CreditService --> PostgreSQL
```

## 2. 用户级别路由配置

### 2.1 路由策略配置

```typescript
// 用户级别定义
enum UserTier {
  FREE = 'free',
  BASIC = 'basic',
  PRO = 'pro',
  ENTERPRISE = 'enterprise'
}

// 路由配置结构
interface RouteConfig {
  id: string;
  userTier: UserTier;
  modelType: string;  // text-to-video, image-to-video等
  provider: string;   // kie, fal
  modelName: string;  // 具体模型名称
  priority: number;   // 优先级（数字越小优先级越高）
  enabled: boolean;
  constraints?: {
    maxDuration?: number;
    maxResolution?: string;
    dailyLimit?: number;
    features?: string[];  // 允许的功能
  };
}

// 路由配置表
interface RouteConfigTable {
  configs: RouteConfig[];
  fallbacks: {
    [userTier: string]: {
      [modelType: string]: string;  // 降级供应商
    }
  };
}
```

### 2.2 路由配置示例

```typescript
export const ROUTE_CONFIGS: RouteConfig[] = [
  // 免费用户配置
  {
    id: 'free-text-to-video',
    userTier: UserTier.FREE,
    modelType: 'text-to-video',
    provider: 'kie',
    modelName: 'sora-2-text-to-video',  // 使用Kie的标准版
    priority: 1,
    enabled: true,
    constraints: {
      maxDuration: 5,
      maxResolution: '720p',
      dailyLimit: 3,
      features: ['basic']
    }
  },
  {
    id: 'free-image-to-video',
    userTier: UserTier.FREE,
    modelType: 'image-to-video',
    provider: 'kie',
    modelName: 'sora-2-image-to-video',
    priority: 1,
    enabled: true,
    constraints: {
      maxDuration: 5,
      maxResolution: '720p',
      dailyLimit: 2
    }
  },

  // 付费用户配置
  {
    id: 'pro-text-to-video',
    userTier: UserTier.PRO,
    modelType: 'text-to-video',
    provider: 'fal',
    modelName: 'sora-2-text-to-video-pro',  // 使用Fal的Pro版
    priority: 1,
    enabled: true,
    constraints: {
      maxDuration: 30,
      maxResolution: '1080p',
      dailyLimit: 100,
      features: ['high-quality', 'remove-watermark']
    }
  },
  {
    id: 'pro-video-to-video',
    userTier: UserTier.PRO,
    modelType: 'video-to-video',
    provider: 'fal',
    modelName: 'sora-2-video-to-video-remix',
    priority: 1,
    enabled: true,
    constraints: {
      maxDuration: 30,
      maxResolution: '1080p'
    }
  },

  // 企业用户配置
  {
    id: 'enterprise-text-to-video',
    userTier: UserTier.ENTERPRISE,
    modelType: 'text-to-video',
    provider: 'fal',
    modelName: 'sora-2-text-to-video-pro',
    priority: 1,
    enabled: true,
    constraints: {
      maxDuration: 60,
      maxResolution: '4k',
      features: ['all']
    }
  }
];

// 降级配置
export const FALLBACK_CONFIGS = {
  [UserTier.FREE]: {
    'text-to-video': 'kie',  // 免费用户只能用kie
    'image-to-video': 'kie'
  },
  [UserTier.PRO]: {
    'text-to-video': 'kie',  // Pro用户降级到kie
    'image-to-video': 'kie',
    'video-to-video': null   // 无降级选项
  }
};
```

## 3. 数据模型设计

### 3.1 供应商配置

```typescript
interface VideoProviderConfig {
  id: string;                    // 'kie' | 'fal' | 'runway' | 'pika'
  name: string;                  // 显示名称
  endpoint: string;              // API基础端点
  apiKeyEnv: string;            // 环境变量中的API密钥
  responseType: 'sync' | 'async' | 'polling' | 'webhook';
  capabilities: {
    textToVideo: boolean;
    imageToVideo: boolean;
    videoToVideo: boolean;
    watermarkRemoval: boolean;
  };
  limits: {
    maxDuration: number;         // 最大视频时长（秒）
    maxResolution: string;       // 最高分辨率
    maxFileSize: number;         // 最大文件大小（MB）
  };
}
```

### 3.2 模型配置

```typescript
interface VideoModelConfig {
  id: string;                    // 模型唯一标识
  displayName: string;           // 显示名称
  category: 'standard' | 'pro' | 'ultra';  // 模型等级
  type: 'text-to-video' | 'image-to-video' | 'video-to-video' | 'watermark-remover';
  providers: {
    [providerId: string]: {
      modelName: string;         // 供应商的模型名称
      endpoint?: string;         // 特定端点（可选）
      inputMapping: InputMapping;  // 输入参数映射
      outputMapping: OutputMapping; // 输出参数映射
    }
  };
  creditsCost: {
    base: number;               // 基础积分消耗
    perSecond?: number;         // 每秒额外积分
  };
  parameters: VideoParameters;  // 支持的参数
}
```

### 3.3 路由配置数据库表

```sql
-- 路由配置表（管理员可动态配置）
CREATE TABLE route_configs (
  id SERIAL PRIMARY KEY,
  config_id VARCHAR(100) UNIQUE NOT NULL,
  user_tier VARCHAR(50) NOT NULL,        -- free, basic, pro, enterprise
  model_type VARCHAR(50) NOT NULL,       -- text-to-video, image-to-video等
  provider_id VARCHAR(50) NOT NULL,      -- kie, fal
  model_name VARCHAR(100) NOT NULL,      -- 具体模型名称
  priority INTEGER DEFAULT 1,            -- 优先级
  enabled BOOLEAN DEFAULT true,

  -- 约束条件
  max_duration INTEGER,
  max_resolution VARCHAR(20),
  daily_limit INTEGER,
  allowed_features JSON,                 -- ['basic', 'remove-watermark']等

  -- 元数据
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by VARCHAR(255),

  -- 索引
  INDEX idx_user_tier_model_type (user_tier, model_type),
  INDEX idx_enabled (enabled),
  UNIQUE KEY unique_tier_type_priority (user_tier, model_type, priority)
);

-- 用户级别表
CREATE TABLE user_tiers (
  id SERIAL PRIMARY KEY,
  user_uuid VARCHAR(255) UNIQUE NOT NULL,
  tier VARCHAR(50) NOT NULL DEFAULT 'free',
  tier_expires_at TIMESTAMPTZ,           -- 付费等级过期时间
  daily_usage JSON,                      -- 每日使用统计
  total_usage JSON,                      -- 总使用统计
  custom_limits JSON,                    -- 自定义限制

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  FOREIGN KEY (user_uuid) REFERENCES users(uuid),
  INDEX idx_tier (tier),
  INDEX idx_expires (tier_expires_at)
);
```

### 2.3 视频参数定义

```typescript
interface VideoParameters {
  // 通用参数
  aspectRatio?: {
    options: ('portrait' | 'landscape' | 'square')[];
    default: string;
  };
  duration?: {
    options?: number[];         // 固定选项 [5, 10, 15]
    range?: [number, number];   // 范围 [1, 60]
    default: number;
  };
  quality?: {
    options: ('standard' | 'high' | 'ultra')[];
    default: string;
  };
  fps?: {
    options: number[];          // [24, 30, 60]
    default: number;
  };
  resolution?: {
    options: string[];          // ['720p', '1080p', '4k']
    default: string;
  };
  removeWatermark?: {
    available: boolean;
    default: boolean;
  };

  // 特殊参数（供应商特有）
  customParams?: Record<string, any>;
}
```

## 3. 数据库设计

### 3.1 视频请求表

```sql
CREATE TABLE video_requests (
  -- 基础信息
  id SERIAL PRIMARY KEY,
  gen_id VARCHAR(255) UNIQUE NOT NULL,  -- 生成任务唯一ID
  user_uuid VARCHAR(255) NOT NULL,

  -- 请求参数
  type VARCHAR(50) NOT NULL,            -- text-to-video, image-to-video等
  model_id VARCHAR(100) NOT NULL,
  provider_id VARCHAR(50) NOT NULL,
  prompt TEXT,

  -- 媒体输入
  source_images JSON,                   -- 输入图片URLs
  source_video JSON,                     -- 输入视频URL

  -- 视频参数
  aspect_ratio VARCHAR(20),
  duration INTEGER,                      -- 秒数
  quality VARCHAR(20),
  fps INTEGER,
  resolution VARCHAR(20),
  remove_watermark BOOLEAN DEFAULT false,
  custom_params JSON,                    -- 供应商特定参数

  -- 状态管理
  status VARCHAR(50) NOT NULL,          -- pending, processing, completed, failed
  progress INTEGER DEFAULT 0,           -- 进度百分比

  -- 结果
  result_url TEXT,                      -- 原始视频URL
  cdn_url TEXT,                         -- CDN URL
  thumbnail_url TEXT,                   -- 缩略图
  metadata JSON,                        -- 视频元数据（时长、分辨率等）

  -- 供应商信息
  provider_task_id VARCHAR(255),        -- 供应商的任务ID
  provider_response JSON,               -- 完整的供应商响应

  -- 计费
  credits_cost INTEGER NOT NULL,

  -- 时间戳
  created_at TIMESTAMPTZ DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,

  -- 错误处理
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,

  -- 索引
  INDEX idx_user_uuid (user_uuid),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_provider_task_id (provider_task_id)
);
```

### 3.2 供应商任务映射表

```sql
CREATE TABLE provider_task_mappings (
  id SERIAL PRIMARY KEY,
  gen_id VARCHAR(255) NOT NULL,
  provider_id VARCHAR(50) NOT NULL,
  provider_task_id VARCHAR(255) NOT NULL,
  provider_status VARCHAR(100),
  raw_response JSON,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  FOREIGN KEY (gen_id) REFERENCES video_requests(gen_id),
  UNIQUE KEY (provider_id, provider_task_id)
);
```

## 4. API设计

### 4.1 统一API接口

#### 4.1.1 创建视频生成任务

```typescript
POST /api/v2/video/generate

Request:
{
  "type": "text-to-video" | "image-to-video" | "video-to-video",
  "model_id": string,              // 可选，不指定则自动选择
  "provider_id": string,           // 可选，不指定则自动选择
  "prompt": string,
  "source_images": string[],       // 图生视频时使用
  "source_video": string,          // 视频转视频时使用
  "parameters": {
    "aspect_ratio": "portrait" | "landscape" | "square",
    "duration": number,             // 秒数或帧数
    "quality": "standard" | "high" | "ultra",
    "fps": number,
    "resolution": string,
    "remove_watermark": boolean,
    // 供应商特定参数
    "custom": {}
  }
}

Response:
{
  "success": boolean,
  "gen_id": string,
  "status": "pending" | "processing",
  "estimated_time": number,        // 预计完成时间（秒）
  "credits_cost": number,
  "message": string
}
```

#### 4.1.2 查询任务状态

```typescript
GET /api/v2/video/status/{gen_id}

Response:
{
  "gen_id": string,
  "status": "pending" | "processing" | "completed" | "failed",
  "progress": number,              // 0-100
  "result": {
    "video_url": string,
    "cdn_url": string,
    "thumbnail_url": string,
    "metadata": {
      "duration": number,
      "resolution": string,
      "fps": number,
      "size": number              // 文件大小（字节）
    }
  },
  "error": string,                // 错误信息
  "created_at": string,
  "completed_at": string
}
```

#### 4.1.3 去水印服务

```typescript
POST /api/v2/video/remove-watermark

Request:
{
  "video_url": string,            // 支持Sora官方链接或视频文件URL
  "provider_id": string           // 可选，默认使用kie
}

Response:
{
  "success": boolean,
  "gen_id": string,
  "result_url": string,           // 同步返回或异步处理
  "status": string
}
```

## 5. 供应商适配器实现

### 5.1 基础适配器接口

```typescript
interface VideoProviderAdapter {
  // 核心方法
  generateVideo(request: UnifiedVideoRequest): Promise<ProviderResponse>;
  checkStatus(taskId: string): Promise<TaskStatus>;
  cancelTask(taskId: string): Promise<boolean>;

  // 参数转换
  mapInputParameters(unified: UnifiedParams): ProviderSpecificParams;
  mapOutputResponse(providerResponse: any): UnifiedResponse;

  // 功能检查
  supportsFeature(feature: VideoFeature): boolean;
  validateRequest(request: UnifiedVideoRequest): ValidationResult;
}
```

### 5.2 Kie.ai适配器

```typescript
class KieAdapter implements VideoProviderAdapter {
  private modelEndpoints = {
    'text-to-video': '/sora-2-text-to-video',
    'text-to-video-pro': '/sora-2-text-to-video-pro',
    'image-to-video': '/sora-2-image-to-video',
    'image-to-video-pro': '/sora-2-image-to-video-pro',
    'watermark-remover': '/sora-watermark-remover'
  };

  mapInputParameters(unified: UnifiedParams): KieParams {
    const kieParams: any = {
      prompt: unified.prompt,
      remove_watermark: unified.removeWatermark ?? true
    };

    // 映射宽高比
    if (unified.aspectRatio) {
      kieParams.aspect_ratio = unified.aspectRatio;
    }

    // Pro版本特有参数
    if (unified.modelCategory === 'pro') {
      kieParams.n_frames = unified.duration?.toString() || '10';
      kieParams.size = unified.quality === 'high' ? 'high' : 'standard';
    }

    // 图片输入
    if (unified.sourceImages?.length > 0) {
      kieParams.image_urls = unified.sourceImages;
    }

    return kieParams;
  }

  mapOutputResponse(kieResponse: any): UnifiedResponse {
    return {
      success: true,
      resultUrls: kieResponse.resultUrls,
      taskId: kieResponse.taskId,
      status: 'completed'
    };
  }
}
```

### 5.3 Fal.ai适配器

```typescript
class FalAdapter implements VideoProviderAdapter {
  private modelEndpoints = {
    'text-to-video': '/fal-ai/sora-2/text-to-video',
    'text-to-video-pro': '/fal-ai/sora-2/text-to-video/pro',
    'image-to-video': '/fal-ai/sora-2/image-to-video',
    'image-to-video-pro': '/fal-ai/sora-2/image-to-video/pro',
    'video-to-video': '/fal-ai/sora-2/video-to-video/remix'
  };

  mapInputParameters(unified: UnifiedParams): FalParams {
    const falParams: any = {
      prompt: unified.prompt
    };

    // Fal特有的参数映射
    if (unified.aspectRatio) {
      // Fal可能使用不同的参数名或值
      falParams.aspect_ratio = this.mapAspectRatio(unified.aspectRatio);
    }

    if (unified.duration) {
      falParams.num_frames = unified.duration * unified.fps;
    }

    // Video-to-Video特有参数
    if (unified.sourceVideo) {
      falParams.video_url = unified.sourceVideo;
      falParams.strength = unified.customParams?.strength || 0.8;
    }

    return falParams;
  }

  supportsFeature(feature: VideoFeature): boolean {
    const supportedFeatures = [
      'text-to-video',
      'image-to-video',
      'video-to-video'  // Fal独有
    ];
    return supportedFeatures.includes(feature);
  }
}
```

## 6. 核心服务实现

### 6.1 请求处理时序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant API as API Gateway
    participant Auth as 认证服务
    participant Route as 路由决策服务
    participant Video as 视频生成服务
    participant Credit as 积分服务
    participant Adapter as 适配器
    participant Provider as AI供应商API
    participant DB as 数据库
    participant CDN as CDN存储

    U->>API: POST /api/v2/video/generate
    API->>Auth: 验证用户身份
    Auth->>DB: 查询用户信息和级别
    DB-->>Auth: 返回用户级别(FREE/PRO等)
    Auth-->>API: 认证成功，用户级别

    API->>Route: 请求路由决策
    Route->>DB: 查询路由配置表
    DB-->>Route: 返回匹配的路由规则
    Route->>Route: 根据用户级别选择供应商
    Route-->>Video: 返回路由决策(provider, model)

    Video->>Credit: 检查用户积分
    Credit->>DB: 查询用户积分余额
    DB-->>Credit: 返回积分余额
    Credit-->>Video: 积分充足

    Video->>DB: 创建任务记录(pending)
    DB-->>Video: 返回gen_id

    Video->>Credit: 扣除积分
    Credit->>DB: 更新积分记录

    Video->>Adapter: 调用供应商适配器
    Adapter->>Adapter: 转换请求参数
    Adapter->>Provider: 调用AI API
    Provider-->>Adapter: 返回任务ID

    Adapter-->>Video: 返回供应商任务ID
    Video->>DB: 更新任务状态(processing)

    loop 轮询或Webhook
        Provider-->>Adapter: 视频生成完成
        Adapter->>Video: 通知完成
        Video->>CDN: 上传视频到CDN
        CDN-->>Video: 返回CDN URL
        Video->>DB: 更新任务状态(completed)
    end

    Video-->>API: 返回任务信息
    API-->>U: 返回gen_id和状态
```

### 6.2 路由决策流程图

```mermaid
flowchart TD
    Start([开始]) --> GetUser[获取用户信息]
    GetUser --> CheckTier{检查用户级别}

    CheckTier -->|FREE| FreeRoute[查询免费用户路由配置]
    CheckTier -->|PRO| ProRoute[查询付费用户路由配置]
    CheckTier -->|ENTERPRISE| EntRoute[查询企业用户路由配置]

    FreeRoute --> GetConfigs[获取该级别所有路由配置]
    ProRoute --> GetConfigs
    EntRoute --> GetConfigs

    GetConfigs --> FilterType{筛选模型类型}
    FilterType --> CheckEnabled{配置是否启用?}

    CheckEnabled -->|否| NextConfig[尝试下一个配置]
    NextConfig --> CheckEnabled

    CheckEnabled -->|是| CheckConstraints{检查约束条件}

    CheckConstraints -->|不满足| NextConfig
    CheckConstraints -->|满足| CheckProvider{供应商是否可用?}

    CheckProvider -->|不可用| TryFallback[尝试降级供应商]
    CheckProvider -->|可用| Selected[选中该路由]

    TryFallback --> FallbackExists{降级配置存在?}
    FallbackExists -->|否| ReturnError[返回错误]
    FallbackExists -->|是| UseFallback[使用降级配置]

    Selected --> ReturnRoute[返回路由决策]
    UseFallback --> ReturnRoute
    ReturnError --> End([结束])
    ReturnRoute --> End
```

### 6.3 视频生成服务（支持用户级别路由）

```typescript
class VideoGenerationService {
  private adapters: Map<string, VideoProviderAdapter>;
  private routeService: RouteDecisionService;

  async generateVideo(request: VideoGenerationRequest, userId: string) {
    // 1. 获取用户级别
    const userTier = await this.getUserTier(userId);

    // 2. 根据用户级别和请求类型获取路由配置
    const routeDecision = await this.routeService.getRoute({
      userTier: userTier,
      modelType: request.type,
      requestParams: request.parameters
    });

    if (!routeDecision) {
      throw new Error(`No available route for ${userTier} user with ${request.type}`);
    }

    // 3. 应用约束条件
    const constrainedRequest = this.applyConstraints(request, routeDecision.constraints);

    // 4. 验证用户积分
    const creditsCost = this.calculateCredits(routeDecision, constrainedRequest);
    await this.validateUserCredits(userId, creditsCost);

    // 5. 创建任务记录
    const genId = await this.createVideoRequest({
      user_uuid: userId,
      user_tier: userTier,
      type: request.type,
      model_id: routeDecision.modelName,
      provider_id: routeDecision.provider,
      prompt: request.prompt,
      source_images: request.source_images,
      source_video: request.source_video,
      ...constrainedRequest.parameters,
      credits_cost: creditsCost,
      status: 'pending'
    });

    // 6. 扣除积分
    await this.deductCredits(userId, creditsCost, genId);

    // 7. 获取适配器并生成视频
    const adapter = this.adapters.get(routeDecision.provider);

    try {
      // 8. 调用供应商API
      const providerResponse = await adapter.generateVideo(constrainedRequest);

      // 9. 根据响应类型处理
      if (routeDecision.responseType === 'sync') {
        await this.handleSyncResponse(genId, providerResponse);
      } else if (routeDecision.responseType === 'async') {
        await this.handleAsyncResponse(genId, providerResponse);
      }

      return {
        success: true,
        gen_id: genId,
        status: 'processing',
        provider: routeDecision.provider,
        model: routeDecision.modelName,
        estimated_time: routeDecision.estimatedTime
      };

    } catch (error) {
      // 10. 尝试降级处理
      if (routeDecision.fallback) {
        return this.tryFallbackProvider(request, userId, routeDecision.fallback);
      }
      await this.handleGenerationError(genId, error);
      throw error;
    }
  }

  private applyConstraints(request: VideoGenerationRequest, constraints: RouteConstraints) {
    const constrained = { ...request };

    // 应用时长限制
    if (constraints.maxDuration && request.parameters.duration > constraints.maxDuration) {
      constrained.parameters.duration = constraints.maxDuration;
    }

    // 应用分辨率限制
    if (constraints.maxResolution) {
      constrained.parameters.resolution = this.limitResolution(
        request.parameters.resolution,
        constraints.maxResolution
      );
    }

    // 应用功能限制
    if (constraints.features && !constraints.features.includes('remove-watermark')) {
      constrained.parameters.remove_watermark = false;
    }

    return constrained;
  }

  private calculateCredits(route: RouteDecision, request: VideoGenerationRequest) {
    let credits = route.baseCost;

    // 根据用户级别调整积分消耗
    const tierMultiplier = {
      'free': 1.5,      // 免费用户消耗更多积分
      'basic': 1.2,
      'pro': 1.0,       // Pro用户标准价格
      'enterprise': 0.8 // 企业用户享受折扣
    };

    credits *= tierMultiplier[route.userTier] || 1.0;

    // 按时长计费
    if (request.parameters?.duration) {
      credits += route.perSecondCost * request.parameters.duration;
    }

    // 高质量加价（仅对支持的用户级别）
    if (request.parameters?.quality === 'high' && route.userTier !== 'free') {
      credits *= 1.3;
    }

    return Math.ceil(credits);
  }
}
```

### 6.4 路由决策服务

```typescript
class RouteDecisionService {
  private routeConfigs: Map<string, RouteConfig[]>;

  async getRoute(params: {
    userTier: UserTier,
    modelType: string,
    requestParams: any
  }): Promise<RouteDecision | null> {
    // 1. 从数据库获取路由配置
    const configs = await this.fetchRouteConfigs(params.userTier, params.modelType);

    // 2. 按优先级排序
    const sortedConfigs = configs.sort((a, b) => a.priority - b.priority);

    // 3. 找到第一个可用的配置
    for (const config of sortedConfigs) {
      if (!config.enabled) continue;

      // 检查日限制
      if (config.constraints?.dailyLimit) {
        const todayUsage = await this.getUserDailyUsage(params.userTier, params.modelType);
        if (todayUsage >= config.constraints.dailyLimit) {
          continue;
        }
      }

      // 检查供应商可用性
      const isAvailable = await this.checkProviderAvailability(config.provider);
      if (!isAvailable) {
        // 尝试降级
        const fallback = await this.getFallbackProvider(params.userTier, params.modelType);
        if (fallback) {
          config.provider = fallback;
        } else {
          continue;
        }
      }

      // 返回路由决策
      return {
        provider: config.provider,
        modelName: config.modelName,
        userTier: params.userTier,
        constraints: config.constraints,
        baseCost: this.getBaseCost(config),
        perSecondCost: this.getPerSecondCost(config),
        responseType: this.getResponseType(config.provider),
        estimatedTime: this.getEstimatedTime(config),
        fallback: await this.getFallbackProvider(params.userTier, params.modelType)
      };
    }

    return null;
  }

  private async fetchRouteConfigs(userTier: UserTier, modelType: string): Promise<RouteConfig[]> {
    const query = `
      SELECT * FROM route_configs
      WHERE user_tier = $1 AND model_type = $2 AND enabled = true
      ORDER BY priority ASC
    `;
    return await db.query(query, [userTier, modelType]);
  }

  private async checkProviderAvailability(providerId: string): Promise<boolean> {
    // 检查供应商健康状态
    try {
      const healthCheck = await this.providerHealthCheck(providerId);
      return healthCheck.status === 'healthy';
    } catch {
      return false;
    }
  }

  private async getUserDailyUsage(userId: string, modelType: string): Promise<number> {
    const today = new Date().toISOString().split('T')[0];
    const query = `
      SELECT COUNT(*) as usage_count
      FROM video_requests
      WHERE user_uuid = $1
        AND type = $2
        AND DATE(created_at) = $3
    `;
    const result = await db.query(query, [userId, modelType, today]);
    return result.rows[0]?.usage_count || 0;
  }
}
```

### 6.5 状态轮询时序图

```mermaid
sequenceDiagram
    participant C as 客户端
    participant API as API Gateway
    participant Task as 任务管理器
    participant DB as 数据库
    participant Adapter as 适配器
    participant Provider as AI供应商
    participant CDN as CDN

    C->>API: GET /api/v2/video/status/{gen_id}
    API->>Task: 查询任务状态

    Task->>DB: 获取任务信息
    DB-->>Task: 返回任务记录

    alt 任务未完成
        Task->>Adapter: 查询供应商任务状态
        Adapter->>Provider: 获取生成进度
        Provider-->>Adapter: 返回进度信息
        Adapter-->>Task: 更新进度

        Task->>DB: 更新任务进度
        Task-->>API: 返回进度状态
        API-->>C: 返回 {status: "processing", progress: 60}
    else 任务已完成
        Task->>CDN: 检查CDN URL
        alt CDN未处理
            Task->>CDN: 上传视频到CDN
            CDN-->>Task: 返回CDN URL
            Task->>DB: 更新CDN URL
        end

        Task-->>API: 返回完成状态
        API-->>C: 返回 {status: "completed", result: {...}}
    else 任务失败
        Task-->>API: 返回错误信息
        API-->>C: 返回 {status: "failed", error: "..."}
    end
```

## 7. 配置管理面板

### 7.1 管理员配置接口

```typescript
// 路由配置管理API
POST /api/admin/route-config
PUT /api/admin/route-config/{configId}
DELETE /api/admin/route-config/{configId}
GET /api/admin/route-config

// 请求示例：创建新的路由配置
{
  "userTier": "free",
  "modelType": "text-to-video",
  "provider": "kie",
  "modelName": "sora-2-text-to-video",
  "priority": 1,
  "enabled": true,
  "constraints": {
    "maxDuration": 5,
    "maxResolution": "720p",
    "dailyLimit": 3,
    "features": ["basic"]
  }
}
```

### 7.2 配置管理界面

```typescript
// 路由配置管理组件
interface RouteConfigManagerProps {
  userTiers: UserTier[];
  providers: ProviderConfig[];
  modelTypes: string[];
}

function RouteConfigManager({ userTiers, providers, modelTypes }: RouteConfigManagerProps) {
  const [configs, setConfigs] = useState<RouteConfig[]>([]);
  const [editingConfig, setEditingConfig] = useState<RouteConfig | null>(null);

  // 获取所有配置
  const fetchConfigs = async () => {
    const response = await fetch('/api/admin/route-config');
    const data = await response.json();
    setConfigs(data);
  };

  // 保存配置
  const saveConfig = async (config: RouteConfig) => {
    const method = config.id ? 'PUT' : 'POST';
    const url = config.id
      ? `/api/admin/route-config/${config.id}`
      : '/api/admin/route-config';

    await fetch(url, {
      method,
      body: JSON.stringify(config),
      headers: { 'Content-Type': 'application/json' }
    });

    await fetchConfigs();
    setEditingConfig(null);
  };

  return (
    <div className="route-config-manager">
      <h2>路由配置管理</h2>

      {/* 配置表格 */}
      <table className="config-table">
        <thead>
          <tr>
            <th>用户级别</th>
            <th>模型类型</th>
            <th>供应商</th>
            <th>模型名称</th>
            <th>优先级</th>
            <th>状态</th>
            <th>限制条件</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {configs.map(config => (
            <tr key={config.id}>
              <td>{config.userTier}</td>
              <td>{config.modelType}</td>
              <td>{config.provider}</td>
              <td>{config.modelName}</td>
              <td>{config.priority}</td>
              <td>
                <Switch
                  checked={config.enabled}
                  onChange={(enabled) => updateConfigStatus(config.id, enabled)}
                />
              </td>
              <td>
                <ConstraintsBadges constraints={config.constraints} />
              </td>
              <td>
                <button onClick={() => setEditingConfig(config)}>编辑</button>
                <button onClick={() => deleteConfig(config.id)}>删除</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* 配置编辑器 */}
      {editingConfig && (
        <ConfigEditor
          config={editingConfig}
          providers={providers}
          onSave={saveConfig}
          onCancel={() => setEditingConfig(null)}
        />
      )}
    </div>
  );
}
```

### 7.3 实时配置更新机制

```typescript
class ConfigurationManager {
  private configCache: Map<string, RouteConfig>;
  private configVersion: number = 0;

  // 监听配置变更
  async watchConfigChanges() {
    // 使用Redis发布订阅监听配置变更
    const redis = new Redis();

    redis.subscribe('route_config_update');

    redis.on('message', async (channel, message) => {
      if (channel === 'route_config_update') {
        const update = JSON.parse(message);
        await this.handleConfigUpdate(update);
      }
    });
  }

  // 处理配置更新
  private async handleConfigUpdate(update: ConfigUpdate) {
    switch (update.action) {
      case 'create':
      case 'update':
        this.configCache.set(update.configId, update.config);
        break;
      case 'delete':
        this.configCache.delete(update.configId);
        break;
      case 'reload':
        await this.reloadAllConfigs();
        break;
    }

    this.configVersion++;
    console.log(`Config updated to version ${this.configVersion}`);
  }

  // 获取配置（带缓存）
  async getConfig(userTier: string, modelType: string): Promise<RouteConfig | null> {
    const cacheKey = `${userTier}:${modelType}`;

    if (this.configCache.has(cacheKey)) {
      return this.configCache.get(cacheKey);
    }

    const config = await this.fetchFromDatabase(userTier, modelType);
    if (config) {
      this.configCache.set(cacheKey, config);
    }

    return config;
  }
}
```

### 7.4 监控和统计

```typescript
// 路由使用统计
interface RouteUsageStats {
  configId: string;
  userTier: string;
  provider: string;
  modelName: string;
  totalRequests: number;
  successCount: number;
  failureCount: number;
  averageLatency: number;
  totalCreditsConsumed: number;
  period: {
    start: Date;
    end: Date;
  };
}

class RouteMonitor {
  // 收集路由使用数据
  async collectStats(period: 'day' | 'week' | 'month'): Promise<RouteUsageStats[]> {
    const query = `
      SELECT
        rc.config_id,
        rc.user_tier,
        rc.provider_id,
        rc.model_name,
        COUNT(vr.id) as total_requests,
        COUNT(CASE WHEN vr.status = 'completed' THEN 1 END) as success_count,
        COUNT(CASE WHEN vr.status = 'failed' THEN 1 END) as failure_count,
        AVG(EXTRACT(EPOCH FROM (vr.completed_at - vr.created_at))) as avg_latency,
        SUM(vr.credits_cost) as total_credits
      FROM route_configs rc
      LEFT JOIN video_requests vr ON
        vr.provider_id = rc.provider_id AND
        vr.model_id = rc.model_name AND
        vr.user_tier = rc.user_tier
      WHERE vr.created_at >= NOW() - INTERVAL '1 ${period}'
      GROUP BY rc.config_id, rc.user_tier, rc.provider_id, rc.model_name
    `;

    return await db.query(query);
  }

  // 生成使用报告
  generateUsageReport(stats: RouteUsageStats[]): UsageReport {
    return {
      summary: {
        totalRequests: stats.reduce((sum, s) => sum + s.totalRequests, 0),
        successRate: this.calculateSuccessRate(stats),
        averageLatency: this.calculateAverageLatency(stats),
        totalCredits: stats.reduce((sum, s) => sum + s.totalCreditsConsumed, 0)
      },
      byUserTier: this.groupByUserTier(stats),
      byProvider: this.groupByProvider(stats),
      recommendations: this.generateRecommendations(stats)
    };
  }

  // 生成优化建议
  private generateRecommendations(stats: RouteUsageStats[]): string[] {
    const recommendations = [];

    // 检查失败率高的路由
    const highFailureRoutes = stats.filter(s =>
      s.failureCount / s.totalRequests > 0.1
    );

    if (highFailureRoutes.length > 0) {
      recommendations.push(
        `路由 ${highFailureRoutes.map(r => r.configId).join(', ')} 失败率过高，建议检查供应商状态或调整配置`
      );
    }

    // 检查延迟高的路由
    const highLatencyRoutes = stats.filter(s => s.averageLatency > 60);

    if (highLatencyRoutes.length > 0) {
      recommendations.push(
        `路由 ${highLatencyRoutes.map(r => r.configId).join(', ')} 平均延迟超过60秒，考虑切换到更快的供应商`
      );
    }

    return recommendations;
  }
}
```

## 8. 异常处理与降级策略

### 8.1 错误分类与处理

```typescript
enum VideoGenerationError {
  // 用户错误
  INSUFFICIENT_CREDITS = 'insufficient_credits',
  INVALID_INPUT = 'invalid_input',
  UNSUPPORTED_FORMAT = 'unsupported_format',
  TIER_LIMIT_EXCEEDED = 'tier_limit_exceeded',

  // 供应商错误
  PROVIDER_UNAVAILABLE = 'provider_unavailable',
  PROVIDER_QUOTA_EXCEEDED = 'provider_quota_exceeded',
  PROVIDER_TIMEOUT = 'provider_timeout',

  // 系统错误
  INTERNAL_ERROR = 'internal_error',
  CDN_UPLOAD_FAILED = 'cdn_upload_failed'
}

class ErrorHandler {
  async handleError(error: any, context: ErrorContext): Promise<ErrorResponse> {
    const errorType = this.classifyError(error);

    switch (errorType) {
      case VideoGenerationError.TIER_LIMIT_EXCEEDED:
        return {
          code: 429,
          message: '已达到今日使用限额',
          suggestion: '升级到Pro版本解锁更多使用次数'
        };

      case VideoGenerationError.PROVIDER_UNAVAILABLE:
        // 尝试降级
        const fallback = await this.tryFallback(context);
        if (fallback) {
          return {
            code: 202,
            message: '正在使用备用服务处理',
            fallbackProvider: fallback.provider
          };
        }
        break;

      case VideoGenerationError.PROVIDER_TIMEOUT:
        // 自动重试
        if (context.retryCount < 3) {
          return await this.retryWithBackoff(context);
        }
        break;
    }

    return this.defaultErrorResponse(errorType, error);
  }
}
```

### 8.2 降级策略

```typescript
class FallbackStrategy {
  // 降级决策树
  async determineFallback(
    userTier: UserTier,
    modelType: string,
    failedProvider: string
  ): Promise<FallbackOption | null> {
    // 查询降级配置
    const fallbackConfigs = await this.getFallbackConfigs(userTier, modelType);

    // 按优先级排序
    const sortedOptions = fallbackConfigs
      .filter(fc => fc.provider !== failedProvider)
      .sort((a, b) => a.priority - b.priority);

    // 检查可用性
    for (const option of sortedOptions) {
      const isAvailable = await this.checkAvailability(option.provider);
      if (isAvailable) {
        return option;
      }
    }

    return null;
  }

  // 执行降级
  async executeFallback(
    originalRequest: VideoGenerationRequest,
    fallbackOption: FallbackOption
  ): Promise<VideoGenerationResponse> {
    // 调整请求参数以适应降级供应商
    const adjustedRequest = this.adjustRequestForFallback(
      originalRequest,
      fallbackOption
    );

    // 记录降级事件
    await this.logFallbackEvent({
      originalProvider: originalRequest.provider,
      fallbackProvider: fallbackOption.provider,
      reason: fallbackOption.reason,
      timestamp: new Date()
    });

    // 执行降级请求
    return await this.videoService.generateWithProvider(
      adjustedRequest,
      fallbackOption.provider
    );
  }

  private adjustRequestForFallback(
    request: VideoGenerationRequest,
    fallback: FallbackOption
  ): VideoGenerationRequest {
    const adjusted = { ...request };

    // 降级可能需要降低质量或时长
    if (fallback.constraints) {
      if (fallback.constraints.maxDuration) {
        adjusted.parameters.duration = Math.min(
          adjusted.parameters.duration,
          fallback.constraints.maxDuration
        );
      }

      if (fallback.constraints.maxResolution) {
        adjusted.parameters.resolution = fallback.constraints.maxResolution;
      }
    }

    return adjusted;
  }
}
```

## 9. 部署架构

### 9.1 容器化部署

```yaml
# docker-compose.yml
version: '3.8'

services:
  # API服务
  api:
    build:
      context: .
      dockerfile: Dockerfile.api
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=redis://redis:6379
      - KIE_API_KEY=${KIE_API_KEY}
      - FAL_API_KEY=${FAL_API_KEY}
    depends_on:
      - postgres
      - redis
    deploy:
      replicas: 3
      restart_policy:
        condition: on-failure

  # 任务处理器
  worker:
    build:
      context: .
      dockerfile: Dockerfile.worker
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis
    deploy:
      replicas: 2

  # 数据库
  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=video_gen
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  # Redis缓存
  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"

  # Nginx负载均衡
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - api

volumes:
  postgres_data:
  redis_data:
```

### 9.2 Kubernetes部署

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: video-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: video-api
  template:
    metadata:
      labels:
        app: video-api
    spec:
      containers:
      - name: api
        image: your-registry/video-api:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
        - name: KIE_API_KEY
          valueFrom:
            secretKeyRef:
              name: api-keys
              key: kie
        - name: FAL_API_KEY
          valueFrom:
            secretKeyRef:
              name: api-keys
              key: fal
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"

---
apiVersion: v1
kind: Service
metadata:
  name: video-api-service
spec:
  selector:
    app: video-api
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
  type: LoadBalancer
```

## 10. 总结

本视频生成API系统设计提供了一个完整的多供应商视频生成解决方案，核心特点包括：

### 10.1 主要优势

1. **用户分级路由**
   - 为不同用户级别配置不同的API服务
   - 灵活的约束条件和限制管理
   - 实时配置更新无需重启服务

2. **多供应商支持**
   - 统一的适配器模式
   - 供应商故障自动降级
   - 负载均衡和成本优化

3. **完善的管理功能**
   - 可视化配置管理界面
   - 实时监控和统计
   - 自动化优化建议

4. **高可用架构**
   - 容器化部署
   - 自动扩缩容
   - 故障自动恢复

### 10.2 扩展性

系统设计预留了以下扩展点：

- 轻松添加新的AI供应商
- 支持新的视频生成模型
- 扩展用户级别和权限体系
- 集成更多的后处理功能

### 10.3 最佳实践

1. **配置管理**：使用版本控制管理路由配置
2. **监控告警**：设置关键指标监控和告警
3. **容量规划**：根据使用量预先规划资源
4. **成本优化**：定期分析使用数据优化路由策略

这个架构设计确保了系统的可扩展性、可维护性和高可用性，能够满足不同规模的视频生成需求。
      const providerStatus = await adapter.checkStatus(task.provider_task_id);

      // 更新数据库状态
      await this.updateTaskStatus(genId, {
        status: this.mapProviderStatus(providerStatus.status),
        progress: providerStatus.progress,
        result_url: providerStatus.resultUrl,
        metadata: providerStatus.metadata
      });

      // 如果完成，进行CDN转存
      if (providerStatus.status === 'completed' && providerStatus.resultUrl) {
        await this.processCompletedVideo(genId, providerStatus.resultUrl);
      }
    }

    return this.getTaskStatus(genId);
  }

  // CDN转存和后处理
  private async processCompletedVideo(genId: string, originalUrl: string) {
    try {
      // 1. 下载到CDN
      const cdnUrl = await this.uploadToCDN(originalUrl);

      // 2. 生成缩略图
      const thumbnailUrl = await this.generateThumbnail(cdnUrl);

      // 3. 获取视频元数据
      const metadata = await this.extractVideoMetadata(cdnUrl);

      // 4. 更新数据库
      await this.updateVideoRequest(genId, {
        cdn_url: cdnUrl,
        thumbnail_url: thumbnailUrl,
        metadata: metadata,
        status: 'completed',
        completed_at: new Date()
      });

    } catch (error) {
      console.error('Post-processing failed:', error);
      // 即使后处理失败，视频仍然可用
    }
  }
}
```

## 7. 配置示例

### 7.1 供应商配置

```typescript
export const VIDEO_PROVIDERS: VideoProviderConfig[] = [
  {
    id: 'kie',
    name: 'Kie.ai',
    endpoint: process.env.KIE_API_ENDPOINT,
    apiKeyEnv: 'KIE_API_KEY',
    responseType: 'sync',
    capabilities: {
      textToVideo: true,
      imageToVideo: true,
      videoToVideo: false,
      watermarkRemoval: true
    },
    limits: {
      maxDuration: 15,
      maxResolution: '1080p',
      maxFileSize: 500
    }
  },
  {
    id: 'fal',
    name: 'Fal.ai',
    endpoint: process.env.FAL_API_ENDPOINT,
    apiKeyEnv: 'FAL_API_KEY',
    responseType: 'async',
    capabilities: {
      textToVideo: true,
      imageToVideo: true,
      videoToVideo: true,
      watermarkRemoval: false
    },
    limits: {
      maxDuration: 30,
      maxResolution: '4k',
      maxFileSize: 1000
    }
  }
];
```

### 7.2 模型配置

```typescript
export const VIDEO_MODELS: VideoModelConfig[] = [
  {
    id: 'sora-2-standard',
    displayName: 'Sora 2 Standard',
    category: 'standard',
    type: 'text-to-video',
    providers: {
      'kie': {
        modelName: 'sora-2-text-to-video',
        inputMapping: { /* ... */ }
      },
      'fal': {
        modelName: 'fal-ai/sora-2/text-to-video',
        inputMapping: { /* ... */ }
      }
    },
    creditsCost: {
      base: 5,
      perSecond: 1
    },
    parameters: {
      aspectRatio: {
        options: ['portrait', 'landscape'],
        default: 'landscape'
      },
      duration: {
        options: [5, 10],
        default: 5
      },
      quality: {
        options: ['standard'],
        default: 'standard'
      },
      removeWatermark: {
        available: true,
        default: true
      }
    }
  },
  {
    id: 'sora-2-pro',
    displayName: 'Sora 2 Pro',
    category: 'pro',
    type: 'text-to-video',
    providers: {
      'kie': {
        modelName: 'sora-2-text-to-video-pro',
        inputMapping: { /* ... */ }
      },
      'fal': {
        modelName: 'fal-ai/sora-2/text-to-video/pro',
        inputMapping: { /* ... */ }
      }
    },
    creditsCost: {
      base: 10,
      perSecond: 2
    },
    parameters: {
      aspectRatio: {
        options: ['portrait', 'landscape', 'square'],
        default: 'landscape'
      },
      duration: {
        options: [10, 15],
        default: 10
      },
      quality: {
        options: ['standard', 'high'],
        default: 'high'
      },
      removeWatermark: {
        available: true,
        default: true
      }
    }
  },
  {
    id: 'sora-2-v2v',
    displayName: 'Sora 2 Video Remix',
    category: 'pro',
    type: 'video-to-video',
    providers: {
      'fal': {
        modelName: 'fal-ai/sora-2/video-to-video/remix',
        inputMapping: { /* ... */ }
      }
    },
    creditsCost: {
      base: 15,
      perSecond: 2
    },
    parameters: {
      aspectRatio: {
        options: ['portrait', 'landscape', 'square'],
        default: 'landscape'
      },
      quality: {
        options: ['standard', 'high'],
        default: 'high'
      },
      customParams: {
        strength: {
          range: [0.1, 1.0],
          default: 0.8
        }
      }
    }
  }
];
```

## 8. 错误处理和重试机制

### 8.1 错误分类

```typescript
enum VideoGenerationError {
  // 用户错误
  INSUFFICIENT_CREDITS = 'insufficient_credits',
  INVALID_INPUT = 'invalid_input',
  UNSUPPORTED_FORMAT = 'unsupported_format',

  // 供应商错误
  PROVIDER_UNAVAILABLE = 'provider_unavailable',
  PROVIDER_QUOTA_EXCEEDED = 'provider_quota_exceeded',
  PROVIDER_TIMEOUT = 'provider_timeout',

  // 系统错误
  INTERNAL_ERROR = 'internal_error',
  CDN_UPLOAD_FAILED = 'cdn_upload_failed'
}
```

### 8.2 重试策略

```typescript
class RetryStrategy {
  async executeWithRetry<T>(
    operation: () => Promise<T>,
    options: {
      maxRetries: number;
      backoffMs: number;
      shouldRetry: (error: any) => boolean;
    }
  ): Promise<T> {
    let lastError;

    for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;

        if (!options.shouldRetry(error) || attempt === options.maxRetries) {
          throw error;
        }

        const delay = options.backoffMs * Math.pow(2, attempt);
        await this.sleep(delay);
      }
    }

    throw lastError;
  }

  // 判断是否应该重试
  shouldRetryVideoGeneration(error: any): boolean {
    const retryableErrors = [
      VideoGenerationError.PROVIDER_UNAVAILABLE,
      VideoGenerationError.PROVIDER_TIMEOUT,
      'ECONNRESET',
      'ETIMEDOUT'
    ];

    return retryableErrors.some(e =>
      error.message?.includes(e) || error.code === e
    );
  }
}
```

## 9. 监控和日志

### 9.1 性能监控

```typescript
interface VideoMetrics {
  // 任务指标
  totalTasks: number;
  successRate: number;
  averageCompletionTime: number;

  // 供应商指标
  providerUsage: {
    [providerId: string]: {
      requests: number;
      successes: number;
      failures: number;
      averageLatency: number;
    }
  };

  // 积分指标
  totalCreditsConsumed: number;
  averageCreditsPerTask: number;
}
```

### 9.2 日志记录

```typescript
class VideoLogger {
  logTaskCreation(genId: string, request: any) {
    console.log(`[VIDEO_TASK_CREATED] gen_id: ${genId}`, {
      type: request.type,
      model: request.model_id,
      provider: request.provider_id,
      timestamp: new Date().toISOString()
    });
  }

  logProviderCall(genId: string, provider: string, request: any) {
    console.log(`[PROVIDER_CALL] gen_id: ${genId}, provider: ${provider}`, {
      request: this.sanitizeRequest(request),
      timestamp: new Date().toISOString()
    });
  }

  logTaskCompletion(genId: string, result: any) {
    console.log(`[TASK_COMPLETED] gen_id: ${genId}`, {
      duration: result.duration,
      credits_used: result.credits_cost,
      result_url: result.cdn_url,
      timestamp: new Date().toISOString()
    });
  }

  logError(genId: string, error: any) {
    console.error(`[TASK_ERROR] gen_id: ${genId}`, {
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
  }
}
```

## 10. 前端集成示例

### 10.1 React Hook

```typescript
// useVideoGeneration.ts
export function useVideoGeneration() {
  const [status, setStatus] = useState<TaskStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<VideoResult | null>(null);

  const generateVideo = async (params: VideoGenerationParams) => {
    setStatus('generating');

    try {
      // 1. 创建任务
      const response = await fetch('/api/v2/video/generate', {
        method: 'POST',
        body: JSON.stringify(params)
      });

      const { gen_id } = await response.json();

      // 2. 轮询状态
      const pollInterval = setInterval(async () => {
        const statusResponse = await fetch(`/api/v2/video/status/${gen_id}`);
        const statusData = await statusResponse.json();

        setProgress(statusData.progress);
        setStatus(statusData.status);

        if (statusData.status === 'completed') {
          clearInterval(pollInterval);
          setResult(statusData.result);
        } else if (statusData.status === 'failed') {
          clearInterval(pollInterval);
          throw new Error(statusData.error);
        }
      }, 2000);

    } catch (error) {
      setStatus('failed');
      console.error('Video generation failed:', error);
    }
  };

  return {
    generateVideo,
    status,
    progress,
    result
  };
}
```

### 10.2 使用示例

```tsx
function VideoGenerator() {
  const { generateVideo, status, progress, result } = useVideoGeneration();

  const handleGenerate = () => {
    generateVideo({
      type: 'text-to-video',
      prompt: 'A beautiful sunset over the ocean',
      parameters: {
        aspect_ratio: 'landscape',
        duration: 10,
        quality: 'high',
        remove_watermark: true
      }
    });
  };

  return (
    <div>
      <button onClick={handleGenerate}>生成视频</button>

      {status === 'generating' && (
        <div>
          <p>生成中... {progress}%</p>
          <ProgressBar value={progress} />
        </div>
      )}

      {result && (
        <video src={result.cdn_url} controls />
      )}
    </div>
  );
}
```

## 11. 部署和环境配置

### 11.1 环境变量

```env
# 供应商API配置
KIE_API_KEY=your_kie_api_key
KIE_API_ENDPOINT=https://api.kie.ai

FAL_API_KEY=your_fal_api_key
FAL_API_ENDPOINT=https://fal.ai/api

# 数据库配置
DATABASE_URL=postgresql://user:password@localhost:5432/video_gen

# CDN配置
CDN_BUCKET=your-cdn-bucket
CDN_ENDPOINT=https://cdn.yourdomain.com

# Redis配置（用于任务队列）
REDIS_URL=redis://localhost:6379

# 应用配置
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NODE_ENV=production
```

### 11.2 Docker部署

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

### 11.3 Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/video_gen
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=video_gen
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

## 12. 总结

本视频生成API系统设计提供了：

1. **统一接口**：屏蔽不同供应商的API差异
2. **灵活扩展**：易于添加新的供应商和模型
3. **智能路由**：根据功能需求自动选择最佳供应商
4. **完整监控**：任务追踪、错误处理、性能监控
5. **成本优化**：灵活的计费策略和负载均衡

系统架构保证了高可用性、可扩展性和良好的用户体验，同时为未来添加更多视频AI供应商预留了扩展空间。