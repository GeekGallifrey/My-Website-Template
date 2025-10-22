"use client";

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Download, Share, Maximize, Loader2, X, Heart, History } from 'lucide-react';
import { ImagePreviewModal } from './ImagePreviewModal';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

interface SampleImage {
  id: number;
  url: string;
  prompt: string;
  likes: number;
}

const sampleImages: SampleImage[] = [
  {
    id: 1,
    url: '/imgs/showcases/ghibli-showcase.webp',
    prompt: 'Turn this image into a Japanese anime style',
    likes: 8920,
  },
  {
    id: 2,
    url: '/imgs/selfiewithceleb.webp',
    prompt: 'Take an extremely ordinary and unremarkable iPhone selfie, with no clear subject or sense of composition-just a quick accidental snapshot. The photo has slight motion blur and uneven lighting from streetlights or indoor lamps, causing mild overexposure in some areas. The angle is awkward and the framing is messy, giving the picture a deliberately mediocre feel, as if it was taken absentmindedly while pulling the phone from a pocket. Albert Einstein and Marilyn Monroe stand next to each other, caught in a casual, imperfect moment, with the Eiffel Tower clearly visible in the background. The background shows a lively street in Paris, with blurry figures and Parisian scenery passing by. The overall look is intentionally plain and random, capturing the authentic vibe of a poorly composed, spontaneous iPhone selfie.',
    likes: 2156,
  },
  {
    id: 3,
    url: '/imgs/aidoll.webp',
    prompt: 'GPTImageGenerator.Org" Make it look like it\'s being displayed in a transparent plastic package, blister packaging model. The figure is as in the photo, [GENDER/HIS/HER/THEIR] style is very [DEFINE EVERYTHING ABOUT HAIR/FACE/ETC]. On the top of the packaging there is a large writing: "[GPTImageGenerator.Org]" in white text then below it "Create Your Doll" Dressed in [CLOTHING/ACCESSORIES]. Also add some supporting items for the job next to the figure, like [ALL-THE-THINGS]. The packaging design is minimalist, cardboard colour, cute toy style sold in stores. The style is cartoonish, cute but still neat, also put [GPTImageGenerator.Org] logo in the top right corner',
    likes: 3421,
  },
  {
    id: 4,
    url: '/imgs/showcases/sticker-1.webp',
    prompt: 'can you make me a cute minimalist racoon eating a apple sticker? use a thick white border and transparent background. 1:1',
    likes: 1234,
  },
];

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

interface ImageDisplayPanelProps {
  isGenerating: boolean;
  generatedImages?: GeneratedImage[];
  currentStreamingData?: {
    progress: number;
    message: string;
    imageUrl?: string;
  };
  isVisible?: boolean;
  onVisibilityChange?: (visible: boolean) => void;
  isMobile?: boolean;
}



