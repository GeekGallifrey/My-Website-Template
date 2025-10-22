# AI Content Generator 组件 PRD 文档

## 文档信息
- **组件名称**: ResponsiveImageGenerator (升级为多模态内容生成器)
- **版本**: V3.0 (图片+视频支持)
- **路径**: `/app/[locale]/(default)/ai-generator/page.tsx`
- **主组件**: `/components/ai-generator/ResponsiveImageGenerator.tsx`
- **最后更新**: 2025-10-22

---

## 一、产品概述

### 1.1 产品定位
AI Content Generator 是一个企业级的多模态 AI 内容生成平台,支持**图片生成**和**视频生成**两大核心功能。集成多个主流 AI 模型,提供丰富的参数配置,满足从个人创作到企业级批量生成的多样化需求。

### 1.2 核心价值
- **多模态支持**: 统一界面生成图片和视频内容
- **响应式设计**: 提供移动端和桌面端两种完全不同的交互体验
- **多模型支持**: 集成 10+ 种主流 AI 图片/视频生成模型
- **批量生成**: 支持一次性生成多个内容(1-10个)
- **精细控制**: 视频画质、时长、帧率、运动控制等高级参数
- **流式生成**: 实时显示生成进度和状态
- **参考输入**: 支持上传参考图像/视频进行风格迁移
- **积分系统**: 完整的用户积分管理和消费流程

### 1.3 新增核心功能 (V3.0)

#### 1.3.1 模态切换
```typescript
enum ContentMode {
  IMAGE = 'image',  // 图片生成模式
  VIDEO = 'video'   // 视频生成模式
}
```

#### 1.3.2 批量生成
- 支持一次生成 1-10 个内容
- 并行处理,提高效率
- 实时显示每个任务的进度
- 批量下载功能

#### 1.3.3 视频参数
```typescript
interface VideoGenerationParams {
  duration: number;        // 视频时长(秒): 2-10s
  resolution: string;      // 画质: '720p' | '1080p' | '4K'
  fps: number;            // 帧率: 24 | 30 | 60
  motionStrength?: number; // 运动强度: 0-100
  cameraMotion?: {        // 相机运动
    type: 'static' | 'pan' | 'zoom' | 'dolly';
    intensity: number;    // 0-100
  };
  loop?: boolean;         // 是否循环
}
```

### 1.4 技术栈
- **前端框架**: Next.js 14 (App Router)
- **UI 库**: React 18 + TypeScript
- **组件库**: Shadcn/ui + Tailwind CSS
- **状态管理**: React Hooks + Context API + Zustand(新增)
- **国际化**: next-intl
- **认证**: NextAuth.js
- **实时通信**: Server-Sent Events (SSE) + WebSocket(新增)
- **视频处理**: FFmpeg.wasm(客户端处理)

---

## 二、系统架构

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        页面容器层                                 │
│            /app/[locale]/(default)/ai-generator/page.tsx         │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │             ResponsiveImageGenerator (V3.0)               │  │
│  │                                                            │  │
│  │  ┌────────────────┐              ┌──────────────────┐   │  │
│  │  │  MobileLayout  │              │  DesktopLayout   │   │  │
│  │  │  (Tab 模式)     │              │  (分栏模式)       │   │  │
│  │  │                │              │                  │   │  │
│  │  │ ┌──────────┐   │              │ ┌──────────────┐│   │  │
│  │  │ │Mode Switch│  │              │ │Mode Switch   ││   │  │
│  │  │ │[IMG][VID]│   │              │ │[IMAGE][VIDEO]││   │  │
│  │  │ └──────────┘   │              │ └──────────────┘│   │  │
│  │  └────────────────┘              └──────────────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        ↓                 ↓                  ↓
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Parameter    │  │ ContentDisplay│  │ Generator     │
│ Panel        │  │ Panel         │  │ Layout        │
│              │  │               │  │               │
│ - Mode Switch│  │ - Image View  │  │               │
│ - Model Select│ │ - Video Player│  │               │
│ - Batch Count│  │ - Grid View   │  │               │
│ - Video Params│ │               │  │               │
└──────────────┘  └──────────────┘  └──────────────┘
        │                 │                  │
        └─────────────────┼──────────────────┘
                          ↓
                ┌──────────────────┐
                │ useContentGeneration │
                │       Hook           │
                │                      │
                │ - Image Generation   │
                │ - Video Generation   │
                │ - Batch Processing   │
                └──────────────────┘
                          │
                          ↓
                ┌──────────────────┐
                │  API Layer       │
                │ /api/v3/content- │
                │  generator       │
                │                  │
                │ - Image Endpoint │
                │ - Video Endpoint │
                │ - Batch Endpoint │
                └──────────────────┘
```

### 2.2 组件层级关系 (V3.0)

```
ResponsiveImageGenerator (根组件)
├── MobileLayout (移动端布局)
│   ├── Tabs (标签页容器)
│   │   ├── TabsContent[input] (输入参数页)
│   │   │   └── ParameterPanel (参数面板)
│   │   │       ├── ModeSelector (模态选择器) [NEW]
│   │   │       ├── ModelSelector (模型选择器)
│   │   │       ├── BatchCountSelector (批量数量) [NEW]
│   │   │       ├── ImageUpload (图片/视频上传)
│   │   │       ├── PromptInput (提示词输入)
│   │   │       ├── StyleSelector (风格选择)
│   │   │       ├── AspectRatioSelector (比例选择)
│   │   │       ├── VideoParametersPanel (视频参数) [NEW]
│   │   │       │   ├── DurationSlider (时长选择)
│   │   │       │   ├── ResolutionSelector (画质选择)
│   │   │       │   ├── FPSSelector (帧率选择)
│   │   │       │   └── AdvancedVideoParams (高级参数)
│   │   │       └── GenerateButton (生成按钮)
│   │   └── TabsContent[results] (结果展示页)
│   │       └── ContentDisplayPanel (内容展示面板)
│   │           ├── GridView (网格视图 - 批量结果) [NEW]
│   │           ├── ImageViewer (图片查看器)
│   │           └── VideoPlayer (视频播放器) [NEW]
│   └── CreditsInsufficientModal (积分不足弹窗)
│
└── DesktopLayout (桌面端布局)
    ├── ContentGeneratorLayout (主布局容器)
    │   ├── ResizablePanelGroup (可调整分栏)
    │   │   ├── ResizablePanel[left]
    │   │   │   └── ParameterPanel (同上)
    │   │   ├── ResizableHandle (拖动条)
    │   │   └── ResizablePanel[right]
    │   │       └── ContentDisplayPanel (同上)
    │   └── CreditsInsufficientModal
    └── Error Display (错误提示)
```

### 2.3 数据流向 (V3.0 扩展)

```
User Input (用户输入)
    ↓
[NEW] Mode Selection (选择图片/视频模式)
    ↓
ParameterPanel (收集参数)
    ├─ 基础参数: Prompt, Model, Style
    ├─ 批量参数: Count (1-10) [NEW]
    └─ 视频参数: Duration, Resolution, FPS [NEW]
    ↓
ResponsiveImageGenerator (处理生成请求)
    ↓
useContentGenerationV3 Hook (状态管理)
    ├─ Batch Queue Management [NEW]
    ├─ Progress Tracking (per task) [NEW]
    └─ Result Aggregation [NEW]
    ↓
/api/v3/content-generator (后端API)
    ├─ Route: /api/v3/content-generator/image
    ├─ Route: /api/v3/content-generator/video [NEW]
    └─ Route: /api/v3/content-generator/batch [NEW]
    ↓
GenerationService (生成服务)
    ├─→ Image Models (图片模型)
    │   ├─→ GPT-4o-image (流式响应)
    │   │   └─→ SSE Stream → 实时更新UI
    │   │
    │   └─→ Other Models (Webhook)
    │       └─→ Polling → 定期查询状态
    │
    └─→ Video Models (视频模型) [NEW]
        ├─→ Runway Gen-3 Alpha
        ├─→ Kling AI 1.6
        ├─→ Luma Dream Machine
        ├─→ Pika Labs 1.5
        └─→ Minimax Video-01
            └─→ Webhook + Long Polling (视频生成耗时更长)
    ↓
ContentDisplayPanel (展示结果)
    ├─ Single View (单个结果)
    ├─ Grid View (批量结果) [NEW]
    └─ Video Player (视频播放) [NEW]
```

---

## 三、前端设计

### 3.1 响应式布局策略 (保持不变)

#### 3.1.1 移动端设计 (< 768px)
**设计理念**: 全屏沉浸式体验 + Tab 切换

**特点**:
1. **全屏占用**: 利用整个屏幕空间
2. **Tab 导航**: 在"设置"和"结果"之间切换
3. **自动切换**: 生成完成后自动跳转到结果页
4. **触摸优化**: 所有按钮和交互针对触摸屏优化

#### 3.1.2 桌面端设计 (≥ 768px)
**设计理念**: 分栏式专业工作台

**特点**:
1. **可调整分栏**: 用户可拖动调整左右比例
2. **实时预览**: 参数调整和结果展示同屏
3. **专业布局**: 类似设计软件的工作区域
4. **优雅交互**: 流畅的悬停效果和过渡动画

### 3.2 新增组件详细设计

#### 3.2.1 ModeSelector (模态选择器) [NEW]
**位置**: ParameterPanel 顶部

**UI 设计**:
```jsx
<div className="mode-selector">
  <SegmentedControl
    value={mode}
    onChange={setMode}
    options={[
      {
        value: 'image',
        label: 'Image',
        icon: <ImageIcon />,
        description: 'Generate static images'
      },
      {
        value: 'video',
        label: 'Video',
        icon: <VideoIcon />,
        description: 'Generate short videos'
      }
    ]}
  />
