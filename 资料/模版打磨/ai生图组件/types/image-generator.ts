/**
 * AI Image Generator - TypeScript Type Definitions
 *
 * 这个文件包含了图片生成器的所有类型定义
 */

// ============ 生成相关类型 ============

/**
 * 生成的图片信息
 */
export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  model: string;
  style?: string;
  ratio?: string;
  createdAt: string;
  status: 'processing' | 'completed' | 'failed' | 'timeout';
}

/**
 * 流式生成数据
 */
export interface StreamingData {
  progress: number;
  message: string;
  imageUrl?: string;
}

/**
 * 图片生成请求参数
 */
export interface GenerationRequest {
  model_id: string;
  prompt: string;
  style?: string;
  ratio?: string;
  source_images?: Array<{
    url: string;
    type: 'reference' | 'mask';
  }>;
  model_params?: Record<string, any>;
}

// ============ 模型相关类型 ============

/**
 * AI 模型信息
 */
export interface AIModel {
  id: string;
  name: string;
  description: string;
  icon?: string;
  credits: number;
  supportsImageInput: boolean;
  maxImages: number;
}

/**
 * 模型配置
 */
export const AI_MODELS: AIModel[] = [
  {
    id: 'gpt-4o-image',
    name: 'GPT 4o Image',
    description: 'Advanced AI with superior understanding',
    icon: '/imgs/icons/gpt-icon.png',
    credits: 3,
    supportsImageInput: true,
    maxImages: 2
  },
  {
    id: 'flux-kontext-pro',
    name: 'Flux Kontext Pro',
    description: 'Professional quality with context awareness',
    icon: '/imgs/icons/flux-icon.png',
    credits: 3,
    supportsImageInput: true,
    maxImages: 1
  },
  {
    id: 'google-imagen-4',
    name: 'Google Imagen 4',
    description: 'Fast generation with Google AI',
    icon: '/imgs/icons/gemini-icon.png',
    credits: 3,
    supportsImageInput: false,
    maxImages: 0
  },
  {
    id: 'minimax-image-01',
    name: 'Minimax Image01',
    description: 'Cost-effective text-to-image generation',
    icon: '/imgs/icons/minimax-icon.png',
    credits: 1,
    supportsImageInput: false,
    maxImages: 0
  },
];

// ============ 风格相关类型 ============

/**
 * 图片风格选项
 */
export interface ImageStyle {
  id: string;
  name: string;
  image: string;
}

/**
 * 预设风格列表
 */
export const IMAGE_STYLES: ImageStyle[] = [
  { id: 'default', name: 'Default', image: '/imgs/default.webp' },
  { id: 'japanese-anime', name: 'Anime', image: '/imgs/anime.webp' },
  { id: 'action-figure', name: 'Figure', image: '/imgs/figure.webp' },
  { id: 'pixel-art', name: 'Pixel', image: '/imgs/pixel.webp' },
  { id: 'hand-drawn-outline', name: 'Sketch', image: '/imgs/sketch.webp' },
  { id: 'minecraft', name: 'Cube', image: '/imgs/cube.webp' },
  { id: 'lego-style', name: 'Brick', image: '/imgs/brick.webp' },
  { id: 'handmade-3d', name: '3D Clay', image: '/imgs/3dclay.webp' },
];

// ============ 比例相关类型 ============

/**
 * 图片比例选项
 */
export interface AspectRatio {
  value: string;
  label: string;
  width: number;
  height: number;
  isAuto?: boolean;
}

/**
 * 所有支持的比例
 */
export const ALL_ASPECT_RATIOS: AspectRatio[] = [
  { value: 'match_input_image', label: 'Auto', width: 40, height: 40, isAuto: true },
  { value: '1:1', label: '1:1', width: 40, height: 40 },
  { value: '16:9', label: '16:9', width: 48, height: 27 },
  { value: '9:16', label: '9:16', width: 27, height: 48 },
  { value: '3:2', label: '3:2', width: 45, height: 30 },
  { value: '2:3', label: '2:3', width: 30, height: 45 },
  { value: '3:4', label: '3:4', width: 33, height: 44 },
  { value: '4:3', label: '4:3', width: 44, height: 33 },
];

/**
 * 模型比例配置
 */
export interface ModelRatioConfig {
  defaultRatio: string;
  supportedRatios: string[];
}

/**
 * 各模型支持的比例配置
 */
