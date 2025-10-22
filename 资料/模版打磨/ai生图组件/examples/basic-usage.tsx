/**
 * AI Image Generator - Basic Usage Example
 *
 * 这个文件展示了如何在 Next.js 项目中使用 AI Image Generator 组件
 */

"use client";

import React from 'react';
import { ImageGeneratorContainer } from '../components/ai-generator/ImageGeneratorContainer';

/**
 * 示例 1: 最简单的使用方式
 *
 * 直接使用 ImageGeneratorContainer 组件即可
 * 组件内部会处理所有的状态管理和API调用
 */
export function Example1_BasicUsage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container mx-auto">
        <h1 className="text-3xl font-bold mb-6">AI Image Generator</h1>
        <ImageGeneratorContainer />
      </div>
    </div>
  );
}

/**
 * 示例 2: 使用自定义布局
 *
 * 如果需要更多控制,可以直接使用 useImageGenerationV2 Hook
 * 和 ImageGeneratorLayout 组件
 */
import { useImageGenerationV2 } from '../hooks/useImageGenerationV2';
import { ImageGeneratorLayout } from '../components/ai-generator/ImageGeneratorLayout';

export function Example2_CustomLayout() {
  const {
    isGenerating,
    generatedImages,
    currentStreamingData,
    error,
    showCreditsModal,
    creditsInfo,
    generateImage,
    clearError,
    setShowCreditsModal,
  } = useImageGenerationV2(() => {
    console.log('Generation completed, refresh user info');
    // 这里可以刷新用户信息、积分等
  });

  return (
    <div className="w-full h-screen">
      <ImageGeneratorLayout
        isGenerating={isGenerating}
        generatedImages={generatedImages}
        currentStreamingData={currentStreamingData}
        error={error}
        showCreditsModal={showCreditsModal}
        creditsInfo={creditsInfo}
        generateImage={generateImage}
        clearError={clearError}
        setShowCreditsModal={setShowCreditsModal}
        userCredits={100} // 从你的用户系统获取
      />
    </div>
  );
}

/**
 * 示例 3: 仅使用参数面板
 *
 * 如果你只需要参数输入界面,可以单独使用 ParameterPanel
 */
import { useState, useRef } from 'react';
import { ParameterPanel, type ParameterPanelRef } from '../components/ai-generator/ParameterPanel';

export function Example3_ParameterPanelOnly() {
  const [selectedModel, setSelectedModel] = useState('gpt-4o-image');
  const [isGenerating, setIsGenerating] = useState(false);
  const parameterPanelRef = useRef<ParameterPanelRef>(null);

  const handleGenerate = async () => {
    // 获取所有参数
    const prompt = parameterPanelRef.current?.getCurrentPrompt() || '';
    const style = parameterPanelRef.current?.getSelectedStyle() || '';
    const ratio = parameterPanelRef.current?.getSelectedRatio() || '1:1';
    const uploadedImages = parameterPanelRef.current?.getUploadedImagesData() || [];

    console.log('Generate with:', {
      model: selectedModel,
      prompt,
      style,
      ratio,
      images: uploadedImages
    });

    setIsGenerating(true);

    // 调用你的API
    try {
      const response = await fetch('/api/v2/image-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model_id: selectedModel,
          prompt,
          style,
          ratio,
          source_images: uploadedImages.map(img => ({
            url: img.url,
            type: 'reference'
          }))
        })
      });

      const result = await response.json();
      console.log('Generation result:', result);
    } catch (error) {
      console.error('Generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Custom Parameter Panel</h1>
      <ParameterPanel
        ref={parameterPanelRef}
        isGenerating={isGenerating}
        onGenerate={handleGenerate}
        credits={100}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
      />
    </div>
  );
}

/**
 * 示例 4: 使用图片展示面板
 *
 * 单独使用 ImageDisplayPanel 来展示已生成的图片
 */
import { ImageDisplayPanel } from '../components/ai-generator/ImageDisplayPanel';
import type { GeneratedImage } from '../types/image-generator';

