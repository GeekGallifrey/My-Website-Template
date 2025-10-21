# 前后端V2对接完整方案

## 📋 概述

本文档详细描述了AI图像生成器V2版本的完整前后端对接方案，包含延迟登录机制、积分管理系统、多模型支持、统一状态管理等核心功能。

## 🏗️ 前端架构设计

### 1. 状态管理架构

```typescript
interface ImageGeneratorState {
  // 认证状态
  isAuthenticated: boolean
  user: User | null
  showLoginModal: boolean
  pendingAction: 'generate' | 'upload' | null
  pendingFile: File | null
  
  // 积分状态
  userCredits: number
  requiredCredits: number
  creditCheckLoading: boolean
  
  // 模型和参数
  selectedModelId: string
  prompt: string
  style: string
  ratio: string
  uploadedImages: UploadedImageData[]
  
  // 生成状态 (统一4种)
  generationStatus: 'processing' | 'completed' | 'failed' | 'timeout'
  currentTaskId: string | null
  generatedImageUrl: string | null
  error: string | null
  
  // 流式数据 (仅GPT-4o-image)
  streamingData?: {
    progress: number
    message: string
    type: 'started' | 'progress' | 'completed' | 'error'
  }
}
```

### 2. 模型配置 (前端)

```typescript
const models = [
  { 
    id: 'gpt-4o-image', 
    name: 'GPT 4o Image',
    credits: 3,
    supportsImageInput: true,
    maxImages: 2,
    responseType: 'streaming'
  },
  { 
    id: 'flux-kontext-pro', 
    name: 'Flux Kontext Pro',
    credits: 3,
    supportsImageInput: true,
    maxImages: 1,  // 🎯 只允许1张图
    responseType: 'webhook'
  },
  { 
    id: 'imagen-4', 
    name: 'Google Imagen-4',
    credits: 3,
    supportsImageInput: false,  // 🚫 不支持图生图
    maxImages: 0,
    responseType: 'webhook'
  },
  { 
    id: 'minimax', 
    name: 'Minimax',
    credits: 1,
    supportsImageInput: false,  // 🚫 不支持图生图
    maxImages: 0,
    responseType: 'webhook'
  }
]
```

## 🔐 延迟登录机制

### 1. 登录触发点 (仅2个)

```typescript
// 🔐 触发登录的操作
const REQUIRE_LOGIN_ACTIONS = [
  'upload_image',    // 上传图片时
  'generate_image'   // 点击生成按钮时
]

// ✅ 不需要登录的操作
const FREE_ACTIONS = [
  'input_prompt',      // 输入提示词
  'select_model',      // 选择模型
  'select_style',      // 选择风格
  'select_ratio',      // 选择比例
  'view_interface'     // 浏览界面
]
```

### 2. 延迟登录流程

```typescript
// 1. 上传图片时检查登录
const handleImageUpload = async (file: File) => {
  if (!isAuthenticated) {
    setShowLoginModal(true)
    setPendingAction('upload')
    setPendingFile(file)
    return
  }
  await uploadFile(file)
}

// 2. 生成图片时检查登录
const handleGenerate = async () => {
  if (!isAuthenticated) {
    setShowLoginModal(true)
    setPendingAction('generate')
    return
  }
  
  if (userCredits < requiredCredits) {
    showCreditWarning()
    return
  }
  
  await executeGeneration()
}

// 3. 登录成功后继续操作
const handleLoginSuccess = () => {
  setShowLoginModal(false)
  setIsAuthenticated(true)
  
  if (pendingAction === 'generate') {
    executeGeneration()
  } else if (pendingAction === 'upload' && pendingFile) {
    uploadFile(pendingFile)
  }
  
  // 清理待处理状态
  setPendingAction(null)
  setPendingFile(null)
}
```

## 💰 积分管理机制

### 1. 积分计算规则