export function ImageDisplayPanel({ 
  isGenerating, 
  generatedImages = [], 
  currentStreamingData,
  isVisible = true,
  onVisibilityChange,
  isMobile = false
}: ImageDisplayPanelProps) {
  const t = useTranslations('image_generator');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [previewImage, setPreviewImage] = useState<GeneratedImage | null>(null);
  
  // 合并样本图片和真实生成的图片
  const allImages = [...generatedImages, ...sampleImages.map(img => ({
    id: img.id.toString(),
    url: img.url,
    prompt: img.prompt,
    model: 'sample',
    createdAt: new Date().toISOString(),
    status: 'completed' as const
  }))];
  
  // 如果有真实图片，优先显示真实图片；否则显示样本图片
  const displayImages: (GeneratedImage | SampleImage)[] = generatedImages.length > 0 ? generatedImages : sampleImages;

  useEffect(() => {
    if (autoPlay && !isGenerating && displayImages.length > 0) {
      const interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % displayImages.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [autoPlay, isGenerating, displayImages.length]);

  // 当有新图片生成时，自动跳转到最新图片
  useEffect(() => {
    if (generatedImages.length > 0) {
      setCurrentImageIndex(0);
      setAutoPlay(false);
    }
  }, [generatedImages.length]);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % displayImages.length);
    setAutoPlay(false);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length);
    setAutoPlay(false);
  };

  const currentImage = displayImages[currentImageIndex];
  
  // 安全检查，确保 currentImage 存在
  if (!currentImage) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">No images available</p>
      </div>
    );
  }
  
  const handleImageClick = () => {
    // 总是可以点击预览，无论是生成的图片还是样本图片
    const imageToPreview = displayImages[currentImageIndex];
    
    // 如果是样本图片，需要转换为GeneratedImage格式
    if ('likes' in imageToPreview) {
      // 这是样本图片
      const sampleImageAsGenerated: GeneratedImage = {
        id: imageToPreview.id.toString(),
        url: imageToPreview.url,
        prompt: imageToPreview.prompt,
        model: 'sample',
        createdAt: new Date().toISOString(),
        status: 'completed' as const
      };
      setPreviewImage(sampleImageAsGenerated);
    } else {
      // 这是生成的图片
      setPreviewImage(imageToPreview as GeneratedImage);
    }
  };

  const handleDownload = async (imageUrl: string, prompt: string) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
      const filename = `gptimagegenerator_org-${timestamp}.png`;
      link.download = filename;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleShare = async (imageUrl: string, prompt: string) => {
    const shareText = "我在 https://gptimagegenerator.org 生成了这张图片，很有意思！";
    
    try {
      // 尝试使用原生分享API
      if (navigator.share) {
        await navigator.share({
          title: 'AI生成的图片',
          text: shareText,
          url: imageUrl,
        });
      } else {
        // 降级到复制链接
        const shareContent = `${shareText}\n\n图片链接: ${imageUrl}\n\n提示词: ${prompt}`;
        await navigator.clipboard.writeText(shareContent);
      }
    } catch (error) {
      // 如果分享或复制失败，尝试只复制链接
      try {
        await navigator.clipboard.writeText(`${shareText}\n\n图片链接: ${imageUrl}`);
      } catch (clipboardError) {
        console.error('Share and clipboard failed:', error, clipboardError);
      }
    }
  };

  if (isGenerating) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-background via-muted/20 to-background">
        <Card className="p-8 bg-card/50 backdrop-blur-sm border-0 shadow-2xl">
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
              <Loader2 className="w-6 h-6 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-primary" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-semibold mb-2">{t('creating_masterpiece')}</h3>
              <p className="text-muted-foreground">
                {currentStreamingData?.message || t('generation_time_message')}
              </p>
            </div>
            {/* 如果有流式图片预览 */}
            {currentStreamingData?.imageUrl && (
              <div className="mt-4 max-w-sm">
                <img 
                  src={currentStreamingData.imageUrl} 
                  alt="Preview of the generated image" 
                  className="w-full rounded-lg shadow-lg"
                />
              </div>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // 如果组件被隐藏，显示空状态
  if (!isVisible) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-gradient-to-br from-background via-muted/10 to-background p-8">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="relative">
            <img 
              src="/imgs/img-gen.webp" 
              alt="AI Image Generator Illustration" 
              className="w-64 h-auto rounded-lg shadow-lg"
            />
          </div>
          <div className="space-y-4">
            <p className="text-muted-foreground text-lg">
              {!isVisible 
                ? t('panel_hidden_message')
                : t('start_creating_message')
              }
            </p>
            <div className="flex justify-center">
              <Link href="/my-images">
                <Button
                  variant="outline"
                  size="default"
                  className="border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50 transition-all duration-200"
                >
                  <History className="h-4 w-4 mr-2" />
                  {t('view_history')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col bg-gradient-to-br from-background via-muted/10 to-background ${isMobile ? 'overflow-hidden' : ''}`}>
      {/* Header with title and delete button */}
      <div className={`${isMobile ? 'px-0 pt-3 pb-2' : 'px-6 pt-6 pb-2'}`}>
        <div className="flex items-center justify-between">
          <h2 className={`font-semibold ${isMobile ? 'text-base' : 'text-lg'}`}>
            {generatedImages.length > 0 ? t('generated_images') : t('sample_images')}
          </h2>
          <div className="flex items-center gap-2">
            {displayImages.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {displayImages.length} {t('images_count')}
              </Badge>
            )}
            <Link href="/my-images">
              <Button
                variant="outline"
                size={isMobile ? "sm" : "sm"}
                className={`${isMobile ? 'h-8 px-3 text-xs' : 'h-8 px-3 text-xs'} border-primary/20 text-primary hover:bg-primary/10 hover:border-primary/40 transition-all duration-200`}
              >
                <History className={`${isMobile ? 'h-3 w-3' : 'h-3 w-3'} mr-1.5`} />
                <span className={isMobile ? 'text-xs' : 'text-xs'}>{t('view_history')}</span>
              </Button>
            </Link>
            {!isMobile && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                onClick={() => onVisibilityChange?.(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Image container */}
      <div className={`flex-1 relative ${isMobile ? 'px-3 pb-2' : 'px-6 pb-6'}`}>
        <Card className="relative h-full overflow-hidden group border-0 shadow-2xl bg-card/50 backdrop-blur-sm">
          {/* Carousel indicators - positioned above image */}
          {displayImages.length > 1 && (
            <div className={`absolute ${isMobile ? 'top-3' : 'top-4'} left-1/2 transform -translate-x-1/2 z-50`}>
              <div className={`flex items-center gap-2 bg-background/90 backdrop-blur-md rounded-full ${isMobile ? 'px-3 py-1.5 shadow-lg' : 'px-3 py-2'}`}>
                {displayImages.map((_, index) => (
                  <button
                    key={index}
                    className={`${isMobile ? 'w-1.5 h-1.5' : 'w-2 h-2'} rounded-full transition-all duration-300 ${
                      index === currentImageIndex ? `bg-primary ${isMobile ? 'w-4' : 'w-6'}` : 'bg-muted-foreground/30'
                    }`}
                    onClick={() => {
                      setCurrentImageIndex(index);
                      setAutoPlay(false);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 图片显示区域 - 移动端优化 */}
          <div className={`relative flex h-full flex-col items-center justify-center ${isMobile ? 'p-4 pb-4 min-h-[300px]' : 'p-6 min-h-[250px]'}`}>
            <figure 
              className={`relative cursor-pointer ${isMobile ? 'aspect-square w-full max-w-none' : 'aspect-[3/2] w-full max-w-[80%]'}`}
              onClick={handleImageClick}
            >
              <img
                src={currentImage.url}
                alt={currentImage.prompt}
                className="object-contain transition-transform duration-700 group-hover:scale-105 rounded-lg"
                style={{ 
                  position: 'absolute', 
                  height: '100%', 
                  width: '100%', 
                  inset: '0px',
                  color: 'transparent'
                }}
              />
            </figure>
            
            {/* Navigation Buttons - 移动端优化 */}
            {displayImages.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="icon"
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 bg-background/95 backdrop-blur-md hover:bg-background shadow-xl border border-border/20 transition-all duration-300 ${isMobile ? 'h-10 w-10' : 'h-10 w-10'}`}
                  onClick={prevImage}
                >
                  <ChevronLeft className={`${isMobile ? 'h-4 w-4' : 'h-4 w-4'}`} />
                </Button>
                
                <Button
                  variant="secondary"
                  size="icon"
                  className={`absolute right-3 top-1/2 transform -translate-y-1/2 bg-background/95 backdrop-blur-md hover:bg-background shadow-xl border border-border/20 transition-all duration-300 ${isMobile ? 'h-10 w-10' : 'h-10 w-10'}`}
                  onClick={nextImage}
                >
                  <ChevronRight className={`${isMobile ? 'h-4 w-4' : 'h-4 w-4'}`} />
                </Button>
              </>
            )}
            
            {/* Image Overlay with mobile-optimized action buttons */}
            <div className={`absolute ${isMobile ? 'bottom-4 left-4 right-4' : 'bottom-4 left-4 right-4'} opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none group-hover:pointer-events-auto`}>
              <div className={`bg-black/60 backdrop-blur-sm rounded-xl p-3 ${isMobile ? 'border border-white/10' : ''}`}>
                <div className={`${isMobile ? 'space-y-3' : 'flex items-center justify-between'}`}>
                  {/* Prompt text - 移动端优化 */}
                  <div className="flex-1 min-w-0">
                    <p className={`text-white/90 ${isMobile ? 'text-sm line-clamp-2 leading-tight' : 'text-sm truncate'}`}>
                      {currentImage.prompt}
                    </p>
                                         {'likes' in currentImage && currentImage.likes !== undefined && (
                       <div className={`flex items-center gap-1 mt-1 ${isMobile ? 'justify-center' : ''}`}>
                         <Heart className={`${isMobile ? 'h-3 w-3' : 'h-3 w-3'} text-red-400`} fill="currentColor" />
                         <span className={`text-white/70 ${isMobile ? 'text-xs' : 'text-xs'} font-medium`}>
                           {currentImage.likes?.toLocaleString()}
                         </span>
                       </div>
                     )}
                  </div>
                  
                  {/* Action buttons - 移动端重新设计 */}
                  <div className={`flex items-center ${isMobile ? 'justify-center gap-3' : 'gap-2'} ${isMobile ? 'mt-2' : ''}`}>
                    <Button 
                      size="icon" 
                      variant="secondary" 
                      className={`bg-white/20 hover:bg-white/30 text-white border-white/20 transition-all duration-300 hover:scale-105 ${isMobile ? 'h-10 w-10 rounded-full' : 'h-8 w-8'}`}
                      onClick={() => handleDownload(currentImage.url, currentImage.prompt)}
                    >
                      <Download className={`${isMobile ? 'h-4 w-4' : 'h-4 w-4'}`} />
                    </Button>
                    <Button 
                      size="icon" 
                      variant="secondary" 
                      className={`bg-white/20 hover:bg-white/30 text-white border-white/20 transition-all duration-300 hover:scale-105 ${isMobile ? 'h-10 w-10 rounded-full' : 'h-8 w-8'}`}
                      onClick={() => handleShare(currentImage.url, currentImage.prompt)}
                    >
                      <Share className={`${isMobile ? 'h-4 w-4' : 'h-4 w-4'}`} />
                    </Button>
                    <Button 
                      size="icon" 
                      variant="secondary" 
                      className={`bg-white/20 hover:bg-white/30 text-white border-white/20 transition-all duration-300 hover:scale-105 ${isMobile ? 'h-10 w-10 rounded-full' : 'h-8 w-8'}`}
                      onClick={handleImageClick}
                    >
                      <Maximize className={`${isMobile ? 'h-4 w-4' : 'h-4 w-4'}`} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
      
      {/* 图片预览模态框 */}
      <ImagePreviewModal 
        image={previewImage}
        isOpen={!!previewImage}
        onClose={() => setPreviewImage(null)}
      />
    </div>
  );
} 