</div>
```

**交互**:
- 点击切换模式
- 切换时自动调整可用模型列表
- 切换时显示/隐藏对应的参数面板
- 保存用户上次选择的模式

**样式**:
```css
.mode-selector {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.mode-option {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  transition: all 0.3s;
}

.mode-option.active {
  background: white;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}
```

#### 3.2.2 BatchCountSelector (批量生成数量选择器) [NEW]
**位置**: ParameterPanel 中,模型选择器下方

**UI 设计**:
```jsx
<div className="batch-count-selector">
  <label>
    Generation Count
    <Badge variant="secondary">Pro Feature</Badge>
  </label>

  <Slider
    min={1}
    max={10}
    step={1}
    value={[batchCount]}
    onValueChange={([value]) => setBatchCount(value)}
    className="batch-slider"
  />

  <div className="count-display">
    <span className="count-number">{batchCount}</span>
    <span className="count-label">
      {batchCount === 1 ? 'item' : 'items'}
    </span>
  </div>

  <div className="credits-preview">
    <CreditIcon />
    <span>Total: {batchCount * modelCost} credits</span>
  </div>
</div>
```

**特性**:
- 滑块控制数量(1-10)
- 实时显示总积分消耗
- 免费用户限制为 1,付费用户可选 1-10
- 批量生成时显示进度: "3/5 completed"

**积分计算**:
```typescript
const totalCredits = batchCount * modelCredits + (uploadedImages.length * 2);
```

#### 3.2.3 VideoParametersPanel (视频参数面板) [NEW]
**位置**: ParameterPanel 中,仅在 video 模式显示

**UI 设计**:
```jsx
<Card className="video-params-panel">
  <CardHeader>
    <CardTitle>Video Parameters</CardTitle>
  </CardHeader>

  <CardContent className="space-y-6">
    {/* 1. 时长选择 */}
    <div className="param-group">
      <Label>Duration</Label>
      <Slider
        min={2}
        max={10}
        step={1}
        value={[duration]}
        onValueChange={([v]) => setDuration(v)}
      />
      <div className="value-display">{duration} seconds</div>
    </div>

    {/* 2. 画质选择 */}
    <div className="param-group">
      <Label>Resolution</Label>
      <RadioGroup value={resolution} onValueChange={setResolution}>
        <RadioItem value="720p">
          <VideoIcon />
          <div>
            <div>720p HD</div>
            <div className="text-xs text-muted-foreground">
              Fast generation, standard quality
            </div>
          </div>
          <Badge>3 credits</Badge>
        </RadioItem>

        <RadioItem value="1080p">
          <VideoIcon />
          <div>
            <div>1080p Full HD</div>
            <div className="text-xs text-muted-foreground">
              Balanced quality and speed
            </div>
          </div>
          <Badge>5 credits</Badge>
        </RadioItem>

        <RadioItem value="4K">
          <VideoIcon />
          <div>
            <div>4K Ultra HD</div>
            <div className="text-xs text-muted-foreground">
              Premium quality, slower generation
            </div>
          </div>
          <Badge variant="premium">10 credits</Badge>
        </RadioItem>
      </RadioGroup>
    </div>

    {/* 3. 帧率选择 */}
    <div className="param-group">
      <Label>Frame Rate (FPS)</Label>
      <Select value={fps.toString()} onValueChange={(v) => setFps(Number(v))}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="24">24 fps (Cinematic)</SelectItem>
          <SelectItem value="30">30 fps (Standard)</SelectItem>
          <SelectItem value="60">60 fps (Smooth)</SelectItem>
        </SelectContent>
      </Select>
    </div>

    {/* 4. 高级参数 (可折叠) */}
    <Collapsible>
      <CollapsibleTrigger>
        <ChevronDown className="icon" />
        Advanced Parameters
      </CollapsibleTrigger>

      <CollapsibleContent className="space-y-4">
        {/* 运动强度 */}
        <div className="param-group">
          <Label>Motion Strength</Label>
          <Slider
            min={0}
            max={100}
            value={[motionStrength]}
            onValueChange={([v]) => setMotionStrength(v)}
          />
          <div className="value-display">{motionStrength}%</div>
        </div>

        {/* 相机运动 */}
        <div className="param-group">
          <Label>Camera Motion</Label>
          <Select value={cameraMotion} onValueChange={setCameraMotion}>
            <SelectItem value="static">Static (No movement)</SelectItem>
            <SelectItem value="pan">Pan (Horizontal)</SelectItem>
            <SelectItem value="zoom">Zoom (In/Out)</SelectItem>
            <SelectItem value="dolly">Dolly (Forward/Back)</SelectItem>
          </Select>
        </div>

        {/* 循环 */}
        <div className="param-group">
          <Label>Loop Video</Label>
          <Switch checked={loop} onCheckedChange={setLoop} />
          <span className="text-xs text-muted-foreground">
            Make video seamlessly loop
          </span>
        </div>
      </CollapsibleContent>
    </Collapsible>
  </CardContent>
</Card>
```

**参数验证**:
```typescript
function validateVideoParams(params: VideoGenerationParams): void {
  // 时长限制
  if (params.duration < 2 || params.duration > 10) {
    throw new Error('Duration must be between 2-10 seconds');
  }

  // 画质限制
  if (!['720p', '1080p', '4K'].includes(params.resolution)) {
    throw new Error('Invalid resolution');
  }

  // 帧率限制
  if (![24, 30, 60].includes(params.fps)) {
    throw new Error('Invalid FPS');
  }

  // 积分检查
  const requiredCredits = calculateVideoCredits(params);
  if (userCredits < requiredCredits) {
    throw new InsufficientCreditsError(requiredCredits, userCredits);
  }
}
```

#### 3.2.4 ContentDisplayPanel (内容展示面板 - 升级) [NEW]
**位置**: 移动端 Tab 页 / 桌面端右侧面板

**功能模块**:

##### 1. 视图切换
```jsx
<div className="view-switcher">
  <Button
    variant={view === 'grid' ? 'default' : 'ghost'}
    onClick={() => setView('grid')}
  >
    <GridIcon /> Grid
  </Button>
  <Button
    variant={view === 'single' ? 'default' : 'ghost'}
    onClick={() => setView('single')}
  >
    <SingleIcon /> Single
  </Button>
</div>
```

##### 2. 网格视图 (批量结果)
```jsx
<div className="grid-view">
  {generatedContent.map((item, index) => (
    <Card key={item.id} className="content-card">
      {/* 缩略图/预览 */}
      <div className="thumbnail" onClick={() => openPreview(item)}>
        {item.type === 'image' ? (
          <img src={item.url} alt={item.prompt} />
        ) : (
          <video src={item.url} poster={item.thumbnailUrl} />
        )}

        {/* 状态徽章 */}
        {item.status === 'processing' && (
          <Badge className="status-badge processing">
            <Loader2 className="animate-spin" />
            Processing... {item.progress}%
          </Badge>
        )}

        {item.status === 'completed' && (
          <Badge className="status-badge completed">
            <CheckCircle /> Completed
          </Badge>
        )}

        {item.type === 'video' && (
          <Badge className="duration-badge">
            {item.duration}s
          </Badge>
        )}
      </div>

      {/* 操作按钮 */}
      <div className="actions">
        <Button size="icon" onClick={() => handleDownload(item)}>
          <Download />
        </Button>
        <Button size="icon" onClick={() => handleShare(item)}>
          <Share />
        </Button>
        <Button size="icon" onClick={() => openPreview(item)}>
          <Maximize />
        </Button>
      </div>
    </Card>
  ))}
</div>
```

##### 3. 视频播放器
```jsx
<div className="video-player-container">
  <video
    ref={videoRef}
    src={currentVideo.url}
    controls
    autoPlay={false}
    loop={currentVideo.loop}
    className="video-player"
  >
    <source src={currentVideo.url} type="video/mp4" />
    Your browser does not support the video tag.
  </video>

  {/* 视频信息 */}
  <div className="video-info">
    <div className="info-row">
      <span className="label">Resolution:</span>
      <span className="value">{currentVideo.resolution}</span>
    </div>
    <div className="info-row">
      <span className="label">Duration:</span>
      <span className="value">{currentVideo.duration}s</span>
    </div>
    <div className="info-row">
      <span className="label">FPS:</span>
      <span className="value">{currentVideo.fps}</span>
    </div>
    <div className="info-row">
      <span className="label">Size:</span>
      <span className="value">{formatBytes(currentVideo.fileSize)}</span>
    </div>
  </div>

  {/* 视频控制 */}
  <div className="video-controls">
    <Button onClick={handlePlayPause}>
      {isPlaying ? <Pause /> : <Play />}
    </Button>

    <input
      type="range"
      min="0"
      max={duration}
      value={currentTime}
      onChange={handleSeek}
      className="seek-bar"
    />

    <div className="time-display">
      {formatTime(currentTime)} / {formatTime(duration)}
    </div>

    <Button onClick={handleMute}>
      {isMuted ? <VolumeX /> : <Volume2 />}
    </Button>

    <Button onClick={handleFullscreen}>
      <Fullscreen />
    </Button>
  </div>
</div>
```

##### 4. 批量下载
```jsx
<Button onClick={handleBatchDownload}>
  <Download />
  Download All ({selectedItems.length})
</Button>

// 实现
async function handleBatchDownload() {
  const zip = new JSZip();

  for (const item of selectedItems) {
    const response = await fetch(item.url);
    const blob = await response.blob();
    const filename = `${item.type}_${item.id}.${item.type === 'image' ? 'png' : 'mp4'}`;
    zip.file(filename, blob);
  }

  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, `ai_content_${Date.now()}.zip`);
}
```

### 3.3 更新的 ParameterPanel (V3.0)

**完整结构**:
```jsx
<div className="parameter-panel">
  {/* 1. 模态选择器 (NEW) */}
  <ModeSelector
    value={mode}
    onChange={(newMode) => {
      setMode(newMode);
      // 重置模型选择
      setSelectedModel(getDefaultModelForMode(newMode));
    }}
  />

  {/* 2. 模型选择器 */}
  <ModelSelector
    mode={mode}
    value={selectedModel}
    onChange={setSelectedModel}
    models={getAvailableModels(mode)}
  />

  {/* 3. 批量数量选择 (NEW) */}
  {canUseBatchGeneration && (
    <BatchCountSelector
      value={batchCount}
      onChange={setBatchCount}
      max={userTier === 'pro' ? 10 : 1}
    />
  )}

  {/* 4. 图片/视频上传 */}
  {selectedModel.supportsInput && (
    <ContentUpload
      mode={mode}
      accept={mode === 'image' ? 'image/*' : 'video/*'}
      maxFiles={selectedModel.maxInputFiles}
      onUpload={handleUpload}
    />
  )}

  {/* 5. Prompt 输入 */}
  <PromptInput
    value={prompt}
    onChange={setPrompt}
    placeholder={
      mode === 'image'
        ? 'Describe the image you want to create...'
        : 'Describe the video scene you want to generate...'
    }
    maxLength={2000}
  />

  {/* 6. 风格选择 */}
  {mode === 'image' && selectedModel.supportsStyle && (
    <StyleSelector
      value={selectedStyle}
      onChange={setSelectedStyle}
      styles={imageStyles}
    />
  )}

  {/* 7. 比例选择 (图片) */}
  {mode === 'image' && (
    <AspectRatioSelector
      value={selectedRatio}
      onChange={setSelectedRatio}
      selectedModel={selectedModel}
    />
  )}

  {/* 8. 视频参数面板 (NEW) */}
  {mode === 'video' && (
    <VideoParametersPanel
      duration={videoDuration}
      resolution={videoResolution}
      fps={videoFPS}
      motionStrength={motionStrength}
      cameraMotion={cameraMotion}
      loop={videoLoop}
      onDurationChange={setVideoDuration}
      onResolutionChange={setVideoResolution}
      onFPSChange={setVideoFPS}
      onMotionStrengthChange={setMotionStrength}
      onCameraMotionChange={setCameraMotion}
      onLoopChange={setVideoLoop}
    />
  )}

  {/* 9. 生成按钮区域 */}
  <GenerateButtonSection
    mode={mode}
    batchCount={batchCount}
    requiredCredits={calculateTotalCredits()}
    availableCredits={userCredits}
    isGenerating={isGenerating}
    onGenerate={handleGenerate}
  />
