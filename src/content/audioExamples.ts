import type { VideoLanguage } from '../utils/videoLanguage';

// Generated from the mixed audio examples (scratch tooling, not in the repo):
// duration in seconds, chapter starts and 64 loudness peaks per recording,
// so the player can draw the waveform and chapters without loading audio.
// The transcripts live next to the mp3 files in public/audio.

export type AudioTrack = 'booking' | 'webshop';

export interface AudioExampleMeta {
  duration: number;
  chapters: { title: string; start: number }[];
  peaks: number[];
}

export const audioExampleSrc = (track: AudioTrack, lang: VideoLanguage) => `/audio/aibooking-lydeksempel-${track}-${lang}.mp3`;

// Empty until new recordings are ready: BookingAudioDemo renders nothing
// while no language has both tracks.
export const AUDIO_EXAMPLES: Record<AudioTrack, Partial<Record<VideoLanguage, AudioExampleMeta>>> = {
  booking: {},
  webshop: {},
};