```typescript
const calculateRequiredCredits = (modelId: string, uploadedImagesCount: number) => {
  const modelCredits = getModelCredits(modelId)  // 基础积分
  const imageCredits = uploadedImagesCount * 2   // 每张图片+2积分
  return modelCredits + imageCredits
}

// 示例计算
// GPT-4o-image + 2张图片 = 3 + (2 × 2) = 7积分
// Flux + 1张图片 = 3 + (1 × 2) = 5积分
// Imagen-4 + 0张图片 = 3 + (0 × 2) = 3积分 (不支持图生图)
// Minimax + 0张图片 = 1 + (0 × 2) = 1积分 (不支持图生图)
```

### 2. 积分检查流程

```typescript
// 1. 实时显示积分消耗
const displayCredits = () => {
  if (!isAuthenticated) {
    return `预估消耗: ${requiredCredits}积分`
  } else {
    return `消耗: ${requiredCredits}积分 | 余额: ${userCredits}积分`
  }
}

// 2. 生成前检查积分
const checkCredits = () => {
  if (userCredits < requiredCredits) {
    toast.error('积分不足，请充值')
    return false
  }
  return true
}
```

## 🖼️ 图片上传机制

### 1. 上传限制逻辑

```typescript
// 根据选择的模型动态限制上传数量
const getUploadConfig = (modelId: string) => {
  const model = models.find(m => m.id === modelId)
  return {
    supportsImageInput: model?.supportsImageInput || false,
    maxImages: model?.maxImages || 0
  }
}

// ImageUpload组件接收动态配置
<ImageUpload 
  ref={imageUploadRef}
  maxImages={selectedModelData.maxImages || 2}  // 动态设置最大数量
  disabled={!selectedModelData?.supportsImageInput}
/>
```

### 2. 上传数据格式

```typescript
// 上传成功后的数据格式
interface UploadedImageData {
  url: string           // CDN URL
  upload_time: string   // ISO时间
  file_size: number     // 文件大小
  file_name: string     // 原始文件名
  upload_id: string     // 上传ID
}

// 传给API的格式
source_images: [
  {
    url: "https://cdn.example.com/image1.jpg",
    type: "reference"
  }
]
```

## 🔌 API调用流程

### 1. 统一提交接口

```typescript
// POST /api/v2/image-generator/submit
const submitGeneration = async () => {
  const request = {
    model_id: selectedModelId,
    prompt: prompt.trim(),
    style: style !== 'default' ? style : undefined,
    ratio: ratio !== '1:1' ? ratio : undefined,
    source_images: uploadedImages.map(img => ({
      url: img.url,
      type: 'reference'
    }))
  }
  
  const response = await fetch('/api/v2/image-generator/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  })
  
  // 根据响应类型处理
  const contentType = response.headers.get('content-type')
  
  if (contentType?.includes('text/event-stream')) {
    // 流式响应 (GPT-4o-image)
    await handleStreamingResponse(response)
  } else {
    // JSON响应 (其他模型)
    const result = await response.json()
    await handleWebhookResponse(result)
  }
}
```

### 2. 流式响应处理 (GPT-4o-image)

```typescript
const handleStreamingResponse = async (response: Response) => {
  setGenerationStatus('processing')
  
  const reader = response.body?.getReader()
  const decoder = new TextDecoder()
  
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    
    const chunk = decoder.decode(value)
    const lines = chunk.split('\n')
    
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = JSON.parse(line.slice(6))
        
        switch (data.type) {
          case 'started':
            setCurrentTaskId(data.taskId)
            setStreamingData({ progress: 0, message: data.message, type: 'started' })
            break
            
          case 'progress':
            setStreamingData({ progress: data.progress, message: data.message, type: 'progress' })
            break
            
          case 'completed':
            setGenerationStatus('completed')
            setGeneratedImageUrl(data.data.imageUrls[0])
            break
            
          case 'error':
            setGenerationStatus('failed')
            setError(data.message)
            break
        }
      }
    }
  }
}
```

### 3. Webhook轮询处理 (其他模型)