</div>
```

### 3.4 状态管理 (V3.0 扩展)

#### 3.4.1 全局状态 (使用 Zustand)
```typescript
import { create } from 'zustand';

interface ContentGenerationStore {
  // 模态
  mode: 'image' | 'video';
  setMode: (mode: 'image' | 'video') => void;

  // 批量生成
  batchCount: number;
  setBatchCount: (count: number) => void;

  // 视频参数
  videoParams: VideoGenerationParams;
  updateVideoParams: (params: Partial<VideoGenerationParams>) => void;

  // 生成队列
  generationQueue: GenerationTask[];
  addToQueue: (task: GenerationTask) => void;
  removeFromQueue: (taskId: string) => void;
  updateTaskProgress: (taskId: string, progress: number) => void;

  // 结果管理
  generatedContent: GeneratedContent[];
  addGeneratedContent: (content: GeneratedContent) => void;
  removeContent: (contentId: string) => void;
}

export const useContentStore = create<ContentGenerationStore>((set) => ({
  mode: 'image',
  setMode: (mode) => set({ mode }),

  batchCount: 1,
  setBatchCount: (batchCount) => set({ batchCount }),

  videoParams: {
    duration: 5,
    resolution: '1080p',
    fps: 30,
    motionStrength: 50,
    cameraMotion: { type: 'static', intensity: 0 },
    loop: false
  },
  updateVideoParams: (params) => set((state) => ({
    videoParams: { ...state.videoParams, ...params }
  })),

  generationQueue: [],
  addToQueue: (task) => set((state) => ({
    generationQueue: [...state.generationQueue, task]
  })),
  removeFromQueue: (taskId) => set((state) => ({
    generationQueue: state.generationQueue.filter(t => t.id !== taskId)
  })),
  updateTaskProgress: (taskId, progress) => set((state) => ({
    generationQueue: state.generationQueue.map(t =>
      t.id === taskId ? { ...t, progress } : t
    )
  })),

  generatedContent: [],
  addGeneratedContent: (content) => set((state) => ({
    generatedContent: [content, ...state.generatedContent]
  })),
  removeContent: (contentId) => set((state) => ({
    generatedContent: state.generatedContent.filter(c => c.id !== contentId)
  }))
}));
```

#### 3.4.2 批量生成 Hook
```typescript
export function useBatchGeneration() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [tasks, setTasks] = useState<BatchTask[]>([]);

  const generateBatch = useCallback(async (
    params: GenerationRequest,
    count: number
  ) => {
    setIsProcessing(true);

    // 创建任务列表
    const batchTasks: BatchTask[] = Array.from({ length: count }, (_, i) => ({
      id: `task_${Date.now()}_${i}`,
      index: i,
      status: 'pending',
      progress: 0,
      params
    }));

    setTasks(batchTasks);

    // 并行处理(限制并发数为 3)
    const results = await parallelWithLimit(
      batchTasks.map(task => async () => {
        try {
          // 更新状态为处理中
          setTasks(prev => prev.map(t =>
            t.id === task.id ? { ...t, status: 'processing' } : t
          ));

          // 调用生成 API
          const result = await generateSingle(task.params, (progress) => {
            // 更新进度
            setTasks(prev => prev.map(t =>
              t.id === task.id ? { ...t, progress } : t
            ));
          });

          // 更新状态为完成
          setTasks(prev => prev.map(t =>
            t.id === task.id
              ? { ...t, status: 'completed', result }
              : t
          ));

          return result;
        } catch (error) {
          // 更新状态为失败
          setTasks(prev => prev.map(t =>
            t.id === task.id
              ? { ...t, status: 'failed', error: error.message }
              : t
          ));

          throw error;
        }
      }),
      3 // 最多同时处理 3 个
    );

    setIsProcessing(false);
    return results;
  }, []);

  return {
    isProcessing,
    tasks,
    generateBatch
  };
}
```

---

## 四、模型配置详解 (V3.0 扩展)

### 4.1 图片生成模型

#### Model 1: GPT-4o-image (OpenAI)
```typescript
{
  id: 'gpt-4o-image',
  name: 'GPT 4o Image',
  provider: 'openai',
  type: 'image',
  description: 'Advanced AI with superior understanding',
  icon: '/imgs/icons/gpt-icon.png',

  creditsCost: 3,

  supportsImageInput: true,
  maxImages: 2,
  supportsStyle: true,
  supportsStreaming: true,
  supportsBatch: true, // [NEW]

  supportedRatios: ['1:1', '3:2', '2:3'],
  defaultRatio: '1:1',

  generationParams: {
    model: 'dall-e-3',
    quality: 'standard',
    size: '1024x1024'
  }
}
```

#### Model 2: Flux Kontext Pro
```typescript
{
  id: 'flux-kontext-pro',
  name: 'Flux Kontext Pro',
  provider: 'replicate',
  type: 'image',
  description: 'Professional quality with context awareness',
  icon: '/imgs/icons/flux-icon.png',

  creditsCost: 3,

  supportsImageInput: true,
  maxImages: 1,
  supportsStyle: true,
  supportsStreaming: false,
  supportsBatch: true,

  supportedRatios: ['match_input_image', '1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3'],
  defaultRatio: 'match_input_image',

  replicateModel: 'kontext-tech/flux-kontext-pro',
  generationParams: {
    num_outputs: 1,
    guidance_scale: 3.5,
    num_inference_steps: 28,
    safety_tolerance: 2
  }
}
```

#### Model 3-6: (保持原有的 Google Imagen 4, Minimax Image01 等)

### 4.2 视频生成模型 [NEW]

#### Model 7: Runway Gen-3 Alpha
```typescript
{
  id: 'runway-gen3-alpha',
  name: 'Runway Gen-3 Alpha',
  provider: 'runway',
  type: 'video',
  description: 'Next-gen video generation with stunning realism',
  icon: '/imgs/icons/runway-icon.png',

  creditsCost: {
    base: 10,
    per_second: 2,
    resolution_multiplier: {
      '720p': 1.0,
      '1080p': 1.5,
      '4K': 3.0
    }
  },

  supportsVideoInput: true,
  supportsImageInput: true,
  maxInputFiles: 1,
  supportsStyle: false,
  supportsStreaming: false,
  supportsBatch: true,

  videoParams: {
    minDuration: 2,
    maxDuration: 10,
    supportedResolutions: ['720p', '1080p', '4K'],
    defaultResolution: '1080p',
    supportedFPS: [24, 30, 60],
    defaultFPS: 30,
    supportsMotionControl: true,
    supportsCameraControl: true
  },

  generationParams: {
    model: 'gen3-alpha',
    text_to_video: true,
    image_to_video: true,
    video_to_video: true
  }
}
```

#### Model 8: Kling AI 1.6
```typescript
{
  id: 'kling-ai-1-6',
  name: 'Kling AI 1.6',
  provider: 'kling',
  type: 'video',
  description: 'High-quality Chinese video generation model',
  icon: '/imgs/icons/kling-icon.png',

  creditsCost: {
    base: 8,
    per_second: 1.5,
    resolution_multiplier: {
      '720p': 1.0,
      '1080p': 1.5,
      '4K': 2.5
    }
  },

  supportsVideoInput: false,
  supportsImageInput: true,
  maxInputFiles: 1,
  supportsStyle: true,
  supportsStreaming: false,
  supportsBatch: true,

  videoParams: {
    minDuration: 2,
    maxDuration: 10,
    supportedResolutions: ['720p', '1080p', '4K'],
    defaultResolution: '1080p',
    supportedFPS: [24, 30],
    defaultFPS: 30,
    supportsMotionControl: true,
    supportsCameraControl: false
  },

  generationParams: {
    model: 'kling-v1.6',
    mode: 'standard',
    negative_prompt: ''
  }
}
```

#### Model 9: Luma Dream Machine
```typescript
{
  id: 'luma-dream-machine',
  name: 'Luma Dream Machine',
  provider: 'luma',
  type: 'video',
  description: 'Fast and creative video generation',
  icon: '/imgs/icons/luma-icon.png',

  creditsCost: {
    base: 6,
    per_second: 1,
    resolution_multiplier: {
      '720p': 1.0,
      '1080p': 1.3,
      '4K': 2.0
    }
  },

  supportsVideoInput: false,
  supportsImageInput: true,
  maxInputFiles: 1,
  supportsStyle: false,
  supportsStreaming: true, // Luma 支持流式预览
  supportsBatch: false, // 暂不支持批量

  videoParams: {
    minDuration: 2,
    maxDuration: 5, // Luma 最大 5 秒
    supportedResolutions: ['720p', '1080p'],
    defaultResolution: '1080p',
    supportedFPS: [24, 30],
    defaultFPS: 30,
    supportsMotionControl: false,
    supportsCameraControl: false
  },

  generationParams: {
    extend: false,
    loop: false
  }
}
```

#### Model 10: Pika Labs 1.5
```typescript
{
  id: 'pika-labs-1-5',
  name: 'Pika Labs 1.5',
  provider: 'pika',
  type: 'video',
  description: 'Powerful video editing and generation',
  icon: '/imgs/icons/pika-icon.png',

  creditsCost: {
    base: 7,
    per_second: 1.2,
    resolution_multiplier: {
      '720p': 1.0,
      '1080p': 1.4,
      '4K': 2.2
    }
  },

  supportsVideoInput: true,
  supportsImageInput: true,
  maxInputFiles: 1,
  supportsStyle: true,
  supportsStreaming: false,
  supportsBatch: true,

  videoParams: {
    minDuration: 2,
    maxDuration: 8,
    supportedResolutions: ['720p', '1080p', '4K'],
    defaultResolution: '1080p',
    supportedFPS: [24, 30, 60],
    defaultFPS: 30,
    supportsMotionControl: true,
    supportsCameraControl: true
  },

  generationParams: {
    model: 'pika-1.5',
    motion: 1,
    seed: -1
  }
}
```

#### Model 11: Minimax Video-01
```typescript
{
  id: 'minimax-video-01',
  name: 'Minimax Video-01',
  provider: 'minimax',
  type: 'video',
  description: 'Cost-effective video generation',
  icon: '/imgs/icons/minimax-icon.png',

  creditsCost: {
    base: 4, // 最便宜的视频模型
    per_second: 0.8,
    resolution_multiplier: {
      '720p': 1.0,
      '1080p': 1.2
      // 不支持 4K
    }
  },

  supportsVideoInput: false,
  supportsImageInput: false,
  maxInputFiles: 0,
  supportsStyle: true,
  supportsStreaming: false,
  supportsBatch: true,

  videoParams: {
    minDuration: 2,
    maxDuration: 6,
    supportedResolutions: ['720p', '1080p'],
    defaultResolution: '1080p',
    supportedFPS: [24, 30],
    defaultFPS: 30,
    supportsMotionControl: false,
    supportsCameraControl: false
  },

  generationParams: {
    model: 'video-01'
  }
}
```

### 4.3 模型选择逻辑 (V3.0)

```typescript
function getAvailableModels(mode: 'image' | 'video'): ModelConfig[] {
  return ALL_MODELS.filter(model => model.type === mode);
}