export function Example4_ImageDisplayOnly() {
  const [images] = useState<GeneratedImage[]>([
    {
      id: '1',
      url: 'https://example.com/image1.jpg',
      prompt: 'A beautiful sunset over the ocean',
      model: 'gpt-4o-image',
      style: 'realistic',
      ratio: '16:9',
      createdAt: new Date().toISOString(),
      status: 'completed'
    },
    // 更多图片...
  ]);

  return (
    <div className="w-full h-screen">
      <ImageDisplayPanel
        isGenerating={false}
        generatedImages={images}
        isVisible={true}
      />
    </div>
  );
}

/**
 * 示例 5: 集成到现有项目
 *
 * 展示如何在已有的应用中集成图片生成器
 */
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

export function Example5_IntegrateIntoApp() {
  return (
    <div className="container mx-auto p-6">
      <Tabs defaultValue="generator" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="generator">Generator</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="generator" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Image Generator</CardTitle>
              <CardDescription>
                Create amazing images with AI in seconds
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ImageGeneratorContainer />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gallery" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Your Gallery</CardTitle>
              <CardDescription>
                View all your generated images
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Your gallery component */}
              <p className="text-muted-foreground">Gallery content here...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
              <CardDescription>
                Manage your preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Your settings */}
              <p className="text-muted-foreground">Settings content here...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

/**
 * 示例 6: 响应式布局
 *
 * 展示如何实现移动端友好的布局
 */
export function Example6_ResponsiveLayout() {
  return (
    <div className="min-h-screen bg-background">
      {/* 移动端: 垂直堆叠 */}
      <div className="lg:hidden p-4">
        <h1 className="text-2xl font-bold mb-4">AI Image Generator</h1>
        <ImageGeneratorContainer />
      </div>

      {/* 桌面端: 全屏布局 */}
      <div className="hidden lg:block h-screen p-6">
        <div className="h-full flex flex-col">
          <h1 className="text-3xl font-bold mb-6">AI Image Generator</h1>
          <div className="flex-1">
            <ImageGeneratorContainer />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 示例 7: 带认证的完整示例
 *
 * 展示如何结合 next-auth 使用
 */
import { useSession } from 'next-auth/react';
import { Button } from '../components/ui/button';

export function Example7_WithAuthentication() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              Please sign in to use the AI Image Generator
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => {/* trigger sign in */}} className="w-full">
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">AI Image Generator</h1>
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground">
              Welcome, {session.user?.name}
            </p>
            <Button variant="outline" onClick={() => {/* sign out */}}>
              Sign Out
            </Button>
          </div>
        </div>
        <ImageGeneratorContainer />
      </div>
    </div>
  );
}

/**
 * 默认导出: 展示所有示例
 */
export default function AllExamples() {
  const [activeExample, setActiveExample] = useState<string>('example1');

  const examples = [
    { id: 'example1', name: 'Basic Usage', component: Example1_BasicUsage },
    { id: 'example2', name: 'Custom Layout', component: Example2_CustomLayout },
    { id: 'example3', name: 'Parameter Panel Only', component: Example3_ParameterPanelOnly },
    { id: 'example4', name: 'Image Display Only', component: Example4_ImageDisplayOnly },
    { id: 'example5', name: 'Integrate Into App', component: Example5_IntegrateIntoApp },
    { id: 'example6', name: 'Responsive Layout', component: Example6_ResponsiveLayout },
    { id: 'example7', name: 'With Authentication', component: Example7_WithAuthentication },
  ];

  const ActiveComponent = examples.find(e => e.id === activeExample)?.component || Example1_BasicUsage;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold mb-4">AI Image Generator Examples</h1>
          <div className="flex flex-wrap gap-2">
            {examples.map(example => (
              <Button
                key={example.id}
                variant={activeExample === example.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveExample(example.id)}
              >
                {example.name}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <div className="container mx-auto">
        <ActiveComponent />
      </div>
    </div>
  );
}
