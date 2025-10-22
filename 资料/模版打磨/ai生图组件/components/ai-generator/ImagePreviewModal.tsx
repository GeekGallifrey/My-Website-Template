"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, X, ZoomIn, ZoomOut, Heart, Share, Copy, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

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

interface ImagePreviewModalProps {
  image: GeneratedImage | null;
  isOpen: boolean;
  onClose: () => void;
}

// 手势处理Hook
const useGestures = (
  containerRef: React.RefObject<HTMLDivElement>,
  imageRef: React.RefObject<HTMLImageElement>,
  zoom: number,
  setZoom: (zoom: number) => void,
  isMobile: boolean
) => {
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [lastPinchDistance, setLastPinchDistance] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideControlsTimer = useRef<NodeJS.Timeout>();

  // 显示/隐藏控制按钮
  const showControls = useCallback(() => {
    setControlsVisible(true);
    if (hideControlsTimer.current) {
      clearTimeout(hideControlsTimer.current);
    }
    hideControlsTimer.current = setTimeout(() => {
      setControlsVisible(false);
    }, 3000);
  }, []);

  // 重置显示状态
  const resetView = useCallback(() => {
    setZoom(1);
    setPanOffset({ x: 0, y: 0 });
  }, [setZoom]);

  // 获取两点间距离
  const getDistance = (touch1: Touch, touch2: Touch) => {
    return Math.sqrt(
      Math.pow(touch2.clientX - touch1.clientX, 2) +
      Math.pow(touch2.clientY - touch1.clientY, 2)
    );
  };

  // 触摸开始
  const handleTouchStart = useCallback((e: TouchEvent) => {
    showControls();
    
    if (e.touches.length === 1) {
      // 单指平移
      const touch = e.touches[0];
      setPanStart({ x: touch.clientX - panOffset.x, y: touch.clientY - panOffset.y });
      setIsPanning(true);
    } else if (e.touches.length === 2) {
      // 双指缩放
      const distance = getDistance(e.touches[0], e.touches[1]);
      setLastPinchDistance(distance);
      setIsPanning(false);
    }
  }, [panOffset, showControls]);

  // 触摸移动
  const handleTouchMove = useCallback((e: TouchEvent) => {
    e.preventDefault();
    
    if (e.touches.length === 1 && isPanning && zoom > 1) {
      // 单指平移（仅在放大时）
      const touch = e.touches[0];
      setPanOffset({
        x: touch.clientX - panStart.x,
        y: touch.clientY - panStart.y
      });
    } else if (e.touches.length === 2) {
      // 双指缩放
      const distance = getDistance(e.touches[0], e.touches[1]);
      if (lastPinchDistance > 0) {
        const scale = distance / lastPinchDistance;
        const newZoom = Math.min(Math.max(zoom * scale, 0.5), 3);
        setZoom(newZoom);
        
        // 缩放回到1时重置平移
        if (newZoom <= 1) {
          setPanOffset({ x: 0, y: 0 });
        }
      }
      setLastPinchDistance(distance);
    }
  }, [isPanning, zoom, panStart, lastPinchDistance, setZoom]);

  // 触摸结束
  const handleTouchEnd = useCallback(() => {
    setIsPanning(false);
    setLastPinchDistance(0);
  }, []);

  // 绑定事件监听器
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isMobile) return;

    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd);

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [containerRef, isMobile, handleTouchStart, handleTouchMove, handleTouchEnd]);

  // 初始显示控制按钮
  useEffect(() => {
    if (isMobile) {
      showControls();
    }
  }, [isMobile, showControls]);

  return {
    panOffset,
    controlsVisible,
    showControls,
    resetView
  };
};