export const MODEL_RATIO_CONFIGS: Record<string, ModelRatioConfig> = {
  'gpt-4o-image': {
    defaultRatio: '1:1',
    supportedRatios: ['1:1', '3:2', '2:3']
  },
  'google-imagen-4': {
    defaultRatio: '1:1',
    supportedRatios: ['1:1', '16:9', '9:16', '3:4', '4:3']
  },
  'flux-kontext-pro': {
    defaultRatio: 'match_input_image',
    supportedRatios: ['match_input_image', '1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3']
  },
  'minimax-image-01': {
    defaultRatio: '1:1',
    supportedRatios: ['1:1', '3:4', '4:3', '16:9', '9:16', '3:2', '2:3']
  }
};

// ============ 上传相关类型 ============

/**
 * 已上传的图片数据
 */
export interface UploadedImageData {
  url: string;
  upload_time: string;
  file_size: number;
  file_name: string;
  upload_id: string;
}

// ============ 组件 Props 类型 ============

/**
 * 图片生成器容器 Props
 */
export interface ImageGeneratorContainerProps {
  className?: string;
}

/**
 * 图片生成器布局 Props
 */
export interface ImageGeneratorLayoutProps {
  isGenerating: boolean;
  generatedImages: GeneratedImage[];
  currentStreamingData?: StreamingData;
  error: string | null;
  showCreditsModal: boolean;
  creditsInfo: { required: number; available: number } | null;
  generateImage: (params: GenerationRequest) => Promise<void>;
  clearError: () => void;
  setShowCreditsModal: (show: boolean) => void;
  userCredits?: number;
}

/**
 * 参数面板 Props
 */
export interface ParameterPanelProps {
  isGenerating: boolean;
  onGenerate: () => void;
  credits?: number;
  selectedModel: string;
  onModelChange: (model: string) => void;
  hideGenerateSection?: boolean;
}

/**
 * 参数面板引用接口
 */
export interface ParameterPanelRef {
  getUploadedImagesData: () => UploadedImageData[];
  getSelectedStyle: () => string;
  getSelectedRatio: () => string;
  getCurrentPrompt: () => string;
}

/**
 * 图片展示面板 Props
 */
export interface ImageDisplayPanelProps {
  isGenerating: boolean;
  generatedImages?: GeneratedImage[];
  currentStreamingData?: StreamingData;
  isVisible?: boolean;
  onVisibilityChange?: (visible: boolean) => void;
  isMobile?: boolean;
}

/**
 * 风格选择器 Props
 */
export interface StyleSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

/**
 * 比例选择器 Props
 */
export interface AspectRatioSelectorProps {
  value: string;
  onChange: (value: string) => void;
  selectedModel?: string;
}

/**
 * 图片上传 Props
 */
export interface ImageUploadProps {
  maxImages?: number;
  maxSizePerImage?: number; // in bytes
  acceptedFormats?: string[];
}

/**
 * 图片预览模态框 Props
 */
export interface ImagePreviewModalProps {
  image: GeneratedImage | null;
  isOpen: boolean;
  onClose: () => void;
}

// ============ API 响应类型 ============

/**
 * API 成功响应
 */
export interface APISuccessResponse<T = any> {
  success: true;
  data: T;
}

/**
 * API 错误响应
 */
export interface APIErrorResponse {
  success: false;
  error: string;
  code?: string;
}

/**
 * 积分不足响应
 */
export interface InsufficientCreditsResponse {
  required: number;
  available: number;
  error: string;
}

/**
 * 任务状态响应
 */
export interface TaskStatusResponse {
  status: 'pending' | 'processing' | 'completed' | 'failed';
  imageUrl?: string;
  displayUrl?: string;
  taskId: string;
  prompt: string;
  modelId: string;
  createdAt: string;
  errorMessage?: string;
}

/**
 * 流式事件类型
 */
export type StreamEventType = 'started' | 'progress' | 'completed' | 'error' | 'done';

/**
 * 流式事件数据
 */
export interface StreamEventData {
  type: StreamEventType;
  progress?: number;
  message?: string;
  taskId?: string;
  data?: {
    imageUrls?: string[];
    originalPrompt?: string;
    model?: string;
  };
}

// ============ Hook 返回类型 ============

/**
 * useImageGenerationV2 返回值
 */
export interface UseImageGenerationV2Return {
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
