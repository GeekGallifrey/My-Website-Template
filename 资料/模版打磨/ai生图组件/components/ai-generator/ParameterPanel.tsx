"use client";

import { useState, useEffect, useRef, forwardRef, useImperativeHandle, useLayoutEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ImageUpload } from './ImageUpload';
import { AspectRatioSelector } from './AspectRatioSelector';
import { StyleSelector } from './StyleSelector';
import { Sparkles, Coins, Info, Brush, Shuffle } from 'lucide-react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { useAppContext } from '@/contexts/app';
import React from 'react';
import { useTranslations } from 'next-intl';

// Fallback icons for models
const modelFallbackIcons = {
  'gpt-4o-image': '🧠',
  'flux-kontext-pro': '⚡',
  'google-imagen-4': '🎨',
  'minimax-image-01': '✨'
};

// Model Icon Component with fallback
const ModelIcon = ({ model, className }: { model: any, className: string }) => {
  const [imageError, setImageError] = React.useState(false);
  
  // 立即显示fallback图标，然后尝试加载真实图标
  if (imageError || !model.icon) {
    return (
      <div className={`${className} flex items-center justify-center text-sm`}>
        {modelFallbackIcons[model.id as keyof typeof modelFallbackIcons] || '🤖'}
      </div>
    );
  }
  
  return (
    <Image 
      src={model.icon} 
      alt={model.name}
      width={16}
      height={16}
      className={className}
      priority
      loading="eager"
      onError={() => setImageError(true)}
    />
  );
};

// Import the UploadedImageData type from ImageUpload
interface UploadedImageData {
  url: string;
  upload_time: string;
  file_size: number;
  file_name: string;
  upload_id: string;
}

interface ParameterPanelProps {
  // 移除prompt和onPromptChange，让组件完全独立管理
  isGenerating: boolean;
  onGenerate: () => void;
  credits?: number; // Optional since we manage our own credits
  selectedModel: string;
  onModelChange: (model: string) => void;
  // 移除selectedStyle, onStyleChange, aspectRatio, onAspectRatioChange
  // 这些状态现在在内部管理，避免父组件重渲染
  hideGenerateSection?: boolean; // 隐藏底部生成区域
}

// 暴露给父组件的方法接口 - 扩展以包含style和ratio的获取方法
export interface ParameterPanelRef {
  getUploadedImagesData: () => UploadedImageData[];
  getSelectedStyle: () => string;
  getSelectedRatio: () => string;
}

// 全局状态存储，防止组件重新挂载时状态丢失
let globalParameterState = {
  selectedStyle: '',
  selectedRatio: '1:1',
  uploadedImages: [] as UploadedImageData[],
  initialized: false,
  scrollPosition: 0, // 添加滚动位置存储
  prompt: '' // 新增：存储prompt内容
};