export function ImagePreviewModal({ image, isOpen, onClose }: ImagePreviewModalProps) {
  const [zoom, setZoom] = useState(1);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const { panOffset, controlsVisible, showControls, resetView } = useGestures(
    containerRef,
    imageRef,
    zoom,
    setZoom,
    isMobile
  );

  // 检测移动端
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 重置状态当图片改变时
  useEffect(() => {
    if (image) {
      resetView();
      setShowDetails(false);
    }
  }, [image, resetView]);

  if (!image) return null;

  const handleDownload = async () => {
    if (!image.url) return;
    
    setIsDownloading(true);
    try {
      const response = await fetch(image.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // 生成文件名
      const timestamp = new Date(image.createdAt).toISOString().slice(0, 19).replace(/[:-]/g, '');
      const filename = `gptimagegenerator_org-${timestamp}.png`;
      link.download = filename;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Image downloaded successfully!');
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Download failed. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    const shareText = "I generated this image at https://gptimagegenerator.org, it's so interesting!";
    
    try {
      // 尝试使用原生分享API
      if (navigator.share && image.url) {
        await navigator.share({
          title: 'AI generated image',
          text: shareText,
          url: image.url,
        });
        toast.success('Shared successfully!');
      } else {
        // 降级到复制链接
        const shareContent = `${shareText}\n\nImage link: ${image.url}\n\nPrompt: ${image.prompt}`;
        await navigator.clipboard.writeText(shareContent);
        toast.success('Share content copied to clipboard!');
      }
    } catch (error) {
      // 如果分享或复制失败，尝试只复制链接
      try {
        await navigator.clipboard.writeText(`${shareText}\n\nImage link: ${image.url}`);
        toast.success('Link copied to clipboard!');
      } catch (clipboardError) {
        console.error('Share and clipboard failed:', error, clipboardError);
        toast.error('Share failed. Please try again.');
      }
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(image.prompt);
      toast.success('Prompt copied to clipboard!');
    } catch (error) {
      console.error('Copy prompt failed:', error);
      toast.error('Copy failed. Please try again.');
    }
  };

  const zoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3));
    if (isMobile) showControls();
  };
  
  const zoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 0.5));
    if (isMobile) showControls();
  };
  
  const resetZoom = () => {
    resetView();
    if (isMobile) showControls();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={`${isMobile ? 'max-w-full max-h-full w-full h-full p-0 m-0 rounded-none' : 'max-w-7xl max-h-[95vh] p-0'} overflow-hidden [&>button]:hidden`}>
        {/* Mobile/Desktop Header */}
        {isMobile ? (
          // 移动端头部 - 简化设计
          <div className={`flex items-center justify-between p-3 border-b bg-background/95 backdrop-blur-md transition-all duration-300 ${controlsVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'}`}>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-mono text-xs px-2 py-1">
                {image.model}
              </Badge>
              {image.ratio && (
                <Badge variant="outline" className="text-xs px-2 py-1">
                  {image.ratio}
                </Badge>
              )}
            </div>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-9 w-9 rounded-full"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        ) : (
          // 桌面端头部 - 保持原有设计
          <div className="flex items-center justify-between p-4 border-b bg-background/80 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="font-mono text-xs">
                {image.model}
              </Badge>
              {image.style && image.style !== 'No style' && (
                <Badge variant="outline" className="text-xs">
                  {image.style}
                </Badge>
              )}
              {image.ratio && (
                <Badge variant="outline" className="text-xs">
                  {image.ratio}
                </Badge>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              {/* 缩放控制 */}
              <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={zoomOut}
                  disabled={zoom <= 0.5}
                  className="h-8 w-8 p-0"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <span className="text-sm font-mono min-w-[3rem] text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={zoomIn}
                  disabled={zoom >= 3}
                  className="h-8 w-8 p-0"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetZoom}
                  className="h-8 w-8 p-0"
                  title="Reset view"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>

              {/* 操作按钮 */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                disabled={isDownloading}
                className="h-8"
              >
                <Download className="h-4 w-4 mr-1" />
                {isDownloading ? 'Downloading...' : 'Download'}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
                className="h-8"
              >
                <Share className="h-4 w-4 mr-1" />
                Share
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* 图片显示区域 */}
        <div className={`flex-1 overflow-hidden bg-muted/20 flex items-center justify-center ${isMobile ? 'relative' : ''}`}>
          <div 
            ref={containerRef}
            className={`w-full h-full flex items-center justify-center ${isMobile ? 'p-0' : 'p-8'} ${isMobile ? 'touch-pan-x touch-pan-y' : 'cursor-pointer'}`}
            onClick={isMobile ? undefined : resetZoom}
            onMouseMove={isMobile ? undefined : showControls}
            style={{ minHeight: isMobile ? 'calc(100vh - 120px)' : 'calc(95vh - 200px)' }}
          >
            <img
              ref={imageRef}
              src={image.url}
              alt={image.prompt}
              className="max-w-full max-h-full object-contain transition-transform duration-200 select-none rounded-lg shadow-lg"
              style={{ 
                transform: `scale(${zoom}) translate(${panOffset.x / zoom}px, ${panOffset.y / zoom}px)`,
                transformOrigin: 'center'
              }}
              draggable={false}
            />
          </div>

          {/* 移动端浮动操作按钮 */}
          {isMobile && (
            <>
              {/* 缩放控制 - 右上角，改进布局 */}
              <div className={`absolute top-4 right-4 transition-all duration-300 ${controlsVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'}`}>
                <div className="flex flex-col gap-1 bg-black/60 backdrop-blur-md rounded-2xl p-2 shadow-2xl">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={zoomIn}
                    disabled={zoom >= 3}
                    className="h-11 w-11 rounded-xl text-white hover:bg-white/20 disabled:opacity-50"
                  >
                    <ZoomIn className="h-5 w-5" />
                  </Button>
                  <div className="text-xs font-mono text-center text-white/90 py-1 min-w-[2.5rem]">
                    {Math.round(zoom * 100)}%
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={zoomOut}
                    disabled={zoom <= 0.5}
                    className="h-11 w-11 rounded-xl text-white hover:bg-white/20 disabled:opacity-50"
                  >
                    <ZoomOut className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={resetZoom}
                    className="h-11 w-11 rounded-xl text-white hover:bg-white/20"
                    title="Reset view"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* 主要操作按钮 - 底部中央，非阻挡式设计 */}
              <div className={`absolute bottom-6 left-1/2 transform -translate-x-1/2 transition-all duration-300 ${controlsVisible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'}`}>
                <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md rounded-full px-4 py-2 shadow-2xl">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="h-12 w-12 rounded-full text-white hover:bg-white/20 transition-all duration-300"
                  >
                    <Download className="h-5 w-5" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleShare}
                    className="h-12 w-12 rounded-full text-white hover:bg-white/20 transition-all duration-300"
                  >
                    <Share className="h-5 w-5" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowDetails(!showDetails)}
                    className="h-12 w-12 rounded-full text-white hover:bg-white/20 transition-all duration-300"
                  >
                    {showDetails ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
                  </Button>
                </div>
              </div>

              {/* 移动端手势提示 - 只在首次显示 */}
              {zoom === 1 && controlsVisible && (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                  <div className="bg-black/40 backdrop-blur-sm rounded-lg px-4 py-2 text-white text-sm text-center">
                    <div className="animate-pulse">Pinch to zoom • Drag to pan</div>
                    <div className="text-xs opacity-75 mt-1">Tap anywhere to hide hint</div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer - 提示词信息 */}
        <div className={`border-t bg-background/80 backdrop-blur-sm ${isMobile ? (showDetails ? 'max-h-60' : 'h-0 overflow-hidden') : 'max-h-40'} overflow-hidden flex flex-col transition-all duration-300`}>
          <div className={`${isMobile ? 'p-3' : 'p-4'} flex-shrink-0`}>
            <div className={`flex items-center justify-between gap-4 ${isMobile ? 'mb-1' : 'mb-2'}`}>
              <h3 className={`font-medium ${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>Prompt</h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyPrompt}
                  className={`${isMobile ? 'h-6 text-xs' : 'h-7 text-xs'}`}
                >
                  <Copy className={`${isMobile ? 'h-3 w-3 mr-1' : 'h-3 w-3 mr-1'}`} />
                  Copy
                </Button>
                <div className={`text-right ${isMobile ? 'text-xs' : 'text-xs'} text-muted-foreground whitespace-nowrap`}>
                  <div>Created At</div>
                  <div>{new Date(image.createdAt).toLocaleString('zh-CN')}</div>
                </div>
              </div>
            </div>
          </div>
          <div className={`${isMobile ? 'px-3 pb-3' : 'px-4 pb-4'} overflow-y-auto flex-1`}>
            <p className={`${isMobile ? 'text-xs' : 'text-sm'} leading-relaxed break-words`}>
              {image.prompt}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 