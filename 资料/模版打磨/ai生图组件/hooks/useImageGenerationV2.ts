"use client";

import { useState, useCallback, useRef } from 'react';

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  model: string;
  style?: string;
  ratio?: string;
  createdAt: string;
  status: 'processing' | 'completed' | 'failed' | 'timeout';
}

interface StreamingData {
  progress: number;
  message: string;
  imageUrl?: string;
}

interface GenerationRequest {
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

export function useImageGenerationV2(onGenerationComplete?: () => void) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [currentStreamingData, setCurrentStreamingData] = useState<StreamingData | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [showCreditsModal, setShowCreditsModal] = useState(false);
  const [creditsInfo, setCreditsInfo] = useState<{ required: number; available: number } | null>(null);
  
  const eventSourceRef = useRef<EventSource | null>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 清理资源
  const cleanup = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  // 提交生成请求
  const generateImage = useCallback(async (request: GenerationRequest) => {
    try {
      setIsGenerating(true);
      setError(null);
      setCurrentStreamingData({ progress: 0, message: 'Submitting task...' });

      // 调用V2生成API
      const response = await fetch('/api/v2/image-generator', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        // 尝试解析错误信息
        try {
          const errorResult = await response.json();
          
          // 检查是否是积分不足错误
          if (response.status === 402) {
            //console.log('💰 积分不足，显示弹窗:', errorResult);
            setCreditsInfo({
              required: errorResult.required || 0,
              available: errorResult.available || 0
            });
            setShowCreditsModal(true);
            setIsGenerating(false);
            setCurrentStreamingData(undefined);
            return; // 不抛出错误，而是显示弹窗
          }
          
          throw new Error(errorResult.error || 'Submission failed');
        } catch (parseError) {
          if (response.status === 402) {
            setShowCreditsModal(true);
            setIsGenerating(false);
            setCurrentStreamingData(undefined);
            return;
          }
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      }

      // 🎯 提交成功后立即刷新积分（积分已被扣除）
      //console.log('✅ 任务提交成功，立即刷新积分余额');
      onGenerationComplete?.();

      // 检查是否是流式响应
      const contentType = response.headers.get('content-type');
      //console.log('📋 响应类型:', contentType);
      
      if (contentType?.includes('text/event-stream')) {
        // 流式响应 - 直接处理流
        //console.log('🌊 处理流式响应');
        await handleStreamingResponseDirect(response);
      } else {
        // 非流式响应 - 解析 JSON
        //console.log('📄 处理 JSON 响应');
        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.error || 'Submission failed');
        }
        
        if (result.type === 'webhook') {
          // Webhook响应 - 开始轮询状态
          await handleWebhookResponse(result.taskId);
        } else {
          throw new Error('Unknown response type');
        }
      }

    } catch (error: any) {
      //console.error('生成失败:', error);
      setError(error.message);
      setIsGenerating(false);
      setCurrentStreamingData(undefined);
      
      // 🔄 如果生成失败，也刷新积分（可能需要退还积分）
      //console.log('❌ 生成失败，刷新积分余额');
      onGenerationComplete?.();
    }
  }, [onGenerationComplete]);

  // 处理直接的流式响应
  const handleStreamingResponseDirect = useCallback(async (response: Response) => {
    try {
      if (!response.body) {
        throw new Error('No response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6).trim();
            
            // 跳过 [DONE] 标记
            if (jsonStr === '[DONE]') {
              continue;
            }
            
            try {
              console.log('🔍 SSE data:', jsonStr);
              const data = JSON.parse(jsonStr);
              console.log('✅ Parse success:', data);
              
              switch (data.type) {
                case 'started':
                  console.log('🎬 Receive started event');
                  setCurrentStreamingData({
                    progress: data.progress || 0,
                    message: data.message || 'Generating...'
                  });
                  break;
                  
                case 'progress':
                  console.log('📈 Receive progress event:', data.progress);
                  setCurrentStreamingData(prev => ({
                    ...prev,
                    progress: data.progress || 0,
                    message: data.message || 'Generating...'
                  }));
                  break;
                  
                case 'completed':
                  //console.log('🎉 Receive completed event:', data);
                  if (data.data?.imageUrls?.[0]) {
                    const newImage: GeneratedImage = {
                      id: data.taskId || Date.now().toString(),
                      url: data.data.imageUrls[0],
                      prompt: data.data.originalPrompt || 'Generated image',
                      model: data.data.model || 'gpt-4o-image',
                      createdAt: new Date().toISOString(),
                      status: 'completed'
                    };
                    setGeneratedImages(prev => [newImage, ...prev]);
                    //console.log('✅ 图片已添加到列表:', newImage.url);
                    //console.log('📝 原始提示词:', data.data.originalPrompt);
                  } else {
                    //console.warn('⚠️ 完成事件中没有找到图片 URL:', data);
                  }
                  setIsGenerating(false);
                  setCurrentStreamingData(undefined);
                  return; // 完成后退出
                  
                case 'error':
                  //console.error('❌ 收到错误事件:', data);
                  throw new Error(data.message || 'Generation failed');
                  
                case 'done':
                  //console.log('🏁 流式传输结束');
                  setIsGenerating(false);
                  setCurrentStreamingData(undefined);
                  return;
                  
                default:
                  //console.log('🤔 未知事件类型:', data.type, data);
              }
            } catch (parseError) {
              //console.error('❌ 解析 SSE 数据失败:', parseError);
              //console.error('原始数据:', jsonStr);
              // 检查是否是不完整的 JSON
              if (jsonStr.includes('"type"') && !jsonStr.endsWith('}')) {
                //console.warn('⚠️ 可能是不完整的 JSON，跳过处理');
                return; // 跳过不完整的数据
              }
            }
          }
        }
      }

    } catch (error: any) {
      //console.error('流式处理失败:', error);
      setError(error.message);
      setIsGenerating(false);
      setCurrentStreamingData(undefined);
    }
  }, []);

  // 处理流式响应（GPT-4o-image）- 保留原方法作为备用
  const handleStreamingResponse = useCallback(async (taskId: string) => {
    try {
      // 创建 EventSource 连接
      const eventSource = new EventSource(`/api/v2/image-generator/stream`, {
        withCredentials: true,
      });
      
      eventSourceRef.current = eventSource;

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          switch (data.type) {
            case 'started':
              setCurrentStreamingData({
                progress: data.progress || 0,
                message: data.message || 'Generating...'
              });
              break;
              
            case 'progress':
              setCurrentStreamingData(prev => ({
                ...prev,
                progress: data.progress || 0,
                message: data.message || 'Generating...'
              }));
              break;
              
            case 'completed':
              if (data.data?.imageUrls?.[0]) {
                const newImage: GeneratedImage = {
                  id: data.taskId || Date.now().toString(),
                  url: data.data.imageUrls[0],
                  prompt: data.data.originalPrompt || 'Generated image',
                  model: data.data.model || 'gpt-4o-image',
                  createdAt: new Date().toISOString(),
                  status: 'completed'
                };
                setGeneratedImages(prev => [newImage, ...prev]);
              }
              setIsGenerating(false);
              setCurrentStreamingData(undefined);
              break;
              
            case 'error':
              throw new Error(data.message || 'Generation failed');
              
            case 'done':
              eventSource.close();
              break;
          }
        } catch (error) {
          //console.error('解析流数据失败:', error);
        }
      };

      eventSource.onerror = (error) => {
        //console.error('EventSource 错误:', error);
        setError('Connection interrupted, please try again');
        setIsGenerating(false);
        setCurrentStreamingData(undefined);
        eventSource.close();
      };

    } catch (error: any) {
      //console.error('流式处理失败:', error);
      setError(error.message);
      setIsGenerating(false);
      setCurrentStreamingData(undefined);
    }
  }, []);

  // 处理Webhook响应（Replicate等）
  const handleWebhookResponse = useCallback(async (taskId: string) => {
    try {
      let attempts = 0;
      const maxAttempts = 60; // 最多轮询60次（5分钟）
      
      pollingIntervalRef.current = setInterval(async () => {
        attempts++;
        
        try {
          const response = await fetch(`/api/v2/image-generator/status/${taskId}`);
          const statusData = await response.json();
          
          if (!response.ok) {
            throw new Error(statusData.error || 'Query status failed');
          }
          
          // 更新进度
          const progress = Math.min(10 + (attempts * 1.5), 90);
          setCurrentStreamingData({
            progress,
            message: `Processing... (${attempts}/${maxAttempts})`
          });
          
          if (statusData.status === 'completed' && statusData.imageUrl) {
            // 生成完成
            const newImage: GeneratedImage = {
              id: statusData.taskId,
              url: statusData.displayUrl || statusData.imageUrl,
              prompt: statusData.prompt,
              model: statusData.modelId,
              createdAt: statusData.createdAt,
              status: 'completed'
            };
            
            setGeneratedImages(prev => [newImage, ...prev]);
            setIsGenerating(false);
            setCurrentStreamingData(undefined);
            
            if (pollingIntervalRef.current) {
              clearInterval(pollingIntervalRef.current);
              pollingIntervalRef.current = null;
            }
          } else if (statusData.status === 'failed') {
            throw new Error(statusData.errorMessage || 'Generation failed');
            
          } else if (attempts >= maxAttempts) {
            throw new Error('Generation timeout, please try again');
          }
          
        } catch (error: any) {
          //console.error('轮询状态失败:', error);
          setError(error.message);
          setIsGenerating(false);
          setCurrentStreamingData(undefined);
          
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
          }
        }
      }, 5000); // 每5秒轮询一次
      
    } catch (error: any) {
      //console.error('Webhook处理失败:', error);
      setError(error.message);
      setIsGenerating(false);
      setCurrentStreamingData(undefined);
    }
  }, []);

  // 清空错误
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // 清空生成的图片
  const clearImages = useCallback(() => {
    setGeneratedImages([]);
  }, []);

  return {
    isGenerating,
    generatedImages,
    currentStreamingData,
    error,
    showCreditsModal,
    creditsInfo,
    generateImage,
    clearError,
    clearImages,
    cleanup,
    setShowCreditsModal
  };
} 