```typescript
const handleWebhookResponse = async (result: any) => {
  setCurrentTaskId(result.taskId)
  setGenerationStatus('processing')
  
  // 开始轮询状态
  await pollGenerationStatus(result.taskId)
}

const pollGenerationStatus = async (taskId: string) => {
  const maxAttempts = 120  // 2分钟超时
  let attempts = 0
  
  const poll = async () => {
    const response = await fetch(`/api/v2/image-generator/status/${taskId}`)
    const status = await response.json()
    
    switch (status.status) {
      case 'completed':
        setGenerationStatus('completed')
        setGeneratedImageUrl(status.imageUrl)
        break
        
      case 'failed':
        setGenerationStatus('failed')
        setError(status.errorMessage)
        break
        
      case 'processing':
        attempts++
        if (attempts < maxAttempts) {
          setTimeout(poll, 1000)  // 每秒轮询
        } else {
          setGenerationStatus('timeout')
          setError('Generation timeout')
        }
        break
    }
  }
  
  poll()
}
```

## 🔧 后端参数处理

### 1. 模型特殊处理逻辑

#### GPT-4o-image: 特殊prompt格式
```typescript
private processGPT4oImageRequest(request: GenerationRequest) {
  let fullPrompt = request.prompt
  
  // 1. 添加图片URL到prompt
  if (request.source_images?.length > 0) {
    request.source_images.forEach((img, index) => {
      fullPrompt += ` img_url_${index + 1}:${img.url}`
    })
  }
  
  // 2. 添加风格
  if (request.style && request.style !== 'No style') {
    fullPrompt += `, ${request.style} style`
  }
  
  // 3. 添加比例
  if (request.ratio && request.ratio !== '无') {
    fullPrompt += `. ${request.ratio}`
  }
  
  return { ...request, prompt: fullPrompt }
}
```

#### Flux: 风格加到prompt，使用input_image参数
```typescript
private processFluxRequest(request: GenerationRequest) {
  let finalPrompt = request.prompt
  
  // 添加风格到prompt
  if (request.style && request.style !== 'No style') {
    finalPrompt += `, ${request.style} style`
  }
  
  // Replicate API格式
  const input = {
    prompt: finalPrompt,
    aspect_ratio: request.ratio || "match_input_image"
  }
  
  // 单图片输入
  if (request.source_images?.length > 0) {
    const referenceImage = request.source_images.find(img => img.type === 'reference')
    if (referenceImage) {
      input.input_image = referenceImage.url
    }
  }
  
  return input
}
```

#### Imagen-4/Minimax: 风格加到prompt (不支持图生图)
```typescript
private processStandardRequest(request: GenerationRequest) {
  let finalPrompt = request.prompt
  
  // 添加风格到prompt
  if (request.style && request.style !== 'No style') {
    finalPrompt += `, ${request.style} style`
  }
  
  return {
    prompt: finalPrompt,
    aspect_ratio: request.ratio || "1:1"
  }
}
```

## 📊 状态管理总结

### 1. 4种统一状态

```typescript
type GenerationStatus = 'processing' | 'completed' | 'failed' | 'timeout'

// 状态转换流程
'processing' → 'completed' (成功)
'processing' → 'failed' (失败)  
'processing' → 'timeout' (超时)
```

### 2. UI状态显示

```typescript
const getStatusDisplay = (status: GenerationStatus) => {
  switch (status) {
    case 'processing':
      return { 
        icon: <Loader2 className="animate-spin" />, 
        text: 'Generating...', 
        color: 'blue' 
      }
    case 'completed':
      return { 
        icon: <CheckCircle />, 
        text: 'Completed', 
        color: 'green' 
      }
    case 'failed':
      return { 
        icon: <XCircle />, 
        text: 'Failed', 
        color: 'red' 
      }
    case 'timeout':
      return { 
        icon: <Clock />, 
        text: 'Timeout', 
        color: 'orange' 
      }
  }
}
```

### 3. 生成按钮状态

```typescript
const getButtonState = () => {
  switch (generationStatus) {
    case 'processing':
      return {
        disabled: true,
        text: 'Generating...',
        icon: <Loader2 className="animate-spin" />
      }
    case 'completed':
      return {
        disabled: false,
        text: 'Generate Again',
        icon: <Sparkles />
      }
    case 'failed':
    case 'timeout':
      return {
        disabled: false,
        text: 'Retry Generation',
        icon: <RefreshCw />
      }
    default:
      return {
        disabled: false,
        text: 'Generate',
        icon: <Sparkles />
      }
  }
}
```

