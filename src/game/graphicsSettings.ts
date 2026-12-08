export type GraphicsPreset = 'low' | 'medium' | 'high' | 'ultra' | 'custom';
export type UpscalerMode = 'native' | 'quality' | 'balanced' | 'performance' | 'ultra' | 'auto';
export type ShadowQuality = 'off' | 'low' | 'high' | 'ultra';
export type DrawDistanceMode = 'near' | 'medium' | 'far' | 'ultra';
export type GrassDensityMode = 'off' | 'medium' | 'high';
export type TextureQualityMode = 'standard' | 'high';
export type FpsLimitMode = 0 | 30 | 60;

export type ExposureLevelMode = 'moody' | 'balanced' | 'bright';

export interface GraphicsSettings {
  preset: GraphicsPreset;
  upscaler: UpscalerMode;
  sharpness: number; // 0..100 (RCAS intensity)
  shadows: ShadowQuality;
  softShadows: boolean;
  drawDistance: DrawDistanceMode;
  fpsLimit: FpsLimitMode;
  showFps: boolean;
  bloom: boolean;
  fxaa: boolean;
  skyDome: boolean;
  grassDensity: GrassDensityMode;
  textureQuality: TextureQualityMode;
  colorGrade: boolean;
  weatherParticles: boolean;
  exposureLevel: ExposureLevelMode;
  fov: number; // 52..82
}

const STORAGE_KEY_V2 = 'gta_selpo_gfx_v2';
const STORAGE_KEY_V1 = 'gta_selpo_gfx_v1';

export const PRESET_DETAILS: Record<
  'low' | 'medium' | 'high' | 'ultra',
  Omit<GraphicsSettings, 'preset' | 'showFps' | 'fpsLimit'>
> = {
  low: {
    upscaler: 'performance',
    sharpness: 65,
    shadows: 'off',
    softShadows: false,
    drawDistance: 'near',
    bloom: false,
    fxaa: false,
    skyDome: true,
    grassDensity: 'off',
    textureQuality: 'standard',
    colorGrade: false,
    weatherParticles: false,
    exposureLevel: 'balanced',
    fov: 62,
  },
  medium: {
    upscaler: 'balanced',
    sharpness: 60,
    shadows: 'low',
    softShadows: false,
    drawDistance: 'medium',
    bloom: true,
    fxaa: true,
    skyDome: true,
    grassDensity: 'medium',
    textureQuality: 'high',
    colorGrade: true,
    weatherParticles: true,
    exposureLevel: 'balanced',
    fov: 62,
  },
  high: {
    upscaler: 'quality',
    sharpness: 55,
    shadows: 'high',
    softShadows: true,
    drawDistance: 'far',
    bloom: true,
    fxaa: true,
    skyDome: true,
    grassDensity: 'high',
    textureQuality: 'high',
    colorGrade: true,
    weatherParticles: true,
    exposureLevel: 'balanced',
    fov: 64,
  },
  ultra: {
    upscaler: 'native',
    sharpness: 45,
    shadows: 'ultra',
    softShadows: true,
    drawDistance: 'ultra',
    bloom: true,
    fxaa: true,
    skyDome: true,
    grassDensity: 'high',
    textureQuality: 'high',
    colorGrade: true,
    weatherParticles: true,
    exposureLevel: 'balanced',
    fov: 65,
  },
};

export const UPSCALER_OPTIONS: {
  id: UpscalerMode;
  label: string;
  scaleText: string;
  desc: string;
}[] = [
  { id: 'auto', label: 'Авто-FPS', scaleText: '55–95%', desc: 'Автоматически держит плавные ~55 FPS' },
  { id: 'ultra', label: 'Ультра FPS', scaleText: '55%', desc: 'Максимум FPS для слабых ноутбуков' },
  { id: 'performance', label: 'Производ.', scaleText: '65%', desc: 'Сильный прирост FPS + резкость RCAS' },
  { id: 'balanced', label: 'Баланс', scaleText: '75%', desc: 'Оптимум чёткости и скорости' },
  { id: 'quality', label: 'Качество', scaleText: '85%', desc: 'Почти нативное фото + апскейл' },
  { id: 'native', label: 'Выкл (100%)', scaleText: '100%', desc: 'Без апскейлера, нативный рендер' },
];

export function getUpscalerScale(mode: UpscalerMode): number {
  switch (mode) {
    case 'ultra':
      return 0.55;
    case 'performance':
      return 0.65;
    case 'balanced':
      return 0.75;
    case 'quality':
      return 0.85;
    case 'auto':
      return 0.75;
    case 'native':
    default:
      return 1.0;
  }
}

export function getDrawDistanceMeters(mode: DrawDistanceMode): number {
  switch (mode) {
    case 'near':
      return 72;
    case 'medium':
      return 112;
    case 'far':
      return 165;
    case 'ultra':
      return 205;
  }
}

