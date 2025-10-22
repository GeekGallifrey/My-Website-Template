"use client";

import { Button } from '@/components/ui/button';

interface AspectRatioSelectorProps {
  value: string;
  onChange: (value: string) => void;
  selectedModel?: string; // Add model prop to determine available ratios
}

// Define ratio configurations for different models
const allAspectRatios = [
  { value: 'match_input_image', label: 'Auto', width: 40, height: 40, isAuto: true },
  { value: '1:1', label: '1:1', width: 40, height: 40 },
  { value: '16:9', label: '16:9', width: 48, height: 27 },
  { value: '9:16', label: '9:16', width: 27, height: 48 },
  { value: '3:2', label: '3:2', width: 45, height: 30 },
  { value: '2:3', label: '2:3', width: 30, height: 45 },
  { value: '3:4', label: '3:4', width: 33, height: 44 },
  { value: '4:3', label: '4:3', width: 44, height: 33 },
];

// Model-specific ratio configurations with defaults and supported ratios
const modelRatioConfigs = {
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

// Default fallback configuration
const defaultRatioConfig = {
  defaultRatio: '1:1',
  supportedRatios: ['1:1', '16:9', '9:16', '3:2', '2:3', '3:4', '4:3']
};

export function AspectRatioSelector({ value, onChange, selectedModel }: AspectRatioSelectorProps) {
  // Get model configuration or use default
  const modelConfig = selectedModel ? modelRatioConfigs[selectedModel as keyof typeof modelRatioConfigs] : defaultRatioConfig;
  const config = modelConfig || defaultRatioConfig;
  
  // Filter aspect ratios based on model support
  const availableRatios = allAspectRatios.filter(ratio => 
    config.supportedRatios.includes(ratio.value)
  );
  
  // Auto-correct value if current selection is not supported by the model
  const isCurrentValueSupported = availableRatios.some(ratio => ratio.value === value);
  if (!isCurrentValueSupported && availableRatios.length > 0) {
    // Set default ratio for the model
    const defaultRatio = config.defaultRatio;
    onChange(defaultRatio);
  }

  return (
    <div className="grid grid-cols-4 gap-2">
      {availableRatios.map((ratio) => {
        const isSelected = value === ratio.value;
        return (
          <Button
            key={ratio.value}
            variant="ghost"
            onClick={() => onChange(ratio.value)}
            className={`flex flex-col items-center gap-1 p-2 h-auto transition-all duration-200 ${
              isSelected 
                ? 'bg-blue-500/10 border-2 border-blue-500 text-blue-500' 
                : 'border-2 border-muted hover:border-muted-foreground/50 hover:bg-muted/50'
            }`}
          >
            {/* Visual representation of the aspect ratio */}
            <div className="flex items-center justify-center h-8">
              {ratio.isAuto ? (
                // Show "Auto" icon for match_input_image
                <div className={`flex items-center justify-center border-2 rounded transition-colors ${
                  isSelected 
                    ? 'border-blue-500 bg-blue-500/20 text-blue-500' 
                    : 'border-muted-foreground/40 bg-muted/30 text-muted-foreground'
                }`}
                style={{
                  width: `${Math.round(ratio.width * 0.7)}px`,
                  height: `${Math.round(ratio.height * 0.7)}px`,
                  fontSize: '10px',
                  fontWeight: 'bold'
                }}>
                
                </div>
              ) : (
                // Show normal ratio rectangle
                <div
                  className={`border-2 transition-colors ${
                    isSelected 
                      ? 'border-blue-500 bg-blue-500/20' 
                      : 'border-muted-foreground/40 bg-muted/30'
                  }`}
                  style={{
                    width: `${Math.round(ratio.width * 0.7)}px`,
                    height: `${Math.round(ratio.height * 0.7)}px`,
                  }}
                />
              )}
            </div>
            
            {/* Label */}
            <span className={`text-xs font-medium transition-colors ${
              isSelected ? 'text-blue-500' : 'text-muted-foreground'
            }`}>
              {ratio.label}
            </span>
          </Button>
        );
      })}
    </div>
  );
} 