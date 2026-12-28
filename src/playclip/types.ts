// Runtime types for the playclip data injected into this Phaser template.
// These mirror the JSON produced by the editor's /api/export/json builder
// (assets are wrapped as { id, type, values }), but only the fields the scene
// actually consumes are typed here.
import type { AudioMix } from './animation/mix';

import type { GlowStyle, GradientStyle, ShadowStyle, StrokeStyle } from './animation/styles';

import type { OrientationFrames } from './animation/frame';
import type { ReversedSegment } from './animation/pingpong';
import type { Interaction } from './animation/interactions';
import type { ClipLike } from './animation/clips';

export type Orientation = 'portrait' | 'landscape';

export interface Vec2 {
  x: number;
  y: number;
}

export type OrientationValue<T> = T | { landscape: T; portrait: T };

export interface AssetStyle {
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  textDecoration?: string;
  textAlign?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  color?: string;
  backgroundColor?: string;
  padding?: string;
  borderRadius?: string;
  fontFamily?: string;
  borderStyle?: string;
  borderColor?: string;
  borderWidth?: string;
  width?: string;
  height?: string;
  // Transform fields (mirrored from editor's AssetStyle)
  rotation?: number; // clockwise degrees
  flipX?: boolean;
  flipY?: boolean;
  // Animation fields (mirrored from editor's AssetStyle)
  animationStyle?: string;
  entryAnimation?: string;
  exitAnimation?: string;
  animationDuration?: number;
  animationEasing?: string;
  animationOpacityFrom?: number;
  animationOpacityTo?: number;
  animationScaleFrom?: number;
  animationScaleTo?: number;
  animationSlideDistance?: number;
  gestureSpeed?: number;
  gestureDistance?: number;
  entryDuration?: number;
  exitDuration?: number;
  /** Resting opacity 0–1. */
  opacity?: number;
  /** Rotation/scale pivot as % of the box (50/50 = centre). */
  anchorX?: number;
  anchorY?: number;
  /** Layer styles (see animation/styles.ts); absent = off. */
  shadow?: ShadowStyle;
  outerGlow?: GlowStyle;
  stroke?: StrokeStyle;
  gradient?: GradientStyle;
}

export interface ButtonAction {
  type: 'play' | 'seek' | 'cta';
  seekTime?: number;
  playStoreLink?: string | null;
  appStoreLink?: string | null;
}

export interface AudioAction {
  volume?: number;
  speed?: number; // Playback rate: 0.25, 0.5, 0.75, 1 (default), 1.25, 1.5, 2
  loop?: boolean;
  isActive?: boolean;
  muteVideo?: boolean;       // When true (default), mutes video while this asset plays
  playDuringFreeze?: boolean; // When true, audio continues playing during a freeze control
  freeRunning?: boolean;     // Continuous music: loops on whatever the timeline does (animation/mix.ts)
  fadeIn?: number;           // Seconds of fade at the clip's start (animation/mix.ts)
  fadeOut?: number;          // Seconds of fade before its end
  sourceOffset?: number;     // Seconds into the file where the clip starts
}

export type AssetType =
  | 'text'
  | 'button'
  | 'image'
  | 'audio'
  | 'transparent-button'
  | 'endcard'
  /** A bar that fills as a counter goes up (`progress`). */
  | 'progress';

export interface PlayclipAsset {
  id: string;
  /** An audio clip's mixer track (animation/mix.ts); absent = the first audio track. */
  trackId?: string;
  time: number;
  endTime: number;
  type: AssetType;
  content: string;
  position: OrientationValue<Vec2>;
  style?: OrientationValue<AssetStyle>;
  /** @deprecated Older payloads; buttons now use `interactions`. */
  buttonAction?: ButtonAction;
  /** What the viewer can do with the asset (see animation/interactions.ts). */
  interactions?: Interaction[];
  imageUrl?: string;
  audioUrl?: string;
  audioAction?: AudioAction;
  landscapeWidthPercentage?: number;
  landscapeHeightPercentage?: number;
  portraitWidthPercentage?: number;
  portraitHeightPercentage?: number;
  /** Stacking layer (see animation/layers.ts). */
  zIndex?: number;
  /** A progress bar's counter and full value (see animation/vars.ts). */
  progress?: { variable: string; max: number };
  /** The clip it belongs to (animation/clips.ts); absent = the first. */
  clipId?: string;
  /** Shown with the end card (global, timed with it after the clip that ends the ad). */
  onEndCard?: boolean;
  /** Text in other languages, by code (animation/locale.ts). */
  texts?: Record<string, string>;
}

/** One clip of a multi-clip playable; the first clip's video is `video`. */
export interface PlayclipClip extends ClipLike {
  name?: string;
  /** An added clip's video (data URI); null for the first clip. */
  src: string | null;
  pingPong?: ReversedSegment[];
}

export interface PlayclipVideo {
  videoSrc: string | null;
  portraitSrc: string | null;
  landscapeSrc: string | null;
  /** Ping-pong loops baked into the video (see animation/pingpong.ts). */
  pingPong?: ReversedSegment[];
}

// Each asset arrives wrapped with its editable schema; the scene only needs
// `values`. Raw assets (no wrapper) are also tolerated for flexibility.
export interface AssetEntry {
  id: string;
  type: AssetType;
  values: PlayclipAsset;
}

export interface PlayclipData {
  /** Orientation frames (see animation/frame.ts); absent = the video is the frame. */
  layout?: { frames?: OrientationFrames };
  version?: number;
  templateId?: string | null;
  name?: string | null;
  orientation?: Orientation | null;
  videoDuration?: number | null;
  video: PlayclipVideo;
  assets: Array<AssetEntry | PlayclipAsset>;
  controls?: unknown;
  /** Multi-clip playables (animation/clips.ts); absent = a single video. */
  clips?: PlayclipClip[];
  /** Audio tracks and levels (animation/mix.ts); absent = one track, one clip at a time. */
  audioMix?: AudioMix | null;  /** Play muted from load, sound from the first tap; absent = hold the poster until the first tap. */
  autoplay?: boolean;
}