function getRecommendedModel(
  mode: 'image' | 'video',
  userNeed: string
): ModelConfig {
  const models = getAvailableModels(mode);

  if (mode === 'image') {
    if (userNeed === 'quality') return models.find(m => m.id === 'gpt-4o-image');
    if (userNeed === 'speed') return models.find(m => m.id === 'google-imagen-4');
    if (userNeed === 'context_aware') return models.find(m => m.id === 'flux-kontext-pro');
    if (userNeed === 'cost_effective') return models.find(m => m.id === 'minimax-image-01');
  }

  if (mode === 'video') {
    if (userNeed === 'quality') return models.find(m => m.id === 'runway-gen3-alpha');
    if (userNeed === 'speed') return models.find(m => m.id === 'luma-dream-machine');
    if (userNeed === 'cost_effective') return models.find(m => m.id === 'minimax-video-01');
    if (userNeed === 'editing') return models.find(m => m.id === 'pika-labs-1-5');
    if (userNeed === 'chinese') return models.find(m => m.id === 'kling-ai-1-6');
  }

  return models[0]; // 默认第一个
}

function calculateVideoCredits(
  modelId: string,
  duration: number,
  resolution: string
): number {
  const model = getModelById(modelId);

  if (model.type !== 'video') {
    throw new Error('Not a video model');
  }

  const baseCost = model.creditsCost.base;
  const durationCost = duration * model.creditsCost.per_second;
  const resolutionMultiplier = model.creditsCost.resolution_multiplier[resolution] || 1.0;

  return Math.ceil((baseCost + durationCost) * resolutionMultiplier);
}
```

---

## 五、后端设计 (V3.0 扩展)

### 5.1 API 架构

#### 5.1.1 核心 API 端点 (V3.0)

```
POST /api/v3/content-generator/image
├─ 功能: 图片生成请求
├─ 运行时: Edge Runtime (支持流式响应)
├─ 认证: NextAuth Session
└─ 返回: Stream (GPT-4o) | JSON (Webhook)

POST /api/v3/content-generator/video [NEW]
├─ 功能: 视频生成请求
├─ 运行时: Node.js Runtime (长时间运行)
├─ 认证: NextAuth Session
└─ 返回: JSON (Webhook) + WebSocket (进度推送)

POST /api/v3/content-generator/batch [NEW]
├─ 功能: 批量生成请求(图片或视频)
├─ 运行时: Node.js Runtime
├─ 认证: NextAuth Session
├─ 限制: Pro 用户专属,最多 10 个
└─ 返回: JSON { batchId, tasks: [...] }

GET /api/v3/content-generator/batch/[batchId] [NEW]
├─ 功能: 查询批量任务状态
├─ 返回: JSON { batchId, status, tasks: [...] }

GET /api/v3/content-generator/status/[gen_id]
├─ 功能: 查询生成任务状态
├─ 用途: Webhook 模式的轮询
└─ 返回: JSON { status, url, progress, ... }

POST /api/v3/content-generator/webhook/[provider] [NEW]
├─ 功能: 接收各提供商 Webhook 回调
├─ Providers: replicate, runway, kling, luma, pika, minimax
├─ 触发: 提供商完成生成
└─ 操作: 更新数据库 + 推送 WebSocket

POST /api/upload
├─ 功能: 上传参考图片/视频到 R2
├─ 限制: 图片 10MB, 视频 100MB
└─ 返回: { url, uploadId }

GET /api/check-user-credits?uuid={uuid}
├─ 功能: 查询用户积分余额
├─ 缓存: 10 秒
└─ 返回: { credits: { left_credits, ... } }

WebSocket /api/v3/ws/generation [NEW]
├─ 功能: 实时推送生成进度
├─ 事件: progress, completed, failed
└─ 消息格式: { type, taskId, data }
```

#### 5.1.2 批量生成请求结构 [NEW]

```typescript
// POST /api/v3/content-generator/batch
{
  mode: 'image' | 'video',
  count: 2-10, // 批量数量

  // 基础参数(所有任务共享)
  model_id: 'runway-gen3-alpha',
  prompt: 'A serene lake at sunset with mountains in background',

  // 可选参数
  style?: 'cinematic',

  // 图片参数(仅 mode=image)
  ratio?: '16:9',

  // 视频参数(仅 mode=video)
  video_params?: {
    duration: 5,
    resolution: '1080p',
    fps: 30,
    motion_strength: 50,
    camera_motion: {
      type: 'pan',
      intensity: 30
    },
    loop: false
  },

  // 参考输入(可选)
  source_images?: [
    {
      url: 'https://r2.example.com/uploaded.jpg',
      type: 'reference'
    }
  ]
}
```

**响应结构**:
```typescript
{
  success: true,
  batch_id: 'batch_abc123',
  tasks: [
    {
      task_id: 'task_1',
      index: 0,
      status: 'pending',
      credits_cost: 15
    },
    {
      task_id: 'task_2',
      index: 1,
      status: 'pending',
      credits_cost: 15
    }
  ],
  total_credits_cost: 30,
  estimated_time: 120 // 秒
}
```

### 5.2 数据库设计 (V3.0 扩展)

#### 5.2.1 核心数据表

**content_requests** (内容生成请求记录 - 统一图片和视频)
```sql
CREATE TABLE content_requests (
  gen_id VARCHAR PRIMARY KEY,          -- 生成ID
  user_uuid VARCHAR NOT NULL,          -- 用户UUID

  -- 内容类型和模型
  content_type VARCHAR NOT NULL,       -- 'image' | 'video' [NEW]
  model_id VARCHAR NOT NULL,           -- 模型ID
  provider VARCHAR NOT NULL,           -- 提供商: openai, replicate, runway, etc [NEW]

  -- 提示词
  prompt TEXT NOT NULL,                -- 原始提示词
  enhanced_prompt TEXT,                -- 增强后的提示词

  -- 通用参数
  style VARCHAR,                       -- 风格
  source_inputs JSONB,                 -- 上传的图片/视频信息 [RENAMED]

  -- 图片参数
  ratio VARCHAR,                       -- 比例(仅图片)

  -- 视频参数 [NEW]
  video_params JSONB,                  -- 视频参数对象
  /*
    {
      duration: 5,
      resolution: '1080p',
      fps: 30,
      motion_strength: 50,
      camera_motion: { type: 'pan', intensity: 30 },
      loop: false
    }
  */

  -- 状态和结果
  status VARCHAR NOT NULL,             -- 状态: processing/completed/failed/timeout
  progress INTEGER DEFAULT 0,          -- 进度: 0-100 [NEW]
  result_url TEXT,                     -- 生成的内容URL [RENAMED]
  display_url TEXT,                    -- 展示URL (R2)
  thumbnail_url TEXT,                  -- 缩略图URL(视频专用) [NEW]
  file_size BIGINT,                    -- 文件大小(字节) [NEW]
  error_message TEXT,                  -- 错误信息

  -- 成本和性能
  credits_cost INTEGER,                -- 消耗的积分
  generation_time INTEGER,             -- 生成耗时(秒)

  -- 批量生成关联 [NEW]
  batch_id VARCHAR,                    -- 所属批次ID(如果是批量生成)
  batch_index INTEGER,                 -- 在批次中的索引

  -- 时间戳
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,              -- 完成时间 [NEW]

  -- 索引
  INDEX idx_user_uuid (user_uuid),
  INDEX idx_batch_id (batch_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_content_type (content_type)
);
```

**batch_requests** (批量生成请求记录) [NEW]
```sql
CREATE TABLE batch_requests (
  batch_id VARCHAR PRIMARY KEY,
  user_uuid VARCHAR NOT NULL,

  -- 批量配置
  content_type VARCHAR NOT NULL,       -- 'image' | 'video'
  total_count INTEGER NOT NULL,        -- 总任务数
  completed_count INTEGER DEFAULT 0,   -- 已完成数
  failed_count INTEGER DEFAULT 0,      -- 失败数

  -- 状态
  status VARCHAR NOT NULL,             -- 'processing' | 'completed' | 'partial' | 'failed'

  -- 成本
  total_credits_cost INTEGER,          -- 总积分消耗

  -- 时间
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  estimated_duration INTEGER,          -- 预计耗时(秒)

  INDEX idx_user_uuid (user_uuid),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
);
```

**user_credits** (用户积分记录 - 保持不变)
```sql
CREATE TABLE user_credits (
  id SERIAL PRIMARY KEY,
  user_uuid VARCHAR NOT NULL UNIQUE,
  left_credits INTEGER NOT NULL DEFAULT 0,
  total_used INTEGER DEFAULT 0,
  total_purchased INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW(),

  INDEX idx_user_uuid (user_uuid)
);
```

**credit_transactions** (积分交易记录 - 保持不变)
```sql
CREATE TABLE credit_transactions (
  id SERIAL PRIMARY KEY,
  user_uuid VARCHAR NOT NULL,
  amount INTEGER NOT NULL,
  type VARCHAR NOT NULL,
  reference_id VARCHAR,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),

  INDEX idx_user_uuid (user_uuid),
  INDEX idx_created_at (created_at)
);
```

### 5.3 服务层设计 (V3.0)

#### 5.3.1 BatchGenerationService [NEW]

```typescript
class BatchGenerationService {
  /**
   * 创建批量生成任务
   */
  async createBatchGeneration(
    request: BatchGenerationRequest,
    userUuid: string
  ): Promise<BatchGenerationResponse> {

    // 1. 验证用户权限
    const userTier = await this.getUserTier(userUuid);
    if (userTier !== 'pro' && request.count > 1) {
      throw new Error('Batch generation is only available for Pro users');
    }

    if (request.count > 10) {
      throw new Error('Maximum batch size is 10');
    }

    // 2. 计算总积分消耗
    const singleTaskCost = this.calculateCredits(request);
    const totalCost = singleTaskCost * request.count;

    // 3. 检查积分
    const userCredits = await this.creditService.getUserCredits(userUuid);
    if (userCredits.left_credits < totalCost) {
      throw new InsufficientCreditsError(totalCost, userCredits.left_credits);
    }

    // 4. 扣除积分
    await this.creditService.deductCredits(userUuid, totalCost, null);

    // 5. 创建批次记录
    const batchId = `batch_${nanoid()}`;
    await db.execute(`
      INSERT INTO batch_requests
      (batch_id, user_uuid, content_type, total_count, status, total_credits_cost)
      VALUES (?, ?, ?, ?, 'processing', ?)
    `, [batchId, userUuid, request.mode, request.count, totalCost]);

    // 6. 创建子任务
    const tasks: GenerationTask[] = [];
    for (let i = 0; i < request.count; i++) {
      const taskId = `task_${nanoid()}`;

      await db.execute(`
        INSERT INTO content_requests
        (gen_id, user_uuid, content_type, model_id, provider, prompt,
         style, ratio, video_params, source_inputs, status,
         credits_cost, batch_id, batch_index)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'processing', ?, ?, ?)
      `, [
        taskId,
        userUuid,
        request.mode,
        request.model_id,
        this.getProviderForModel(request.model_id),
        request.prompt,
        request.style,
        request.ratio,
        JSON.stringify(request.video_params),
        JSON.stringify(request.source_images),
        singleTaskCost,
        batchId,
        i
      ]);

      tasks.push({
        task_id: taskId,
        index: i,
        status: 'pending',
        credits_cost: singleTaskCost
      });
    }

    // 7. 提交到生成队列(异步处理)
    this.processBatchAsync(batchId, tasks, request);

    // 8. 返回响应
    return {
      success: true,
      batch_id: batchId,
      tasks,
      total_credits_cost: totalCost,
      estimated_time: this.estimateGenerationTime(request.mode, request.count)
    };
  }