export function detectHardwarePreset(): 'low' | 'medium' | 'high' | 'ultra' {
  if (typeof document === 'undefined') return 'medium';
  try {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) return 'low';
    const ext = probe.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
    const gpuString = String(probe.getParameter(param) || '');
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    if (/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuString)) {
      return 'low';
    }
    if (/RTX\s*(30|40|50)|Radeon RX [789]/i.test(gpuString)) {
      return 'ultra';
    }
    if (/RTX|GeForce GTX 1[06]|GeForce GTX 9|Radeon RX [56]/i.test(gpuString)) {
      return 'high';
    }
    return 'medium';
  } catch {
    return 'medium';
  }
}

export function buildPresetSettings(
  preset: 'low' | 'medium' | 'high' | 'ultra',
  showFps = false,
  fpsLimit: FpsLimitMode = 0
): GraphicsSettings {
  return {
    preset,
    ...PRESET_DETAILS[preset],
    fpsLimit,
    showFps,
  };
}

export function loadGraphicsSettings(): GraphicsSettings {
  if (typeof window === 'undefined') {
    return buildPresetSettings('medium');
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY_V2);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GraphicsSettings>;
      const base = buildPresetSettings(
        parsed.preset === 'low' ||
          parsed.preset === 'medium' ||
          parsed.preset === 'high' ||
          parsed.preset === 'ultra'
          ? parsed.preset
          : 'medium'
      );
      return {
        preset:
          parsed.preset === 'low' ||
          parsed.preset === 'medium' ||
          parsed.preset === 'high' ||
          parsed.preset === 'ultra' ||
          parsed.preset === 'custom'
            ? parsed.preset
            : base.preset,
        upscaler:
          parsed.upscaler === 'native' ||
          parsed.upscaler === 'quality' ||
          parsed.upscaler === 'balanced' ||
          parsed.upscaler === 'performance' ||
          parsed.upscaler === 'ultra' ||
          parsed.upscaler === 'auto'
            ? parsed.upscaler
            : base.upscaler,
        sharpness:
          typeof parsed.sharpness === 'number'
            ? Math.max(0, Math.min(100, Math.round(parsed.sharpness)))
            : base.sharpness,
        shadows:
          parsed.shadows === 'off' ||
          parsed.shadows === 'low' ||
          parsed.shadows === 'high' ||
          parsed.shadows === 'ultra'
            ? parsed.shadows
            : base.shadows,
        softShadows: typeof parsed.softShadows === 'boolean' ? parsed.softShadows : base.softShadows,
        drawDistance:
          parsed.drawDistance === 'near' ||
          parsed.drawDistance === 'medium' ||
          parsed.drawDistance === 'far' ||
          parsed.drawDistance === 'ultra'
            ? parsed.drawDistance
            : base.drawDistance,
        fpsLimit: parsed.fpsLimit === 30 || parsed.fpsLimit === 60 || parsed.fpsLimit === 0 ? parsed.fpsLimit : 0,
        showFps: Boolean(parsed.showFps),
        bloom: typeof parsed.bloom === 'boolean' ? parsed.bloom : base.bloom,
        fxaa: typeof parsed.fxaa === 'boolean' ? parsed.fxaa : base.fxaa,
        skyDome: typeof parsed.skyDome === 'boolean' ? parsed.skyDome : base.skyDome,
        grassDensity:
          parsed.grassDensity === 'off' || parsed.grassDensity === 'medium' || parsed.grassDensity === 'high'
            ? parsed.grassDensity
            : base.grassDensity,
        textureQuality:
          parsed.textureQuality === 'standard' || parsed.textureQuality === 'high'
            ? parsed.textureQuality
            : base.textureQuality,
        colorGrade: typeof parsed.colorGrade === 'boolean' ? parsed.colorGrade : base.colorGrade,
        weatherParticles:
          typeof parsed.weatherParticles === 'boolean' ? parsed.weatherParticles : base.weatherParticles,
        exposureLevel:
          parsed.exposureLevel === 'moody' ||
          parsed.exposureLevel === 'balanced' ||
          parsed.exposureLevel === 'bright'
            ? parsed.exposureLevel
            : base.exposureLevel,
        fov: typeof parsed.fov === 'number' ? Math.max(52, Math.min(82, Math.round(parsed.fov))) : base.fov,
      };
    }

    const legacy = localStorage.getItem(STORAGE_KEY_V1);
    if (legacy === 'low' || legacy === 'medium' || legacy === 'high') {
      return buildPresetSettings(legacy);
    }
  } catch {
    // ignore storage errors
  }

  return buildPresetSettings(detectHardwarePreset());
}

export function saveGraphicsSettings(settings: GraphicsSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}
