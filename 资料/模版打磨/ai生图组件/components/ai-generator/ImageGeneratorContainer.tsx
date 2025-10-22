"use client";

import { useImageGenerationV2 } from '@/hooks/useImageGenerationV2';
import { ImageGeneratorLayout } from './ImageGeneratorLayout';
import { useAppContext } from '@/contexts/app';

export function ImageGeneratorContainer() {
  const { userCredits, refreshUserInfo } = useAppContext();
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
    refreshUserInfo?.(true);
  });

  return (
    <div className="w-full h-[80vh] min-h-[600px] max-h-[900px]">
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
        userCredits={userCredits || 0}
      />
    </div>
  );
} 