  /**
   * 异步处理批次任务
   */
  private async processBatchAsync(
    batchId: string,
    tasks: GenerationTask[],
    request: BatchGenerationRequest
  ): Promise<void> {
    // 并行处理(限制并发数)
    const concurrency = 3;

    await parallelWithLimit(
      tasks.map(task => async () => {
        try {
          // 调用单个生成服务
          const result = await this.generationService.generateContent({
            ...request,
            gen_id: task.task_id
          });

          // 更新任务状态
          await this.updateTaskStatus(task.task_id, 'completed', result);

          // 推送 WebSocket 通知
          await this.wsService.sendTaskUpdate(task.task_id, {
            type: 'completed',
            result
          });

        } catch (error) {
          // 处理失败 + 退款
          await this.handleTaskFailure(task.task_id, error);
        }
      }),
      concurrency
    );

    // 更新批次状态
    await this.updateBatchStatus(batchId);
  }

  /**
   * 更新批次状态
   */
  private async updateBatchStatus(batchId: string): Promise<void> {
    const tasks = await db.query(`
      SELECT status FROM content_requests
      WHERE batch_id = ?
    `, [batchId]);

    const completed = tasks.filter(t => t.status === 'completed').length;
    const failed = tasks.filter(t => t.status === 'failed').length;
    const total = tasks.length;

    let batchStatus: string;
    if (completed === total) {
      batchStatus = 'completed';
    } else if (completed + failed === total) {
      batchStatus = failed === total ? 'failed' : 'partial';
    } else {
      batchStatus = 'processing';
    }

    await db.execute(`
      UPDATE batch_requests
      SET status = ?,
          completed_count = ?,
          failed_count = ?,
          updated_at = NOW(),
          completed_at = CASE WHEN ? IN ('completed', 'partial', 'failed') THEN NOW() ELSE NULL END
      WHERE batch_id = ?
    `, [batchStatus, completed, failed, batchStatus, batchId]);
  }
}
```

#### 5.3.2 VideoGenerationService [NEW]

```typescript
class VideoGenerationService {
  /**
   * 生成视频
   */
  async generateVideo(
    request: VideoGenerationRequest,
    userUuid: string
  ): Promise<VideoGenerationResponse> {

    // 1. 验证参数
    this.validateVideoParams(request.video_params);

    // 2. 计算积分
    const credits = this.calculateVideoCredits(
      request.model_id,
      request.video_params.duration,
      request.video_params.resolution
    );

    // 3. 扣除积分
    await this.creditService.deductCredits(userUuid, credits, request.gen_id);

    // 4. 创建生成记录
    await this.createVideoRecord(request, userUuid, credits);

    // 5. 调用对应的视频模型提供商
    const provider = this.getProviderForModel(request.model_id);

    switch (provider) {
      case 'runway':
        return await this.handleRunwayGeneration(request);

      case 'kling':
        return await this.handleKlingGeneration(request);

      case 'luma':
        return await this.handleLumaGeneration(request);

      case 'pika':
        return await this.handlePikaGeneration(request);

      case 'minimax':
        return await this.handleMinimaxVideoGeneration(request);

      default:
        throw new Error(`Unsupported video provider: ${provider}`);
    }
  }

  /**
   * 处理 Runway 视频生成
   */
  private async handleRunwayGeneration(
    request: VideoGenerationRequest
  ): Promise<VideoGenerationResponse> {

    // 准备 Runway API 参数
    const runwayParams = {
      promptText: request.prompt,
      model: 'gen3a_turbo',

      // 视频参数
      duration: request.video_params.duration,
      resolution: this.mapResolutionToRunway(request.video_params.resolution),
      fps: request.video_params.fps,

      // 运动控制
      motion: request.video_params.motion_strength / 100,

      // 相机控制
      camera: request.video_params.camera_motion ? {
        type: request.video_params.camera_motion.type,
        intensity: request.video_params.camera_motion.intensity / 100
      } : undefined,

      // 参考输入
      image: request.source_images?.[0]?.url,

      // Webhook
      callback: `${process.env.NEXT_PUBLIC_APP_URL}/api/v3/content-generator/webhook/runway`
    };

    // 提交到 Runway
    const response = await fetch('https://api.runwayml.com/v1/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RUNWAY_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(runwayParams)
    });

    const data = await response.json();

    // 保存 external_id
    await db.execute(`
      UPDATE content_requests
      SET external_id = ?
      WHERE gen_id = ?
    `, [data.id, request.gen_id]);

    return {
      success: true,
      type: 'webhook',
      task_id: request.gen_id,
      external_id: data.id,
      message: 'Video generation started',
      estimated_time: this.estimateVideoGenerationTime(request.video_params)
    };
  }

  /**
   * Webhook 处理 - Runway 完成回调
   */
  async handleRunwayWebhook(payload: any): Promise<void> {
    const { id: externalId, status, output } = payload;

    // 查询对应的生成记录
    const record = await db.queryOne(`
      SELECT gen_id, user_uuid, credits_cost
      FROM content_requests
      WHERE external_id = ?
    `, [externalId]);

    if (!record) {
      console.error('Generation record not found:', externalId);
      return;
    }

    if (status === 'succeeded') {
      // 下载视频到 R2
      const videoUrl = output.url;
      const r2Url = await this.uploadVideoToR2(videoUrl, record.gen_id);

      // 生成缩略图
      const thumbnailUrl = await this.generateThumbnail(r2Url);

      // 获取文件大小
      const fileSize = await this.getFileSize(videoUrl);

      // 更新数据库
      await db.execute(`
        UPDATE content_requests
        SET status = 'completed',
            result_url = ?,
            display_url = ?,
            thumbnail_url = ?,
            file_size = ?,
            progress = 100,
            generation_time = EXTRACT(EPOCH FROM (NOW() - created_at)),
            completed_at = NOW(),
            updated_at = NOW()
        WHERE gen_id = ?
      `, [videoUrl, r2Url, thumbnailUrl, fileSize, record.gen_id]);

      // 推送 WebSocket 通知
      await this.wsService.sendTaskUpdate(record.gen_id, {
        type: 'completed',
        url: r2Url,
        thumbnail_url: thumbnailUrl,
        file_size: fileSize
      });

    } else if (status === 'failed') {
      // 处理失败 + 退款
      await this.handleGenerationFailure(record.gen_id, record.user_uuid, record.credits_cost);
    }
  }

  /**
   * 上传视频到 R2
   */
  private async uploadVideoToR2(sourceUrl: string, genId: string): Promise<string> {
    // 下载视频
    const response = await fetch(sourceUrl);
    const buffer = await response.arrayBuffer();

    // 上传到 R2
    const key = `videos/${genId}.mp4`;
    await r2.send(new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: Buffer.from(buffer),
      ContentType: 'video/mp4'
    }));

    return `${process.env.R2_PUBLIC_URL}/${key}`;
  }

  /**
   * 生成视频缩略图
   */
  private async generateThumbnail(videoUrl: string): Promise<string> {
    // 使用 FFmpeg 或第三方服务生成缩略图
    // 这里简化处理,实际需要视频处理服务

    const thumbnailKey = `thumbnails/${nanoid()}.jpg`;

    // 假设已生成缩略图 buffer
    const thumbnailBuffer = await this.extractVideoFrame(videoUrl, 1); // 提取第1秒的帧

    await r2.send(new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: thumbnailKey,
      Body: thumbnailBuffer,
      ContentType: 'image/jpeg'
    }));

    return `${process.env.R2_PUBLIC_URL}/${thumbnailKey}`;
  }
}
```

#### 5.3.3 WebSocketService [NEW]

```typescript
import { WebSocketServer, WebSocket } from 'ws';

