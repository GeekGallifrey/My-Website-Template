# 组件文件清单

本文档列出了组件复用包中的所有文件及其用途。

## 📁 文件结构

```
组件复用/
├── components/              # React 组件目录
│   ├── ai-generator/       # AI 图片生成器核心组件 (8 个文件)
│   └── ui/                 # 基础 UI 组件 (13 个文件)
├── hooks/                  # React Hooks (1 个文件)
├── types/                  # TypeScript 类型定义 (1 个文件)
├── utils/                  # 工具函数 (1 个文件)
├── examples/               # 使用示例 (1 个文件)
├── README.md               # 主文档
├── INSTALLATION.md         # 安装指南
├── COMPONENT_LIST.md       # 本文件
└── package.json            # 依赖配置
```

## 🎨 AI Generator 组件 (components/ai-generator/)

### 核心组件

1. **ImageGeneratorContainer.tsx** (39 行)
   - 主容器组件
   - 集成所有功能
   - 管理全局状态
   - 依赖: ImageGeneratorLayout, useImageGenerationV2, AppContext

2. **ImageGeneratorLayout.tsx** (224 行)
   - 可调整的左右分栏布局
   - 管理参数面板和图片展示
   - 处理用户交互
   - 依赖: ParameterPanel, ImageDisplayPanel, ResizablePanelGroup

3. **ParameterPanel.tsx** (744 行)
   - 参数输入面板
   - 模型/风格/比例选择
   - 图片上传管理
   - 积分检查和显示
   - 依赖: ModelSelector, StyleSelector, AspectRatioSelector, ImageUpload

4. **ImageDisplayPanel.tsx** (439 行)
   - 图片展示面板
   - 轮播功能
   - 下载/分享/预览
   - 支持样本图片展示
   - 依赖: ImagePreviewModal

### 子组件

5. **StyleSelector.tsx** (89 行)
   - 8种预设风格选择器
   - 图片预览网格
   - 依赖: Button

6. **AspectRatioSelector.tsx** (126 行)
   - 比例选择器
   - 根据模型动态调整可用比例
   - 可视化比例预览
   - 依赖: Button

7. **ImageUpload.tsx** (估计 200-300 行)
   - 拖拽上传组件
   - 图片预览
   - 文件大小/格式验证
   - 多图片管理

8. **ImagePreviewModal.tsx** (估计 100-150 行)
   - 全屏图片预览
   - 下载/分享功能
   - 依赖: Dialog

## 🧩 UI 基础组件 (components/ui/)