## 🔄 完整数据流

### 用户操作流程
```
1. 用户进入页面 → 自由配置参数 → 实时显示积分预估
2. 用户上传图片 → 检查登录 → 上传到CDN → 更新积分计算
3. 用户点击生成 → 检查登录 → 检查积分 → 提交请求
4. API响应 → 流式处理/轮询 → 更新状态 → 显示结果
```

### 技术数据流
```
前端状态 → API请求 → 后端处理 → 模型调用 → 响应处理 → 前端更新
```

### 详细流程图
```
用户输入提示词
    ↓
选择模型 (动态更新上传限制)
    ↓
上传图片 (触发登录检查)
    ↓
配置风格/比例
    ↓
点击生成 (触发登录检查 + 积分检查)
    ↓
构建请求参数
    ↓
调用 /api/v2/image-generator/submit
    ↓
根据模型类型分流:
├─ GPT-4o-image: 流式响应
└─ 其他模型: Webhook + 轮询
    ↓
更新前端状态
    ↓
显示生成结果
```

## ⚠️ 错误处理机制

```typescript
const handleError = (error: any, context: string) => {
  console.error(`${context} error:`, error)
  
  if (error.message?.includes('Unauthorized')) {
    setShowLoginModal(true)
    toast.error('请先登录')
  } else if (error.message?.includes('credits')) {
    toast.error('积分不足，请充值')
  } else if (error.message?.includes('timeout')) {
    setGenerationStatus('timeout')
    toast.error('生成超时，请重试')
  } else {
    setGenerationStatus('failed')
    toast.error('操作失败，请重试')
  }
}
```

## 🎨 组件集成方案

### 主容器组件
```typescript
// ImageGeneratorContainer.tsx
export function ImageGeneratorContainer() {
  const { 
    state, 
    dispatch,
    handleGenerate,
    handleModelChange,
    handlePromptChange 
  } = useImageGeneratorContext()
  
  return (
    <div className="flex h-screen">
      {/* 参数面板 */}
      <ParameterPanel
        prompt={state.prompt}
        onPromptChange={handlePromptChange}
        selectedModel={state.selectedModelId}
        onModelChange={handleModelChange}
        isGenerating={state.generationStatus === 'processing'}
        onGenerate={handleGenerate}
        canGenerate={state.prompt.length > 0}
        userCredits={state.userCredits}
        requiredCredits={state.requiredCredits}
      />
      
      {/* 结果面板 */}
      <ResultSection
        status={state.generationStatus}
        imageUrl={state.generatedImageUrl}
        streamingData={state.streamingData}
        error={state.error}
      />
      
      {/* 登录模态框 */}
      <LoginModal
        isOpen={state.showLoginModal}
        onClose={() => dispatch({ type: 'HIDE_LOGIN_MODAL' })}
        onSuccess={handleLoginSuccess}
      />
    </div>
  )
}
```

## 🚀 部署和监控

### 环境配置
```env
# 认证配置
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=your-secret-key

# 模型供应商配置
GPT_4O_PROVIDER_ID=maque
FLUX_PROVIDER_ID=maque
IMAGEN_4_PROVIDER_ID=replicate
MINIMAX_PROVIDER_ID=replicate

# API密钥
MAQUE_API_KEY=your-maque-key
REPLICATE_API_TOKEN=your-replicate-token
```

### 监控指标
- **认证成功率**: 登录成功/失败比例
- **积分准确性**: 积分计算和扣除的准确性
- **生成成功率**: 各模型生成操作的成功率
- **响应时间**: API调用和生成完成时间
- **用户活跃度**: 登录用户的活跃程度

## 📈 扩展性考虑

### 认证扩展
- 多因素认证 (2FA)
- 更多第三方登录提供商
- 企业级集成 (SAML/LDAP)

### 积分扩展
- 积分等级系统 (VIP优惠)
- 积分赠送机制 (邀请奖励)
- 积分兑换功能

### 功能扩展
- 批量生图操作
- 预付费积分包
- 使用统计和分析

---

**文档版本**: v2.0  
**最后更新**: 2025-01-27  
**维护者**: Boss Peng  
**状态**: 生产就绪 