class WebSocketService {
  private wss: WebSocketServer;
  private clients: Map<string, Set<WebSocket>>; // userUuid -> WebSocket[]

  constructor() {
    this.wss = new WebSocketServer({ noServer: true });
    this.clients = new Map();

    this.wss.on('connection', (ws, request) => {
      this.handleConnection(ws, request);
    });
  }

  /**
   * 处理客户端连接
   */
  private handleConnection(ws: WebSocket, request: any): void {
    // 从请求中提取用户信息(通过 token 验证)
    const userUuid = this.authenticateConnection(request);

    if (!userUuid) {
      ws.close(4001, 'Unauthorized');
      return;
    }

    // 注册客户端
    if (!this.clients.has(userUuid)) {
      this.clients.set(userUuid, new Set());
    }
    this.clients.get(userUuid).add(ws);

    // 处理消息
    ws.on('message', (data) => {
      this.handleMessage(ws, userUuid, data);
    });

    // 处理关闭
    ws.on('close', () => {
      this.clients.get(userUuid)?.delete(ws);
      if (this.clients.get(userUuid)?.size === 0) {
        this.clients.delete(userUuid);
      }
    });

    // 发送欢迎消息
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'WebSocket connected successfully'
    }));
  }

  /**
   * 发送任务更新
   */
  async sendTaskUpdate(taskId: string, data: any): Promise<void> {
    // 查询任务所属用户
    const task = await db.queryOne(`
      SELECT user_uuid FROM content_requests WHERE gen_id = ?
    `, [taskId]);

    if (!task) return;

    const userUuid = task.user_uuid;
    const clients = this.clients.get(userUuid);

    if (!clients || clients.size === 0) return;

    const message = JSON.stringify({
      type: 'task_update',
      task_id: taskId,
      data
    });

    // 广播给该用户的所有连接
    clients.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
      }
    });
  }

  /**
   * 发送进度更新
   */
  async sendProgress(taskId: string, progress: number, message?: string): Promise<void> {
    await this.sendTaskUpdate(taskId, {
      type: 'progress',
      progress,
      message
    });

    // 同时更新数据库
    await db.execute(`
      UPDATE content_requests
      SET progress = ?,
          updated_at = NOW()
      WHERE gen_id = ?
    `, [progress, taskId]);
  }

  /**
   * 发送批次更新
   */
  async sendBatchUpdate(batchId: string, data: any): Promise<void> {
    // 查询批次所属用户
    const batch = await db.queryOne(`
      SELECT user_uuid FROM batch_requests WHERE batch_id = ?
    `, [batchId]);

    if (!batch) return;

    const clients = this.clients.get(batch.user_uuid);
    if (!clients || clients.size === 0) return;

    const message = JSON.stringify({
      type: 'batch_update',
      batch_id: batchId,
      data
    });

    clients.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message);
      }
    });
  }
}

// 全局实例
export const wsService = new WebSocketService();
```

### 5.4 视频处理工具 [NEW]

#### 5.4.1 FFmpeg 集成(服务器端)

```typescript
import ffmpeg from 'fluent-ffmpeg';

class VideoProcessor {
  /**
   * 提取视频帧作为缩略图
   */
  async extractFrame(
    videoPath: string,
    timestamp: number = 1
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];

      ffmpeg(videoPath)
        .screenshots({
          timestamps: [timestamp],
          size: '1280x720',
          folder: '/tmp'
        })
        .on('end', () => {
          const framePath = `/tmp/screenshot_${timestamp}.png`;
          const buffer = fs.readFileSync(framePath);
          fs.unlinkSync(framePath); // 清理临时文件
          resolve(buffer);
        })
        .on('error', reject);
    });
  }

  /**
   * 转换视频分辨率
   */
  async resizeVideo(
    inputPath: string,
    resolution: string
  ): Promise<Buffer> {
    const sizeMap = {
      '720p': '1280x720',
      '1080p': '1920x1080',
      '4K': '3840x2160'
    };

    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];

      ffmpeg(inputPath)
        .size(sizeMap[resolution])
        .videoCodec('libx264')
        .outputFormat('mp4')
        .on('data', (chunk) => chunks.push(chunk))
        .on('end', () => resolve(Buffer.concat(chunks)))
        .on('error', reject)
        .pipe();
    });
  }

  /**
   * 获取视频元数据
   */
  async getVideoMetadata(videoPath: string): Promise<VideoMetadata> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(videoPath, (err, metadata) => {
        if (err) return reject(err);

        const videoStream = metadata.streams.find(s => s.codec_type === 'video');

        resolve({
          duration: metadata.format.duration,
          width: videoStream.width,
          height: videoStream.height,
          fps: eval(videoStream.r_frame_rate), // "30/1" -> 30
          bitrate: metadata.format.bit_rate,
          size: metadata.format.size
        });
      });
    });
  }

  /**
   * 生成循环视频
   */
  async createLoopVideo(
    inputPath: string,
    loops: number = 3
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];

      ffmpeg(inputPath)
        .inputOptions([`-stream_loop ${loops}`])
        .videoCodec('libx264')
        .outputFormat('mp4')
        .on('data', (chunk) => chunks.push(chunk))
        .on('end', () => resolve(Buffer.concat(chunks)))
        .on('error', reject)
        .pipe();
    });
  }
}
```

---

## 六、用户体验 (UX) 设计 (V3.0)

### 6.1 交互流程

#### 6.1.1 标准生成流程 (V3.0 更新)

```
用户进入页面
    ↓
[自动] 检测设备类型 → 渲染对应布局
    ↓
[自动] 加载用户积分和历史数据
    ↓
[NEW] 用户选择模态 (图片 or 视频)
    ↓
[根据模态] 显示可用模型列表
    ↓
用户选择模型
    ↓
[条件] 模型支持输入? → 显示上传区域
    ↓
[NEW] 用户设置批量数量 (1-10)
    ↓
用户输入 Prompt
    ↓
[可选] 选择风格
    ↓
[图片模态] 选择比例
    ↓
[视频模态 NEW] 配置视频参数:
    ├─ 时长 (2-10秒)
    ├─ 画质 (720p/1080p/4K)
    ├─ 帧率 (24/30/60fps)
    └─ 高级参数 (运动强度, 相机运动)
    ↓
[可选] 上传参考图片/视频
    ↓
[显示] 实时计算总积分消耗
    ↓
点击生成按钮
    ↓
[验证] 检查登录状态
    ↓
[验证] 检查积分是否足够
    ↓
[否] 积分不足 → 显示弹窗 → 跳转定价页
    ↓
[是] 提交生成请求
    ↓
[批量 NEW] 创建批次 + 多个子任务
    ↓
[自动] 扣除积分
    ↓
[自动] 显示生成状态
    ↓
[并行处理 NEW] 同时生成多个内容 (限制并发数)
    ↓
[实时更新 NEW]:
    ├─ 单任务进度 (0-100%)
    ├─ 批次总进度 (3/5 completed)
    └─ 预计剩余时间
    ↓
[流式] 实时更新进度 (GPT-4o, Luma)
[WebSocket] 实时推送进度 (其他模型)
[轮询] 定期查询状态 (备用方案)
    ↓
生成完成 → 显示内容
    ↓
[批量 NEW] 显示网格视图,所有结果
    ↓
[移动端] 自动切换到结果 Tab
    ↓
用户可以:
    ├─ 单个下载
    ├─ 批量下载 (打包为 ZIP) [NEW]
    ├─ 分享
    ├─ 预览 (图片全屏 / 视频播放器) [NEW]
    ├─ 删除
    └─ 继续生成
```

#### 6.1.2 视频生成特殊流程 [NEW]

```
用户选择视频模态
    ↓
显示视频模型列表 (Runway, Kling, Luma, Pika, Minimax)
    ↓
用户选择模型
    ↓
显示视频参数面板:
    ├─ 时长滑块 (2-10秒)
    │   └─ 实时显示积分: +2 credits per second
    ├─ 画质选择 (720p/1080p/4K)
    │   └─ 显示成本倍数: 1.0x / 1.5x / 3.0x
    ├─ 帧率选择 (24/30/60fps)
    └─ 高级参数 (可折叠)
        ├─ 运动强度滑块 (0-100%)
        ├─ 相机运动类型下拉菜单
        └─ 循环开关
    ↓
[实时计算] 总积分 = base + (duration × per_second × resolution_multiplier)
    ↓
用户点击生成
    ↓
[提交] 视频生成请求 → Webhook 模式
    ↓
[显示] 生成中状态:
    ├─ 进度条 (0-100%)
    ├─ 状态文字: "Initializing..." → "Rendering..." → "Processing..."
    ├─ 预计完成时间倒计时
    └─ [可选] 流式预览 (仅 Luma 支持)
    ↓
[WebSocket 推送] 实时更新进度
    ↓
[Webhook 回调] 完成通知
    ↓
[下载视频] 从提供商 → 上传到 R2
    ↓
[生成缩略图] 提取关键帧
    ↓
[更新数据库] 保存结果
    ↓
[推送通知] WebSocket → 前端更新
    ↓
[显示] 视频播放器:
    ├─ 视频播放控制
    ├─ 视频信息 (分辨率, 时长, FPS, 文件大小)
    ├─ 操作按钮 (下载, 分享, 删除)
    └─ [可选] 循环播放
