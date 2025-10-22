"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import React from 'react';
import { Sparkles, AlertCircle } from 'lucide-react';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ParameterPanel } from './ParameterPanel';
import { ImageDisplayPanel } from './ImageDisplayPanel';
import { CreditsInsufficientModal } from '@/components/ui/credits-insufficient-modal';
import { useAppContext } from '@/contexts/app';

// 移除双重memo，避免复杂的重渲染逻辑
// const MemoizedParameterPanel = React.memo(ParameterPanel);
const MemoizedImageDisplayPanel = React.memo(ImageDisplayPanel);

interface ImageGeneratorLayoutProps {
  // 从父组件接收共享的状态和方法
  isGenerating: boolean;
  generatedImages: any[];
  currentStreamingData: any;
  error: string | null;
  showCreditsModal: boolean;
  creditsInfo: any;
  generateImage: (params: any) => Promise<void>;
  clearError: () => void;
  setShowCreditsModal: (show: boolean) => void;
  userCredits?: number;
}

export function ImageGeneratorLayout({
  isGenerating,
  generatedImages,
  currentStreamingData,
  error,
  showCreditsModal,
  creditsInfo,
  generateImage,
  clearError,
  setShowCreditsModal,
  userCredits
}: ImageGeneratorLayoutProps) {
  // 移除prompt状态，让ParameterPanel完全独立管理
  const [selectedModel, setSelectedModel] = useState(() => {
    // 优先使用localStorage保存的选择，与ResponsiveImageGenerator保持一致
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ai-generator-selected-model');
      if (saved) {
        return saved;
      }
    }
    return 'gpt-4o-image';
  });
  // 移除selectedStyle和selectedRatio状态，避免不必要的重渲染
  const [isImagePanelVisible, setIsImagePanelVisible] = useState(true);
  
  // 扩展ParameterPanel的引用，包含获取style和ratio的方法
  const parameterPanelRef = useRef<{
    getUploadedImagesData: () => Array<{
      url: string;
      upload_time: string;
      file_size: number;
      file_name: string;
      upload_id: string;
    }>;
    getSelectedStyle: () => string;
    getSelectedRatio: () => string;
    getCurrentPrompt: () => string; // 新增：获取当前prompt的方法
  }>(null);
  
  // 当有新图片生成时，自动显示图片面板
  useEffect(() => {
    if (generatedImages.length > 0) {
      setIsImagePanelVisible(true);
    }
  }, [generatedImages.length]);

  // 使用 useCallback 稳定函数引用，防止子组件重渲染
  const handlePromptChange = useCallback((newPrompt: string) => {
    // 移除prompt状态更新，让ParameterPanel完全独立管理
    // 只在需要时更新ref，不触发重新渲染
  }, []); // 移除prompt依赖

  const handleModelChange = useCallback((newModel: string) => {
    //console.log('🖥️ ImageGeneratorLayout - 模型变更:', newModel);
    setSelectedModel(newModel);
    // 同步到localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('ai-generator-selected-model', newModel);
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    // 从ParameterPanel获取当前prompt
    const currentPrompt = parameterPanelRef.current?.getCurrentPrompt() || '';
    //console.log('🖥️ PC端 - 开始生成，prompt:', currentPrompt);
    if (!currentPrompt.trim()) {
      //console.log('❌ PC端 - prompt为空，退出');
      return;
    }
    
    clearError();
    
    // 获取上传的图片数据
    let source_images: Array<{ url: string; type: 'reference' | 'mask' }> | undefined;
    
    if (parameterPanelRef.current) {
      const uploadedImages = parameterPanelRef.current.getUploadedImagesData();
      //console.log('🖥️ PC端 - 上传的图片数量:', uploadedImages.length);
      
      if (uploadedImages.length > 0) {
        source_images = uploadedImages.map(img => ({
          url: img.url,
          type: 'reference' as const
        }));
      }
    }
    
    // 从ParameterPanel获取当前选择的style和ratio
    const selectedStyle = parameterPanelRef.current?.getSelectedStyle() || '';
    const selectedRatio = parameterPanelRef.current?.getSelectedRatio() || '1:1';
    console.log('🖥️ PC端 - 生成参数:', {
      model_id: selectedModel,
      prompt: currentPrompt,
      style: selectedStyle,
      ratio: selectedRatio,
      source_images_count: source_images?.length || 0
    });
    
    try {
      await generateImage({
        model_id: selectedModel,
        prompt: currentPrompt,
        style: selectedStyle || undefined,
        ratio: selectedRatio,
        source_images: source_images,
      });
      //console.log('✅ PC端 - generateImage调用成功');
    } catch (error) {
      //console.error('❌ PC端 - generateImage调用失败:', error);
    }
  }, [selectedModel, generateImage, clearError]);

  return (
    <div className="h-full flex flex-col border border-border rounded-lg overflow-hidden bg-background shadow-sm">
      {/* Header */}
      <div className="sticky top-0 z-50 border-b bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 border-blue-200 dark:border-slate-600">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <h2 className="text-xl font-semibold text-blue-900 dark:text-blue-100">AI Image Generator</h2>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="px-4 py-2">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          <ResizablePanel defaultSize={35} minSize={30} maxSize={45}>
            <ParameterPanel 
              key="parameter-panel-stable-desktop" // 添加稳定的key防止重新挂载
              ref={parameterPanelRef}
              // 移除prompt和onPromptChange，让ParameterPanel完全独立管理
              isGenerating={isGenerating}
              onGenerate={handleGenerate}
              credits={userCredits || 0}
              selectedModel={selectedModel}
              onModelChange={handleModelChange}
            />
          </ResizablePanel>
          
          <ResizableHandle className="w-3 bg-transparent hover:bg-transparent transition-all duration-200 relative group cursor-col-resize">
            {/* 分界线 - 蓝色系，更明显 */}
            <div className="absolute inset-y-0 left-1/2 w-px bg-blue-300 dark:bg-blue-600 group-hover:bg-blue-400 dark:group-hover:bg-blue-500 transition-colors duration-200" />
            
            {/* 可拖动的圆点 */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20">
              <div className="w-4 h-4 bg-white dark:bg-slate-800 border border-blue-300 dark:border-blue-600 rounded-full flex items-center justify-center shadow-sm group-hover:border-blue-500 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 group-hover:shadow-md transition-all duration-200 cursor-col-resize">
                <div className="w-1.5 h-1.5 bg-blue-400 dark:bg-blue-500 rounded-full group-hover:bg-blue-600 transition-colors duration-200" />
              </div>
            </div>
            
            {/* 悬停提示 */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 mt-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-30">
              <div className="bg-background/90 backdrop-blur-sm text-foreground px-2 py-1 rounded-md text-xs whitespace-nowrap shadow-lg border border-border/20">
                拖动调整布局
              </div>
            </div>
          </ResizableHandle>
          
          <ResizablePanel defaultSize={65} minSize={55}>
            <MemoizedImageDisplayPanel 
              isGenerating={isGenerating}
              generatedImages={generatedImages}
              currentStreamingData={currentStreamingData}
              isVisible={isImagePanelVisible}
              onVisibilityChange={setIsImagePanelVisible}
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
      
      {/* 积分不足弹窗 */}
      <CreditsInsufficientModal
        isOpen={showCreditsModal}
        onClose={() => setShowCreditsModal(false)}
        required={creditsInfo?.required}
        available={creditsInfo?.available}
      />
    </div>
  );
} 