// 防抖 hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Prompt library based on the provided prompts
const promptLibrary = [
  "Generate an ad for a home bluetooth speaker. Add this product into a minimalist interior inspired by japanese aesthetic. The picture should have the product front and center, placed on a minimalist shelf with a concrete wall behind it. Add plants and other stylish accessories to make it feel like a photo of a home. add text: \"agi.fm\" in a minimalist sans-serif font (helvetica light). The text should be small and subtly placed in the bottom right corner. No other text or graphic elements should be present.",
  
  "Make an image of a birthday card for my mom's 50th birthday, include all the gifts that I got her illustrated as a single black ink drawing. add a headline drawn in an elegant black script: Happy 50th Birthday, Mom!",
  
  "Create a professional and visually engaging magazine cover for a lifestyle magazine called \"Urban Pulse.\" Include these featured article headlines clearly: \"10 Hidden Cafés You'll Love in NYC\" \"Minimalist Apartments: Small Spaces, Big Ideas\" \"Exclusive Interview: Behind the Scenes with Indie Band Echo District\" Use contemporary typography, vibrant colors, and include an eye-catching main photograph with a person standing in front of a city scene",
  
  "Create a clean and charming one-page restaurant menu for a cozy Italian café named \"Café Roma.\" The menu should prominently feature the café's name at the top in an elegant, inviting font. Include exactly five menu items, each with a clear, appealing illustration placed beside its name. Menu Items and Descriptions (each illustrated): Margherita Pizza Thin-crust pizza topped with fresh tomato sauce, mozzarella, basil leaves, and a drizzle of olive oil. Spaghetti Carbonara Classic spaghetti tossed in creamy egg sauce with crispy pancetta, pecorino cheese, and black pepper. Caprese Salad Slices of fresh mozzarella and ripe tomatoes, garnished with basil, balsamic glaze, and olive oil. Tiramisu Espresso-soaked ladyfingers layered with creamy mascarpone, dusted with cocoa powder. Affogato Creamy vanilla gelato served with a freshly brewed shot of espresso poured tableside. Design Elements: Surround the entire menu content with a decorative, elegant border inspired by traditional Italian motifs, such as vines, leaves, or floral patterns. Utilize a soft, warm color palette with cream, olive greens, and subtle accents of red and brown. Illustrations should be consistent, simple, and appealing, with a hand-drawn or watercolor style. Maintain clear and readable typography, differentiating dish names, descriptions, and subtle price listings.",
  
  "Create a detailed, square pixel-art image showcasing a fantasy warrior character in three distinct gear sets, each placed in its own horizontal row. Each row includes exactly six poses: Idle stance, Sword Attack, Magic Spellcasting, Defensive Block with Shield, Running, and Victory Celebration. Top Row (Starter Gear - Earth Tones): Simple leather and cloth armor in muted browns and greens, iron sword, basic wooden shield. Middle Row (Knight's Gear - Silver and Blue): Polished steel armor featuring silver plating with deep blue accents, helmet with closed visor, decorative longsword, ornate kite shield, flowing blue cape. Bottom Row (Mythic Gear - Gold and Crimson): Magnificent golden armor richly adorned with glowing crimson gemstones and fiery embellishments, flaming enchanted sword, translucent crimson magic shield, surrounded by a subtle, mystical aura. Ensure the warrior's proportions and facial features remain consistent across all poses and gear sets. Each set should clearly illustrate a progression in design complexity and visual appeal. Render each pose individually with a transparent background, neatly arranged in three horizontal rows within a square composition.",
  
  "Create a t-shirt with \"I'm silently judging your font choice\" Include subtle, playful design elements. Clearly present the shirt on both male and female models wearing the same shirt in two different colors.",
  
  "Visualize the step-by-step process of making a backstitch with a simple explanation under each image. create this in the style of war posters from world war ii in britain",
  
  "A majestic lion standing on a rocky cliff at sunset, golden hour lighting, cinematic composition, photorealistic, 8K resolution",
  
  "Cyberpunk cityscape at night with neon lights reflecting on wet streets, flying cars in the distance, futuristic architecture, moody atmosphere",
  
  "Enchanted forest with glowing mushrooms, fairy lights dancing between ancient trees, mystical fog, magical creatures hiding in shadows",
  
  "Minimalist modern kitchen with marble countertops, natural lighting through large windows, plants on windowsill, clean aesthetic",
  
  "Vintage steam locomotive crossing a stone bridge over a misty valley, dramatic clouds, golden hour lighting, detailed mechanical elements",
  
  "Abstract geometric art with vibrant colors, flowing shapes, modern digital art style, dynamic composition, high contrast",
  
  "Cozy coffee shop interior with warm lighting, wooden furniture, books on shelves, steam rising from coffee cups, inviting atmosphere"
];