```

### 6.2 反馈机制 (V3.0 扩展)

#### 6.2.1 批量生成进度显示 [NEW]

```jsx
<Card className="batch-progress-card">
  <CardHeader>
    <CardTitle>
      Batch Generation Progress
      <Badge variant="secondary">{completedCount}/{totalCount}</Badge>
    </CardTitle>
  </CardHeader>

  <CardContent>
    {/* 总体进度 */}
    <div className="overall-progress">
      <Progress value={(completedCount / totalCount) * 100} />
      <span className="progress-text">
        {completedCount} of {totalCount} completed
      </span>
    </div>

    {/* 各任务进度 */}
    <div className="tasks-list">
      {tasks.map((task, index) => (
        <div key={task.id} className="task-item">
          <div className="task-info">
            <span className="task-number">#{index + 1}</span>

            {task.status === 'pending' && (
              <Badge variant="outline">
                <Clock className="icon" /> Pending
              </Badge>
            )}

            {task.status === 'processing' && (
              <>
                <Badge variant="default">
                  <Loader2 className="icon animate-spin" /> Processing
                </Badge>
                <Progress value={task.progress} className="mini-progress" />
                <span className="progress-percentage">{task.progress}%</span>
              </>
            )}

            {task.status === 'completed' && (
              <>
                <Badge variant="success">
                  <CheckCircle className="icon" /> Completed
                </Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => viewResult(task)}
                >
                  View
                </Button>
              </>
            )}

            {task.status === 'failed' && (
              <>
                <Badge variant="destructive">
                  <XCircle className="icon" /> Failed
                </Badge>
                <span className="error-text">{task.error}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => retryTask(task)}
                >
                  Retry
                </Button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>

    {/* 预计完成时间 */}
    {completedCount < totalCount && (
      <div className="eta">
        <Clock className="icon" />
        <span>Estimated completion: {formatETA(estimatedTime)}</span>
      </div>
    )}
  </CardContent>
</Card>
```

#### 6.2.2 视频生成进度指示 [NEW]

```jsx
<div className="video-generation-progress">
  {/* 阶段指示器 */}
  <div className="stages">
    <div className={`stage ${currentStage >= 1 ? 'active' : ''}`}>
      <div className="stage-icon">
        {currentStage > 1 ? <CheckCircle /> : <Loader2 className="animate-spin" />}
      </div>
      <span className="stage-label">Initializing</span>
    </div>

    <div className={`stage ${currentStage >= 2 ? 'active' : ''}`}>
      <div className="stage-icon">
        {currentStage > 2 ? <CheckCircle /> : currentStage === 2 ? <Loader2 className="animate-spin" /> : <Circle />}
      </div>
      <span className="stage-label">Rendering Frames</span>
    </div>

    <div className={`stage ${currentStage >= 3 ? 'active' : ''}`}>
      <div className="stage-icon">
        {currentStage > 3 ? <CheckCircle /> : currentStage === 3 ? <Loader2 className="animate-spin" /> : <Circle />}
      </div>
      <span className="stage-label">Processing</span>
    </div>

    <div className={`stage ${currentStage >= 4 ? 'active' : ''}`}>
      <div className="stage-icon">
        {currentStage === 4 ? <CheckCircle /> : <Circle />}
      </div>
      <span className="stage-label">Completed</span>
    </div>
  </div>

  {/* 详细进度 */}
  <div className="progress-details">
    <Progress value={progress} />
    <span className="progress-text">{progress}% - {statusMessage}</span>
  </div>

  {/* 流式预览 (如果支持) */}
  {streamingPreviewUrl && (
    <div className="streaming-preview">
      <video
        src={streamingPreviewUrl}
        autoPlay
        muted
        loop
        className="preview-video"
      />
      <Badge className="preview-badge">Preview</Badge>
    </div>
  )}

  {/* 预计完成时间 */}
  <div className="eta-display">
    <Clock className="icon" />
    <span>Estimated time remaining: {formatTime(remainingTime)}</span>
  </div>
</div>
```

#### 6.2.3 WebSocket 实时通知 [NEW]

```typescript
// 前端 WebSocket 客户端
class GenerationWebSocket {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(userToken: string) {
    this.ws = new WebSocket(
      `${process.env.NEXT_PUBLIC_WS_URL}/api/v3/ws/generation?token=${userToken}`
    );

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.handleMessage(message);
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.ws.onclose = () => {
      console.log('WebSocket closed');
      this.attemptReconnect(userToken);
    };
  }

  private handleMessage(message: any) {
    switch (message.type) {
      case 'task_update':
        this.handleTaskUpdate(message.task_id, message.data);
        break;

      case 'batch_update':
        this.handleBatchUpdate(message.batch_id, message.data);
        break;

      case 'progress':
        this.handleProgress(message.task_id, message.data);
        break;

      default:
        console.log('Unknown message type:', message.type);
    }
  }

  private handleTaskUpdate(taskId: string, data: any) {
    // 更新 Zustand store
    const { updateTaskProgress, addGeneratedContent } = useContentStore.getState();

    if (data.type === 'progress') {
      updateTaskProgress(taskId, data.progress);

      // Toast 通知
      if (data.progress === 100) {
        toast.success('Generation completed!');
      }
    }

    if (data.type === 'completed') {
      addGeneratedContent({
        id: taskId,
        url: data.url,
        thumbnail_url: data.thumbnail_url,
        type: data.content_type,
        status: 'completed'
      });

      // 显示完成通知
      toast.success(
        'Your content is ready!',
        {
          action: {
            label: 'View',
            onClick: () => navigateToResult(taskId)
          }
        }
      );
    }

    if (data.type === 'failed') {
      // 显示错误通知
      toast.error(`Generation failed: ${data.error}`);
    }
  }

  private attemptReconnect(userToken: string) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);

      console.log(`Attempting to reconnect in ${delay}ms...`);
      setTimeout(() => this.connect(userToken), delay);
    } else {
      console.error('Max reconnect attempts reached');
      toast.error('Lost connection to server. Please refresh the page.');
    }
  }

  disconnect() {
    this.ws?.close();
  }
}

// 全局实例
export const generationWS = new GenerationWebSocket();
```

### 6.3 积分消耗预览 (V3.0 更新)

```jsx
<Card className="credits-preview-card">
  <CardHeader>
    <CardTitle>Cost Breakdown</CardTitle>
  </CardHeader>

  <CardContent className="space-y-3">
    {/* 基础成本 */}
    <div className="cost-row">
      <span className="label">Base cost ({modelName})</span>
      <span className="value">{baseCost} credits</span>
    </div>

    {/* 批量数量 */}
    {batchCount > 1 && (
      <div className="cost-row">
        <span className="label">Quantity (×{batchCount})</span>
        <span className="value">×{batchCount}</span>
      </div>
    )}

    {/* 视频时长成本 */}
    {mode === 'video' && (
      <div className="cost-row">
        <span className="label">Duration ({videoDuration}s)</span>
        <span className="value">+{durationCost} credits</span>
      </div>
    )}

    {/* 画质倍数 */}
    {mode === 'video' && videoResolution !== '720p' && (
      <div className="cost-row">
        <span className="label">Resolution ({videoResolution})</span>
        <span className="value">×{resolutionMultiplier}</span>
      </div>
    )}

    {/* 参考图片 */}
    {uploadedImages.length > 0 && (
      <div className="cost-row">
        <span className="label">Reference images (×{uploadedImages.length})</span>
        <span className="value">+{uploadedImages.length * 2} credits</span>
      </div>
    )}

    <Separator />

    {/* 总计 */}
    <div className="cost-row total">
      <span className="label font-semibold">Total</span>
      <span className="value font-semibold text-lg">
        {totalCredits} credits
      </span>
    </div>

    {/* 余额 */}
    <div className="cost-row balance">
      <span className="label">Your balance</span>
      <span className={`value ${userCredits >= totalCredits ? 'text-green-600' : 'text-red-600'}`}>
        {userCredits} credits
      </span>
    </div>

    {/* 不足提示 */}
    {userCredits < totalCredits && (
      <Alert variant="warning">
        <AlertCircle className="icon" />
        <AlertDescription>
          You need {totalCredits - userCredits} more credits to generate.
          <Link href="/pricing" className="link">
            Get more credits
          </Link>
        </AlertDescription>
      </Alert>
    )}
  </CardContent>
</Card>
```

---

## 七、性能优化 (V3.0 扩展)

### 7.1 前端优化

#### 7.1.1 视频优化

```typescript
// 懒加载视频
const VideoPlayer = lazy(() => import('./VideoPlayer'));

// 视频预加载策略
<video
  src={videoUrl}
  preload="metadata" // 只加载元数据
  poster={thumbnailUrl} // 显示缩略图
/>

// 自适应码率
function getOptimalVideoQuality(bandwidth: number): string {
  if (bandwidth > 5000000) return '1080p';
  if (bandwidth > 2000000) return '720p';
  return '480p';
}
```

#### 7.1.2 批量操作优化

```typescript
// 虚拟滚动(大量结果时)
import { FixedSizeGrid } from 'react-window';

<FixedSizeGrid
  columnCount={3}
  columnWidth={300}
  height={600}
  rowCount={Math.ceil(generatedContent.length / 3)}
  rowHeight={300}
  width={1000}
>
  {({ columnIndex, rowIndex, style }) => {
    const index = rowIndex * 3 + columnIndex;
    const item = generatedContent[index];

    return (
      <div style={style}>
        <ContentCard content={item} />
      </div>
    );
  }}
</FixedSizeGrid>
```

### 7.2 后端优化

#### 7.2.1 视频处理优化

```typescript
// 使用队列系统(Bull/BullMQ)
import { Queue, Worker } from 'bullmq';

const videoProcessingQueue = new Queue('video-processing', {
  connection: {
    host: 'redis-host',
    port: 6379
  }
});

// 添加任务到队列
await videoProcessingQueue.add('process-video', {
  genId: 'gen_123',
  videoUrl: 'https://...',
  operations: ['thumbnail', 'resize', 'upload']
});

// Worker 处理任务
const worker = new Worker('video-processing', async (job) => {
  const { genId, videoUrl, operations } = job.data;

  for (const op of operations) {
    switch (op) {
      case 'thumbnail':
        await generateThumbnail(videoUrl, genId);
        break;
      case 'resize':
        await resizeVideo(videoUrl, genId);
        break;
      case 'upload':
        await uploadToR2(videoUrl, genId);
        break;
    }

    // 更新进度
    await job.updateProgress((operations.indexOf(op) + 1) / operations.length * 100);
  }
});
```

#### 7.2.2 批量处理优化

```typescript
// 使用数据库批量操作
async function batchInsertTasks(tasks: GenerationTask[]): Promise<void> {
  const values = tasks.map(t => [
    t.id,
    t.user_uuid,
    t.model_id,
    t.prompt,
    // ... 其他字段
  ]);

  await db.query(`
    INSERT INTO content_requests
    (gen_id, user_uuid, model_id, prompt, ...)
    VALUES ?
  `, [values]);
}

