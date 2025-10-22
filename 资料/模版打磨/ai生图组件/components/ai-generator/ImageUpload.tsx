"use client";

import React, { useState, useCallback, useRef, useEffect, forwardRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import { useAppContext } from '@/contexts/app';

interface UploadedImageData {
  url: string;
  upload_time: string;
  file_size: number;
  file_name: string;
  upload_id: string;
}

interface UploadedImage {
  id: string;
  url: string;
  file: File;
  data?: UploadedImageData;
  isUploading?: boolean;
  uploadProgress?: number;
  error?: string;
}

interface ImageUploadProps {
  onImagesChange?: (images: UploadedImageData[]) => void;
  maxImages?: number;
  disabled?: boolean;
}

// 全局状态存储，防止组件重新挂载时图片丢失
let globalImageUploadState = {
  uploadedImages: [] as UploadedImage[],
  initialized: false
};

export const ImageUpload = React.memo(forwardRef<{
  getFormattedUploadedImages: () => string | null;
  getUploadedImagesData: () => UploadedImageData[];
  clearImages: () => void;
  keepFirstNImages: (count: number) => void;
}, ImageUploadProps>(function ImageUpload({ 
  onImagesChange, 
  maxImages = 2, 
  disabled = false 
}: ImageUploadProps, ref) {
  // 使用全局状态，防止重新挂载时丢失
  const [uploadedImages, setUploadedImagesInternal] = useState<UploadedImage[]>(globalImageUploadState.uploadedImages);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // 同步到全局状态的setter
  const setUploadedImages = useCallback((updater: UploadedImage[] | ((prev: UploadedImage[]) => UploadedImage[])) => {
    const newImages = typeof updater === 'function' ? updater(globalImageUploadState.uploadedImages) : updater;
    globalImageUploadState.uploadedImages = newImages;
    setUploadedImagesInternal(newImages);
  }, []);
  
  // 初始化时从全局状态恢复
  useEffect(() => {
    if (!globalImageUploadState.initialized) {
      globalImageUploadState.initialized = true;
    } else {
      // 从全局状态恢复
      setUploadedImagesInternal(globalImageUploadState.uploadedImages);
    }
  }, []);
  
  // 用户认证相关
  const { data: session } = useSession();
  const { setShowSignModal } = useAppContext();

  // 格式化上传图片数据为image_requests表需要的格式
  const formatUploadedImagesForDatabase = useCallback((images: UploadedImageData[]): string | null => {
    if (!images || images.length === 0) {
      return null;
    }

    const imagesObject: Record<string, any> = {};
    images.forEach((imageData, index) => {
      imagesObject[`img_url_${index + 1}`] = {
        url: imageData.url,
        upload_time: imageData.upload_time,
        file_size: imageData.file_size
      };
    });

    return JSON.stringify(imagesObject);
  }, []);

  // 获取格式化后的上传图片数据（供外部调用）
  const getFormattedUploadedImages = useCallback((): string | null => {
    const successfulUploads = globalImageUploadState.uploadedImages
      .filter(img => img.data && !img.isUploading && !img.error)
      .map(img => img.data!);
    
    return formatUploadedImagesForDatabase(successfulUploads);
  }, [formatUploadedImagesForDatabase]);

  // 清理图片的函数
  const clearImages = useCallback(() => {
    globalImageUploadState.uploadedImages.forEach(img => {
      if (img.url.startsWith('blob:')) {
        URL.revokeObjectURL(img.url);
      }
    });
    globalImageUploadState.uploadedImages = [];
    setUploadedImagesInternal([]);
  }, []);

  // 保留前N张图片的函数
  const keepFirstNImages = useCallback((count: number) => {
    const currentImages = globalImageUploadState.uploadedImages.filter(img => img.data && !img.isUploading && !img.error);
    if (currentImages.length > count) {
      const imagesToRemove = currentImages.slice(count);
      const imagesToKeep = currentImages.slice(0, count);
      
      // 清理被移除图片的URL
      imagesToRemove.forEach(img => {
        if (img.url.startsWith('blob:')) {
          URL.revokeObjectURL(img.url);
        }
      });
      
      globalImageUploadState.uploadedImages = imagesToKeep;
      setUploadedImagesInternal(imagesToKeep);
      
      toast.info(`Kept first ${count} image${count > 1 ? 's' : ''}, removed ${imagesToRemove.length} excess image${imagesToRemove.length > 1 ? 's' : ''}`);
    }
  }, []);

  // 暴露方法给父组件
  React.useImperativeHandle(ref, () => ({
    getFormattedUploadedImages,
    getUploadedImagesData: () => globalImageUploadState.uploadedImages
      .filter(img => img.data && !img.isUploading && !img.error)
      .map(img => img.data!),
    clearImages,
    keepFirstNImages
  }), [getFormattedUploadedImages, clearImages, keepFirstNImages]);

  // 使用useCallback包装通知父组件的函数，防止不必要的重渲染
  const updateParentCallback = useCallback(() => {
    if (onImagesChange) {
      // 只返回成功上传的图片数据
      const successfulUploads = globalImageUploadState.uploadedImages
        .filter(img => img.data && !img.isUploading && !img.error)
        .map(img => img.data!);
      
      onImagesChange(successfulUploads);
    }
  }, [onImagesChange]);

  // 检查用户登录状态
  const checkUserLogin = useCallback((): boolean => {
    if (!session?.user) {
      toast.error('Please sign in to upload images');
      setShowSignModal(true);
      return false;
    }
    return true;
  }, [session?.user, setShowSignModal]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (disabled) return;
    
    // 检查用户是否已登录
    if (!checkUserLogin()) return;
    
    const files = Array.from(e.dataTransfer.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    processFiles(imageFiles);
  }, [disabled, checkUserLogin]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    // 检查用户是否已登录
    if (!checkUserLogin()) return;
    
    const files = Array.from(e.target.files || []);
    processFiles(files);
    // 清空input值，允许重复选择同一文件
    e.target.value = '';
  }, [disabled, checkUserLogin]);

  const processFiles = useCallback(async (files: File[]) => {
    // 限制最多maxImages张图片
    const remainingSlots = maxImages - globalImageUploadState.uploadedImages.length;
    const filesToProcess = files.slice(0, remainingSlots);

    if (filesToProcess.length === 0) {
      if (files.length > remainingSlots) {
        toast.error(`Maximum ${maxImages} images allowed`);
      }
      return;
    }

    // 为每个文件创建临时预览
    const newImages: UploadedImage[] = filesToProcess.map(file => ({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      url: URL.createObjectURL(file), // 临时预览URL
      file: file,
      isUploading: true,
      uploadProgress: 0
    }));

    // 添加到状态中显示预览
    setUploadedImages(prev => [...prev, ...newImages]);

    // 开始上传每个文件
    for (const newImage of newImages) {
      try {
        await uploadFile(newImage);
      } catch (error) {
        console.error('Upload failed for file:', newImage.file.name, error);
      }
    }
  }, [maxImages, setUploadedImages]);

  const uploadFile = useCallback(async (imageItem: UploadedImage) => {
    try {
      // 验证文件
      if (!imageItem.file.type.startsWith('image/')) {
        throw new Error('Only image files are allowed');
      }

      if (imageItem.file.size > 10 * 1024 * 1024) {
        throw new Error('File size too large (max 10MB)');
      }

      // 创建FormData
      const formData = new FormData();
      formData.append('file', imageItem.file);

      // 发送上传请求
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || `Upload failed: ${response.status}`);
      }

      const uploadResult = await response.json();

      // 创建上传数据
      const uploadedData: UploadedImageData = {
        url: uploadResult.url,
        upload_time: new Date().toISOString(),
        file_size: imageItem.file.size,
        file_name: imageItem.file.name,
        upload_id: uploadResult.uploadId
      };

      // 更新状态为成功
      setUploadedImages(prev => prev.map(img => 
        img.id === imageItem.id 
          ? { 
              ...img, 
              url: uploadResult.url, // 使用真实的上传URL
              isUploading: false,
              uploadProgress: 100,
              data: uploadedData,
              error: undefined
            }
          : img
      ));

      toast.success(`${imageItem.file.name} uploaded successfully`);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      
      // 更新状态为失败
      setUploadedImages(prev => prev.map(img => 
        img.id === imageItem.id 
          ? { 
              ...img, 
              isUploading: false,
              error: errorMessage
            }
          : img
      ));

      toast.error(`Failed to upload ${imageItem.file.name}: ${errorMessage}`);
    }
  }, [setUploadedImages]);

  // 当uploadedImages变化时，通知父组件 - 使用稳定的函数引用
  useEffect(() => {
    updateParentCallback();
  }, [updateParentCallback]);

  const handleClick = useCallback(() => {
    if (disabled || globalImageUploadState.uploadedImages.length >= maxImages) return;
    
    // 检查用户是否已登录
    if (!checkUserLogin()) return;
    
    fileInputRef.current?.click();
  }, [disabled, maxImages, checkUserLogin]);

  const removeImage = useCallback((imageId: string) => {
    const imageToRemove = globalImageUploadState.uploadedImages.find(img => img.id === imageId);
    if (imageToRemove) {
      // 清理临时URL
      if (imageToRemove.url.startsWith('blob:')) {
        URL.revokeObjectURL(imageToRemove.url);
      }
      
      // 根据状态显示不同的提示信息
      if (imageToRemove.isUploading) {
        toast.info('Upload canceled');
      } else if (imageToRemove.error) {
        toast.info('Failed upload removed');
      } else {
        toast.success('Image removed');
      }
    }
    
    setUploadedImages(prev => prev.filter(img => img.id !== imageId));
  }, [setUploadedImages]);

  // 如果有上传的图片，显示预览
  if (uploadedImages.length > 0) {
    return (
      <div className="space-y-2">
        {/* 图片预览区域 */}
        <div className={`flex gap-4 ${uploadedImages.length === 1 ? 'justify-center' : 'justify-center'}`}>
          {uploadedImages.map((image) => (
            <Card key={image.id} className="relative group overflow-hidden touch-manipulation">
              <div className="w-32 h-32 relative">
                <img
                  src={image.url}
                  alt="Uploaded reference"
                  className="w-full h-full object-cover rounded-lg"
                />
                
                {/* 上传进度覆盖层 */}
                {image.isUploading && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg">
                    <div className="text-center text-white">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                      <div className="text-xs mt-1">Uploading...</div>
                    </div>
                  </div>
                )}

                {/* 错误状态覆盖层 */}
                {image.error && (
                  <div className="absolute inset-0 bg-red-500/80 flex items-center justify-center rounded-lg">
                    <div className="text-center text-white text-xs p-2">
                      <X className="h-4 w-4 mx-auto mb-1" />
                      <div>Failed</div>
                    </div>
                  </div>
                )}

                {/* 成功上传指示器 */}
                {!image.isUploading && !image.error && image.data && (
                  <div className="absolute top-1 left-1 bg-green-500 text-white rounded-full p-1">
                    <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}

                {/* 删除/取消按钮 - 始终显示，包括上传期间 */}
                <Button
                  variant="destructive"
                  size="icon"
                  className={`absolute top-1 right-1 h-8 w-8 shadow-lg transition-all duration-200 touch-manipulation ${
                    image.isUploading 
                      ? 'bg-orange-500 hover:bg-orange-600 border-2 border-white' 
                      : 'bg-red-500 hover:bg-red-600'
                  }`}
                  onClick={() => removeImage(image.id)}
                  title={image.isUploading ? "Cancel upload" : "Remove image"}
                >
                  <X className="h-4 w-4 text-white font-bold" />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* 如果还能上传更多图片，显示添加按钮 */}
        {uploadedImages.length < maxImages && !disabled && (
          <Card
            className="border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 cursor-pointer transition-all duration-200"
            onClick={handleClick}
          >
            <div className="p-2 text-center">
              <div className="flex flex-col items-center gap-1">
                <div className="p-1 rounded-full bg-muted text-muted-foreground">
                  <Upload className="h-3 w-3" />
                </div>
                <p className="text-xs font-medium">Add another image</p>
                <p className="text-xs text-muted-foreground">
                  {maxImages - uploadedImages.length} more image allowed
                </p>
              </div>
            </div>
          </Card>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
          multiple
        />
      </div>
    );
  }

  // 初始上传区域
  return (
    <Card
      className={`border-2 border-dashed transition-all duration-200 ${
        disabled 
          ? 'cursor-not-allowed opacity-50' 
          : 'cursor-pointer'
      } ${
        isDragging && !disabled
          ? 'border-primary bg-primary/5 scale-105'
          : 'border-muted-foreground/25 hover:border-primary/50'
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <div className="p-4 text-center">
        <div className="flex flex-col items-center gap-2">
          <div className={`p-2 rounded-full transition-colors ${
            isDragging && !disabled 
              ? 'bg-primary text-primary-foreground' 
              : 'bg-muted text-muted-foreground'
          }`}>
            {isDragging && !disabled ? <Upload className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
          </div>
          
          <div className="space-y-1">
            <p className="text-sm font-medium">
              {disabled 
                ? 'Image upload disabled'
                : isDragging 
                  ? 'Drop your image here' 
                  : 'Click or Drag to upload an image'
              }
            </p>
            <p className="text-xs text-muted-foreground">
              JPEG, PNG, JPG, GIF, or WEBP. Size up to 10MB. Max {maxImages} images.
            </p>
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            multiple
            disabled={disabled}
          />
        </div>
      </div>
    </Card>
  );
})); 