const models = [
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
    maxImages: 2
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

const ParameterPanelComponent = forwardRef<ParameterPanelRef, ParameterPanelProps>(function ParameterPanel({ 
  isGenerating, 
  onGenerate, 
  credits,
  selectedModel,
  onModelChange,
  hideGenerateSection = false
}, ref) {
  const t = useTranslations('image_generator');
  const [userCredits, setUserCredits] = useState(10); // Default 10 for non-logged users
  const [uploadedImagesCount, setUploadedImagesCount] = useState(0);
  const [isLoadingCredits, setIsLoadingCredits] = useState(false); // Start as false for faster initial render
  
  // 新增：用useState管理prompt内容
  const [prompt, setPrompt] = useState(globalParameterState.prompt || '');
  // 计算生成按钮是否可用，避免依赖父组件
  const canGenerate = prompt.trim().length > 0 && !isGenerating;
  
  // 使用ref直接控制textarea和计数，完全避免React渲染周期
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const charCountRef = useRef<HTMLSpanElement>(null);
  
  // 防抖处理，但不依赖状态
  const debouncedCallback = useRef<NodeJS.Timeout>();
  
  // 使用全局状态，防止重新挂载时丢失
  const [selectedStyle, setSelectedStyleInternal] = useState(globalParameterState.selectedStyle);
  const [selectedRatio, setSelectedRatioInternal] = useState(globalParameterState.selectedRatio);
  
  // 同步到全局状态
  const setSelectedStyle = useCallback((style: string) => {
    globalParameterState.selectedStyle = style;
    setSelectedStyleInternal(style);
  }, []);
  
  const setSelectedRatio = useCallback((ratio: string) => {
    globalParameterState.selectedRatio = ratio;
    setSelectedRatioInternal(ratio);
  }, []);
  
  // 滚动容器引用
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // 初始化时从全局状态恢复
  useEffect(() => {
    if (!globalParameterState.initialized) {
      globalParameterState.initialized = true;
    } else {
      // 从全局状态恢复
      setSelectedStyleInternal(globalParameterState.selectedStyle);
      setSelectedRatioInternal(globalParameterState.selectedRatio);
    }
    // 恢复prompt
    setPrompt(globalParameterState.prompt || '');
  }, []); // 只在组件挂载时执行一次
  
  // 移除所有与prompt相关的useEffect，避免任何重新渲染
  
  // 保持父组件回调引用最新
  const onPromptChangeRef = useRef((prompt: string) => {}); // Placeholder, will be updated by parent
  
  // 添加一个完全独立的textarea初始化函数
  useEffect(() => {
    // 使用setTimeout确保DOM已经完全渲染，并且只执行一次
    const timer = setTimeout(() => {
      if (textareaRef.current && !textareaRef.current.value) {
        // 初始状态保持空值，让用户自己输入
        textareaRef.current.value = '';
        if (charCountRef.current) {
          charCountRef.current.textContent = '0 / 2000';
        }
      }
    }, 100); // 稍微延迟一点，确保DOM完全稳定
    
    return () => clearTimeout(timer);
  }, []); // 只在组件挂载时执行一次，不依赖任何props
  
  // 保存和恢复滚动位置的hook
  useLayoutEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;
    
    // 恢复滚动位置
    if (globalParameterState.scrollPosition > 0) {
      scrollContainer.scrollTop = globalParameterState.scrollPosition;
    }
    
    // 保存滚动位置
    const handleScroll = () => {
      globalParameterState.scrollPosition = scrollContainer.scrollTop;
    };
    
    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    };
  }, []);
  
  const { data: session } = useSession();
  const { setShowSignModal } = useAppContext();
  const imageUploadRef = useRef<{
    getUploadedImagesData: () => UploadedImageData[];
    getFormattedUploadedImages: () => string | null;
    clearImages: () => void;
    keepFirstNImages: (count: number) => void;
  }>(null);

  // Handle random prompt selection - 完全纯DOM操作版本
  const handleRandomPrompt = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * promptLibrary.length);
    const randomPrompt = promptLibrary[randomIndex];
    
    // 更新state和全局状态
    setPrompt(randomPrompt);
    globalParameterState.prompt = randomPrompt;
    
    // 直接更新DOM，完全避免React状态更新
    if (textareaRef.current) {
      textareaRef.current.value = randomPrompt;
    }
    
    // 直接更新文字计数
    if (charCountRef.current) {
      charCountRef.current.textContent = `${randomPrompt.length} / 2000`;
    }
    
    // 立即通知父组件，不经过状态更新
    onPromptChangeRef.current(randomPrompt);
    
    toast.success('Random prompt selected!');
  }, []);

  // 暴露方法给父组件 - 包含style和ratio的获取方法
  useImperativeHandle(ref, () => ({
    getUploadedImagesData: () => {
      const data = imageUploadRef.current?.getUploadedImagesData() || [];
      // 同步到全局状态
      globalParameterState.uploadedImages = data;
      return data;
    },
    getSelectedStyle: () => globalParameterState.selectedStyle,
    getSelectedRatio: () => globalParameterState.selectedRatio,
    getCurrentPrompt: () => prompt // 用state返回prompt
  }), [prompt]); // 添加prompt依赖，确保ref更新

  const selectedModelData = models.find(m => m.id === selectedModel);

  // 确保始终有默认值，避免渲染延迟
  const displayModel = selectedModelData || models[0];
  const displayValue = selectedModel || models[0].id;

  // Calculate total credits required: model credits + (uploaded images * 2)
  const calculateRequiredCredits = () => {
    const modelCredits = displayModel?.credits || 1;
    const imageCredits = uploadedImagesCount * 2;
    return modelCredits + imageCredits;
  };

  const requiredCredits = calculateRequiredCredits();

  // Optimized fetch user credits with better loading state
  useEffect(() => {
    const fetchUserCredits = async () => {
      if (!session?.user?.uuid) {
        setUserCredits(10); // Non-logged users get 10 credits
        setIsLoadingCredits(false);
        return;
      }

      // Check if we have cached credits (less than 10 seconds old)
      const cachedCredits = sessionStorage.getItem(`credits_${session.user.uuid}`);
      const cachedTime = sessionStorage.getItem(`credits_time_${session.user.uuid}`);
      
      if (cachedCredits && cachedTime && Date.now() - parseInt(cachedTime) < 10000) {
        setUserCredits(parseInt(cachedCredits));
        setIsLoadingCredits(false);
        return;
      }

      setIsLoadingCredits(true);
      try {
        const response = await fetch(`/api/check-user-credits?uuid=${session.user.uuid}`);
        const data = await response.json();
        
        if (data.success && data.data?.credits) {
          const credits = data.data.credits.left_credits || 0;
          setUserCredits(credits);
          // Cache the result
          sessionStorage.setItem(`credits_${session.user.uuid}`, credits.toString());
          sessionStorage.setItem(`credits_time_${session.user.uuid}`, Date.now().toString());
        } else {
          setUserCredits(0);
        }
      } catch (error) {
        console.error('Failed to fetch user credits:', error);
        setUserCredits(0);
      } finally {
        setIsLoadingCredits(false);
      }
    };

    fetchUserCredits();
  }, [session?.user?.uuid]);

  // 确保组件挂载时isLoadingCredits为false
  useEffect(() => {
    setIsLoadingCredits(false);
  }, []);

  // 确保有默认的selectedModel值
  useEffect(() => {
    if (!selectedModel && models.length > 0) {
      onModelChange(models[0].id);
    }
  }, [selectedModel, onModelChange]);

  // Update uploaded images count when needed
  const updateUploadedImagesCount = () => {
    if (imageUploadRef.current) {
      const uploadedImages = imageUploadRef.current.getUploadedImagesData();
      setUploadedImagesCount(uploadedImages.length);
      // 同步到全局状态
      globalParameterState.uploadedImages = uploadedImages;
    }
  };

  // Handle model changes and image cleanup - 这里不会因为style/ratio变化而触发
  useEffect(() => {
    const newModelData = models.find(m => m.id === selectedModel);
    
    if (newModelData && imageUploadRef.current) {
      const currentImages = imageUploadRef.current.getUploadedImagesData();
      
      // 如果新模型不支持图片输入，清空所有图片
      if (!newModelData.supportsImageInput) {
        if (currentImages.length > 0) {
          imageUploadRef.current.clearImages();
          toast.info(t('model_no_image_support', { modelName: newModelData.name }));
        }
      } 
      // 如果新模型支持图片但数量超出限制，保留前N张
      else if (currentImages.length > newModelData.maxImages) {
        imageUploadRef.current.keepFirstNImages(newModelData.maxImages);
      }
    }
    
    updateUploadedImagesCount();
  }, [selectedModel]);

  // Periodically update the uploaded images count to reflect changes
  useEffect(() => {
    const interval = setInterval(() => {
      updateUploadedImagesCount();
    }, 1000); // Check every second

    return () => clearInterval(interval);
  }, []);

  // 内部处理style变化
  const handleStyleChange = useCallback((style: string) => {
    setSelectedStyle(style); // 只更新内部状态
  }, [setSelectedStyle]);

  // 内部处理ratio变化
  const handleAspectRatioChange = useCallback((ratio: string) => {
    setSelectedRatio(ratio); // 只更新内部状态
  }, [setSelectedRatio]);

  // 检查用户登录状态
  const checkUserLogin = (): boolean => {
    if (!session?.user) {
      toast.error(t('please_sign_in_to_generate'));
      setShowSignModal(true);
      return false;
    }
    return true;
  };

  // 处理生成按钮点击
  const handleGenerateClick = async () => {
    // 首先检查用户是否已登录
    if (!checkUserLogin()) {
      return;
    }

    // 实时获取最新积分数据
    let currentCredits = userCredits;
    if (session?.user?.uuid) {
      try {
        const response = await fetch(`/api/check-user-credits?uuid=${session.user.uuid}`);
        const data = await response.json();
        if (data.success && data.data?.credits) {
          currentCredits = data.data.credits.left_credits || 0;
          setUserCredits(currentCredits); // 更新本地状态
        }
      } catch (error) {
        console.error('Failed to fetch latest credits:', error);
        // 如果获取失败，使用本地缓存的积分
      }
    }

    // 检查积分是否足够
    if (currentCredits < requiredCredits) {
      // 积分不足时跳转到定价页面
      window.open('/pricing', '_self');
      return;
    } else {
      updateUploadedImagesCount(); // Ensure we have the latest count
      onGenerate();
    }
  };

  // 处理本地prompt输入变化 - 用state管理并同步到全局
  const handlePromptInputChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = event.target.value;
    setPrompt(value);
    globalParameterState.prompt = value;
    
    // 立即更新字符计数，不使用任何异步操作
    if (charCountRef.current) {
      charCountRef.current.textContent = `${value.length} / 2000`;
    }
  }, []);

  return (
    <div className="h-full flex flex-col">
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto p-6"
        style={{ scrollBehavior: 'auto' }}
      >
        <div className="space-y-2">
          {/* Model Selection */}
          <Card className="border-0 shadow-lg bg-card/90">
            <CardHeader className="pb-1 pt-2">
              <CardTitle className="text-sm flex items-center gap-2">
                {displayModel && (
                  <ModelIcon model={displayModel} className="w-4 h-4" />
                )}
                {t('select_model')}
                {isLoadingCredits && (
                  <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin ml-auto" />
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 pb-3">
              <Select value={displayValue} onValueChange={onModelChange}>
                <SelectTrigger className="w-full h-10 flex items-center">
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      <ModelIcon model={displayModel} className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{displayModel.name}</span>
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {models.map((model) => (
                    <SelectItem key={model.id} value={model.id} className="py-2">
                      <div className="flex items-center gap-3 w-full">
                        <ModelIcon model={model} className="w-4 h-4 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">{model.name}</div>
                          <div className="text-xs text-muted-foreground truncate">{model.description}</div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Image Upload */}
          {displayModel?.supportsImageInput && (
            <Card className="border-0 shadow-lg bg-card/90">
              <CardHeader className="pb-1 pt-2">
                <CardTitle className="text-sm">{t('reference_image_optional')}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <ImageUpload 
                  key="image-upload-persistent" // 添加稳定key防止重新挂载
                  ref={imageUploadRef}
                  maxImages={displayModel.maxImages || 2}
                />
              </CardContent>
            </Card>
          )}

          {/* Prompt */}
          <Card className="border-0 shadow-lg bg-card/90">
            <CardHeader className="pb-1 pt-2">
              <CardTitle className="text-sm">{t('prompt_title')}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 pb-3">
              <div className="space-y-1">
                <div className="relative">
                  <textarea
                    key="prompt-textarea-native" // 使用原生textarea
                    placeholder={t('prompt_placeholder')}
                    onChange={handlePromptInputChange}
                    className="min-h-[80px] resize-y focus:resize-y w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={isGenerating}
                    style={{ resize: 'vertical' }}
                    ref={textareaRef}
                    // 添加更多稳定属性，防止重新渲染
                    autoComplete="off"
                    spellCheck="false"
                    data-testid="prompt-textarea"
                    // 添加更多稳定属性
                    autoFocus={false}
                    readOnly={false}
                    wrap="soft"
                    maxLength={2000}
                    value={prompt} // 绑定state
                  />
                  {/* Resize indicator */}
                  <div className="absolute bottom-1 right-1 w-4 h-4 opacity-30 pointer-events-none">
                    <div className="w-full h-full bg-muted-foreground/40" 
                         style={{
                           clipPath: 'polygon(100% 0%, 0% 100%, 100% 100%)'
                         }} 
                    />
                    <div className="absolute bottom-0 right-0 w-2 h-2 bg-muted-foreground/60" 
                         style={{
                           clipPath: 'polygon(100% 0%, 0% 100%, 100% 100%)'
                         }} 
                    />
                  </div>
                </div>
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                  <span ref={charCountRef}>{prompt.length} / 2000</span>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-6 px-2 text-xs hover:text-primary transition-colors"
                    onClick={handleRandomPrompt}
                    disabled={isGenerating}
                  >
                    <Shuffle className="h-3 w-3 mr-1" />
                    {t('random_prompt')}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Style Selection */}
          <Card className="border-0 shadow-lg bg-card/90">
            <CardHeader className="pb-1 pt-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Brush className="h-4 w-4 text-primary" />
                {t('style_title')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 pb-3">
              <StyleSelector
                key="style-selector-persistent" // 添加稳定key
                value={selectedStyle}
                onChange={handleStyleChange}
              />
            </CardContent>
          </Card>

          {/* Aspect Ratio */}
          <Card className="border-0 shadow-lg bg-card/90">
            <CardHeader className="pb-1 pt-2">
              <CardTitle className="text-sm">{t('aspect_ratio')}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 pb-3">
              <AspectRatioSelector
                key="ratio-selector-persistent" // 添加稳定key
                value={selectedRatio}
                onChange={handleAspectRatioChange}
                selectedModel={selectedModel}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Fixed Generate Section */}
      {!hideGenerateSection && (
        <div className="sticky bottom-0 p-4 bg-background/98 border-t">
          <div className="space-y-3">
            {/* Credits Display */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Coins className="h-4 w-4 text-amber-500" />
                <span>{t('credits_required')}: {requiredCredits}</span>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3 w-3 cursor-help hover:text-foreground transition-colors" />
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-xs">
                      <div className="text-xs space-y-1">
                        <div>{displayModel?.name || 'Model'} - {displayModel?.credits || 1}</div>
                        <div>{t('per_image')} - 2</div>
                        {uploadedImagesCount > 0 && (
                          <div className="text-muted-foreground">
                            ({displayModel?.credits || 1} + {uploadedImagesCount} × 2 = {requiredCredits})
                          </div>
                        )}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Badge variant={(credits || userCredits) < requiredCredits ? "destructive" : "secondary"} className="font-mono">
                {t('balance')}: {credits || userCredits}
              </Badge>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerateClick}
              disabled={isGenerating || ((credits || userCredits) >= requiredCredits && !canGenerate)}
              className={`w-full h-12 text-base font-medium transition-all duration-300 ${
                (credits || userCredits) < requiredCredits
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-lg hover:shadow-xl text-white'
                  : canGenerate && (credits || userCredits) >= requiredCredits
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl text-white'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              }`}
            >
              {isGenerating ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  {t('generating')}
                </div>
              ) : (credits || userCredits) < requiredCredits ? (
                <div className="flex items-center gap-2">
                  <Coins className="h-5 w-5" />
                  {t('get_credits')}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  {t('create_button')}
                </div>
              )}
            </Button>

            {/* Credit Warning */}
            {(credits || userCredits) < requiredCredits && (
              <div className="text-center text-sm text-destructive">
                {session?.user ? 
                  t('insufficient_credits_message') :
                  t('please_sign_in_message')
                }
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

// 直接导出组件，不再用memo包裹，保证useImperativeHandle每次prompt变化都能更新ref
export const ParameterPanel = ParameterPanelComponent; 