// 使用批量更新
async function batchUpdateTaskStatus(
  taskIds: string[],
  status: string
): Promise<void> {
  await db.query(`
    UPDATE content_requests
    SET status = ?, updated_at = NOW()
    WHERE gen_id IN (?)
  `, [status, taskIds]);
}
```

---

## 八、监控与日志 (V3.0 扩展)

### 8.1 新增监控指标

#### 8.1.1 视频生成指标

```sql
-- 每日视频生成统计
SELECT
  DATE(created_at) as date,
  COUNT(*) as total_videos,
  COUNT(DISTINCT user_uuid) as unique_users,
  SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as successful,
  AVG(generation_time) as avg_time,
  AVG(file_size) as avg_file_size,

  -- 按分辨率统计
  SUM(CASE WHEN video_params->>'resolution' = '720p' THEN 1 ELSE 0 END) as count_720p,
  SUM(CASE WHEN video_params->>'resolution' = '1080p' THEN 1 ELSE 0 END) as count_1080p,
  SUM(CASE WHEN video_params->>'resolution' = '4K' THEN 1 ELSE 0 END) as count_4k,

  -- 按时长统计
  AVG((video_params->>'duration')::int) as avg_duration
FROM content_requests
WHERE content_type = 'video'
  AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

#### 8.1.2 批量生成指标

```sql
-- 批量生成统计
SELECT
  DATE(created_at) as date,
  COUNT(*) as total_batches,
  AVG(total_count) as avg_batch_size,
  SUM(total_credits_cost) as total_credits,

  -- 完成率
  AVG(completed_count / total_count * 100) as avg_completion_rate,

  -- 状态分布
  SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as fully_completed,
  SUM(CASE WHEN status = 'partial' THEN 1 ELSE 0 END) as partially_completed,
  SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed
FROM batch_requests
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

### 8.2 告警规则 (V3.0 更新)

```yaml
alerts:
  # 视频生成相关
  - name: HighVideoGenerationFailureRate
    condition: video_failure_rate > 10%
    for: 15m
    actions:
      - type: slack
        channel: '#video-alerts'
      - type: email
        to: video-team@example.com

  - name: LongVideoProcessingTime
    condition: p95_video_generation_time > 300s
    for: 10m
    actions:
      - type: pagerduty

  # 批量生成相关
  - name: BatchGenerationQueueBacklog
    condition: pending_batch_tasks > 100
    for: 5m
    actions:
      - type: slack
        channel: '#ops'

  # WebSocket 相关
  - name: HighWebSocketDisconnectionRate
    condition: ws_disconnection_rate > 20%
    for: 5m
    actions:
      - type: slack
        channel: '#infrastructure'

  # 存储相关
  - name: R2StorageAlmostFull
    condition: r2_usage > 90%
    for: 1h
    actions:
      - type: email
        to: ops@example.com
```

---

## 九、测试策略 (V3.0 扩展)

### 9.1 视频生成测试

```typescript
describe('Video Generation', () => {
  it('should generate video with correct parameters', async () => {
    const request = {
      mode: 'video',
      model_id: 'runway-gen3-alpha',
      prompt: 'A serene lake at sunset',
      video_params: {
        duration: 5,
        resolution: '1080p',
        fps: 30,
        motion_strength: 50
      }
    };

    const response = await generateVideo(request);

    expect(response.success).toBe(true);
    expect(response.task_id).toBeDefined();
    expect(response.estimated_time).toBeGreaterThan(0);
  });

  it('should calculate video credits correctly', () => {
    const credits = calculateVideoCredits(
      'runway-gen3-alpha',
      5, // duration
      '1080p' // resolution
    );

    // base(10) + duration(5*2) * resolution(1.5) = 25
    expect(credits).toBe(25);
  });
});
```

### 9.2 批量生成测试

```typescript
describe('Batch Generation', () => {
  it('should create batch with multiple tasks', async () => {
    const request = {
      mode: 'image',
      model_id: 'gpt-4o-image',
      prompt: 'Test prompt',
      count: 3
    };

    const response = await createBatchGeneration(request);

    expect(response.success).toBe(true);
    expect(response.tasks).toHaveLength(3);
    expect(response.total_credits_cost).toBe(9); // 3 * 3
  });

  it('should process batch tasks in parallel', async () => {
    const batchId = 'batch_test';
    const tasks = [
      { id: 'task_1', params: {...} },
      { id: 'task_2', params: {...} },
      { id: 'task_3', params: {...} }
    ];

    const startTime = Date.now();
    await processBatchAsync(batchId, tasks);
    const duration = Date.now() - startTime;

    // 并行处理应该快于串行
    expect(duration).toBeLessThan(tasks.length * 10000);
  });
});
```

### 9.3 E2E 测试 (V3.0)

```typescript
import { test, expect } from '@playwright/test';

test.describe('Video Generation Flow', () => {
  test('complete video generation flow', async ({ page }) => {
    await page.goto('/ai-generator');

    // 选择视频模态
    await page.click('text=Video');

    // 选择模型
    await page.click('text=Runway Gen-3 Alpha');

    // 配置视频参数
    await page.fill('[data-testid="prompt-textarea"]', 'A serene lake at sunset');

    // 设置时长
    const durationSlider = page.locator('[data-testid="duration-slider"]');
    await durationSlider.fill('5');

    // 选择画质
    await page.click('text=1080p Full HD');

    // 生成视频
    await page.click('button:has-text("Generate")');

    // 等待生成完成 (可能需要几分钟)
    await page.waitForSelector('[data-testid="video-player"]', { timeout: 300000 });

    // 验证视频存在
    const video = page.locator('video');
    await expect(video).toBeVisible();

    // 验证视频信息
    const videoInfo = page.locator('[data-testid="video-info"]');
    await expect(videoInfo).toContainText('1080p');
    await expect(videoInfo).toContainText('5s');
  });

  test('batch image generation', async ({ page }) => {
    await page.goto('/ai-generator');

    // 选择图片模态
    await page.click('text=Image');

    // 设置批量数量
    const batchSlider = page.locator('[data-testid="batch-count-slider"]');
    await batchSlider.fill('3');

    // 输入 Prompt
    await page.fill('[data-testid="prompt-textarea"]', 'A beautiful landscape');

    // 生成
    await page.click('button:has-text("Generate")');

    // 等待批量生成完成
    await page.waitForSelector('text=3/3 completed', { timeout: 180000 });

    // 验证网格视图显示 3 张图片
    const images = page.locator('[data-testid="generated-image"]');
    await expect(images).toHaveCount(3);

    // 批量下载
    await page.click('button:has-text("Download All")');

    // 验证 ZIP 文件下载
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('button:has-text("Confirm Download")')
    ]);

    expect(download.suggestedFilename()).toMatch(/ai_content_\d+\.zip/);
  });
});
```

---

## 十、未来规划 (V3.0 更新)

### 10.1 短期优化 (1-3 个月)

1. **视频功能增强**
   - 支持视频编辑(剪辑、合并、特效)
   - 添加背景音乐和配音
   - 字幕生成功能

2. **批量功能扩展**
   - 提高批量上限至 20 个(企业版)
   - 批量任务优先级队列
   - 定时批量生成

3. **用户体验优化**
   - 添加视频预设模板
   - 提供 Prompt 智能推荐
   - 改进移动端视频播放器

### 10.2 中期目标 (3-6 个月)

1. **新模型集成**
   - Sora (OpenAI 文生视频) - 一旦公开
   - Stable Video Diffusion
   - Imagen Video (Google)
   - 更多中文视频模型

2. **高级视频功能**
   - Image-to-video (图生视频)
   - Video-to-video (视频风格转换)
   - 多镜头拼接
   - 3D 视频生成

3. **协作功能**
   - 团队工作区
   - 共享项目
   - 评论和反馈系统

### 10.3 长期愿景 (6-12 个月)

1. **平台化**
   - API 开放平台
   - 自定义模型训练
   - 插件市场

2. **商业化升级**
   - 企业级 SLA 保证
   - 专属服务器部署
   - 白标解决方案

3. **AI 增强**
   - 智能场景识别
   - 自动视频编辑
   - 个性化内容推荐
   - 多模态融合生成(图片+视频+音频)

---

## 十一、附录

### 11.1 术语表 (V3.0 更新)

| 术语 | 说明 |
|------|------|
| SSE | Server-Sent Events,服务器推送事件 |
| WebSocket | 双向通信协议,用于实时推送 |
| Webhook | HTTP 回调,用于异步通知 |
| R2 | Cloudflare 的对象存储服务 |
| Edge Runtime | 边缘计算运行时 |
| Prompt | 提示词,用于描述生成需求 |
| Aspect Ratio | 图片宽高比 |
| Resolution | 视频/图片分辨率 |
| FPS | Frames Per Second,帧率 |
| Motion Strength | 运动强度,控制视频中的动态程度 |
| Camera Motion | 相机运动,如平移、缩放等 |
| Batch Generation | 批量生成,一次生成多个内容 |
| Credits | 积分,用于消费生成服务 |
| Thumbnail | 缩略图 |
| FFmpeg | 开源音视频处理工具 |

### 11.2 参考资料 (V3.0 更新)

**文档**:
- [Next.js 官方文档](https://nextjs.org/docs)
- [OpenAI API 文档](https://platform.openai.com/docs)
- [Replicate API 文档](https://replicate.com/docs)
- [Runway API 文档](https://docs.runwayml.com)
- [Kling AI 文档](https://docs.klingai.com)
- [Shadcn/ui 组件库](https://ui.shadcn.com)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)
- [FFmpeg 文档](https://ffmpeg.org/documentation.html)
- [WebSocket API 文档](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)

**视频生成模型**:
- [Runway Gen-3](https://runwayml.com/gen-3)
- [Kling AI](https://klingai.com)
- [Luma AI](https://lumalabs.ai)
- [Pika Labs](https://pika.art)

### 11.3 更新日志

| 版本 | 日期 | 更新内容 |
|------|------|---------|
| 3.0.0 | 2025-10-22 | 重大更新: 添加视频生成支持、批量生成功能、更多大模型集成、丰富的参数配置 |
| 2.0.0 | 2025-10-22 | 初始 PRD 文档创建(图片生成) |

---

**文档维护者**: Development Team
**联系方式**: dev@gptimagegenerator.org
**最后审核**: 2025-10-22
**版本**: 3.0.0