所有 UI 组件来自 [shadcn/ui](https://ui.shadcn.com),基于 Radix UI:

1. **button.tsx** - 按钮组件 (多种变体)
2. **card.tsx** - 卡片容器
3. **input.tsx** - 输入框
4. **select.tsx** - 下拉选择框
5. **textarea.tsx** - 多行文本框
6. **dialog.tsx** - 对话框/模态框
7. **progress.tsx** - 进度条
8. **badge.tsx** - 徽章标签
9. **alert.tsx** - 警告提示
10. **resizable.tsx** - 可调整大小面板
11. **scroll-area.tsx** - 滚动区域
12. **tooltip.tsx** - 工具提示
13. **label.tsx** - 表单标签
14. **separator.tsx** - 分隔线
15. **sheet.tsx** - 侧边抽屉

## 🎣 Hooks (hooks/)

### useImageGenerationV2.ts (418 行)

**用途**: 图片生成核心逻辑 Hook

**功能**:
- 提交生成请求
- 处理流式响应 (SSE)
- 处理Webhook响应 (轮询)
- 状态管理 (isGenerating, generatedImages等)
- 错误处理
- 积分检查

**返回值**:
```typescript
{
  isGenerating: boolean;
  generatedImages: GeneratedImage[];
  currentStreamingData?: StreamingData;
  error: string | null;
  showCreditsModal: boolean;
  creditsInfo: { required: number; available: number } | null;
  generateImage: (request: GenerationRequest) => Promise<void>;
  clearError: () => void;
  clearImages: () => void;
  cleanup: () => void;
  setShowCreditsModal: (show: boolean) => void;
}
```

## 📝 类型定义 (types/)

### image-generator.ts (约 300 行)

**包含的类型**:
- `GeneratedImage` - 生成的图片信息
- `StreamingData` - 流式生成数据
- `GenerationRequest` - 生成请求参数
- `AIModel` - AI 模型信息
- `ImageStyle` - 图片风格
- `AspectRatio` - 图片比例
- `UploadedImageData` - 上传的图片数据
- 所有组件的 Props 接口
- API 响应类型
- Hook 返回类型

**常量定义**:
- `AI_MODELS` - 4个AI模型配置
- `IMAGE_STYLES` - 8种风格配置
- `ALL_ASPECT_RATIOS` - 8种比例配置
- `MODEL_RATIO_CONFIGS` - 模型比例映射

## 🛠️ 工具函数 (utils/)

### index.ts (约 250 行)

**包含的函数**:

1. **样式工具**:
   - `cn()` - className 合并

2. **文件处理**:
   - `formatFileSize()` - 格式化文件大小
   - `downloadFile()` - 下载文件
   - `compressImage()` - 压缩图片
   - `getImageDimensions()` - 获取图片尺寸
   - `isValidImageUrl()` - 验证图片URL

3. **异步工具**:
   - `delay()` - 延迟函数
   - `debounce()` - 防抖
   - `throttle()` - 节流

4. **其他**:
   - `copyToClipboard()` - 复制到剪贴板
   - `generateId()` - 生成唯一ID
   - `formatDate()` - 格式化日期

## 📚 示例代码 (examples/)

### basic-usage.tsx (约 400 行)

**包含的示例**:

1. **Example1_BasicUsage** - 最简单的使用方式
2. **Example2_CustomLayout** - 自定义布局
3. **Example3_ParameterPanelOnly** - 仅参数面板
4. **Example4_ImageDisplayOnly** - 仅图片展示
5. **Example5_IntegrateIntoApp** - 集成到现有应用
6. **Example6_ResponsiveLayout** - 响应式布局
7. **Example7_WithAuthentication** - 带认证的完整示例

每个示例都包含:
- 完整的代码实现
- 详细的注释说明
- 最佳实践建议

## 📄 文档文件

### README.md (约 600 行)
- 项目概述
- 核心功能说明
- 快速开始
- 详细使用示例
- API接口要求
- 样式定制
- 国际化支持
- 注意事项

### INSTALLATION.md (约 400 行)
- 前置要求
- 快速安装步骤
- 配置指南
- API接口实现
- 故障排除
- 常见问题

### package.json
- 包信息
- 依赖列表
- 脚本命令
- 项目元数据

## 📊 统计信息

- **总文件数**: 29 个
- **组件文件**: 21 个
- **Hook 文件**: 1 个
- **类型定义**: 1 个
- **工具函数**: 1 个
- **示例代码**: 1 个
- **文档文件**: 4 个

- **总代码行数**: 约 3000+ 行
- **TypeScript 文件**: 25 个
- **Markdown 文件**: 3 个
- **JSON 文件**: 1 个

## 🔗 组件依赖关系

```
ImageGeneratorContainer (主入口)
  └── ImageGeneratorLayout
      ├── ParameterPanel
      │   ├── ModelSelector (内置)
      │   ├── StyleSelector
      │   ├── AspectRatioSelector
      │   ├── ImageUpload
      │   ├── Button, Card, Select, Textarea, Label
      │   └── Tooltip, Badge
      └── ImageDisplayPanel
          ├── ImagePreviewModal
          ├── Card, Button, Badge
          └── (样本图片数据)

useImageGenerationV2 (核心 Hook)
  ├── 被 ImageGeneratorContainer 使用
  └── 可独立使用于自定义实现
```

## 📦 外部依赖

### 核心依赖
- next (^14.0.0 || ^15.0.0)
- react (^18.0.0 || ^19.0.0)
- lucide-react (图标)
- sonner (Toast 通知)
- next-auth (认证)
- next-intl (国际化)

### UI 依赖 (Radix UI)
- @radix-ui/react-dialog
- @radix-ui/react-select
- @radix-ui/react-label
- @radix-ui/react-progress
- @radix-ui/react-tooltip
- @radix-ui/react-separator
- @radix-ui/react-tabs
- @radix-ui/react-slot
- @radix-ui/react-dropdown-menu
- @radix-ui/react-alert-dialog

### 工具依赖
- clsx (className 组合)
- tailwind-merge (Tailwind 类合并)
- class-variance-authority (组件变体)
- tailwindcss-animate (动画)

## 🎯 使用优先级建议

### 必须使用的文件
1. ✅ ImageGeneratorContainer.tsx (如果需要完整功能)
2. ✅ useImageGenerationV2.ts (核心逻辑)
3. ✅ image-generator.ts (类型定义)
4. ✅ utils/index.ts (工具函数,至少需要 `cn`)

### 根据需求选择
- 🔧 如果需要自定义布局: ImageGeneratorLayout.tsx
- 🔧 如果只需要参数输入: ParameterPanel.tsx
- 🔧 如果只需要图片展示: ImageDisplayPanel.tsx
- 🔧 UI 组件: 根据实际使用的组件选择

### 可选文件
- 📖 README.md - 参考文档
- 📖 INSTALLATION.md - 安装指南
- 💡 examples/basic-usage.tsx - 学习示例

## 🚀 最小化集成

如果你想要最小化的集成,只需要:

1. **必需的组件** (3个):
   - ImageGeneratorContainer.tsx
   - ImageGeneratorLayout.tsx
   - ParameterPanel.tsx + 其依赖的子组件

2. **必需的 Hook** (1个):
   - useImageGenerationV2.ts

3. **必需的类型** (1个):
   - types/image-generator.ts

4. **必需的工具** (1个):
   - utils/index.ts (至少包含 `cn` 函数)

5. **必需的 UI 组件** (约10个):
   - button, card, input, select, textarea
   - dialog, progress, badge, alert, resizable

**总计**: 约 16-20 个文件即可实现核心功能!

## 📝 注意事项

1. **路径调整**: 复制文件后需要调整导入路径
2. **API 实现**: 需要实现对应的后端API
3. **认证集成**: 根据项目需求配置认证系统
4. **样式定制**: 可以通过 Tailwind 配置自定义主题
5. **国际化**: 可以移除或配置 next-intl

## 💡 下一步

- ✅ 检查 INSTALLATION.md 开始安装
- ✅ 查看 README.md 了解详细功能
- ✅ 参考 examples/basic-usage.tsx 学习使用
- ✅ 根据需求自定义和扩展

---

最后更新: 2025-10-22
版本: 1.0.0
