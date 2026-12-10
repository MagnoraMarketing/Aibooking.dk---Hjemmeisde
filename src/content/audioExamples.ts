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

export const AUDIO_EXAMPLES: Record<AudioTrack, Partial<Record<VideoLanguage, AudioExampleMeta>>> = {
  "booking": {
    "da": {
      "duration": 89.95,
      "chapters": [
        {
          "title": "Booking",
          "start": 0.0
        },
        {
          "title": "Ombooking",
          "start": 49.25
        }
      ],
      "peaks": [
        0.57,
        0.47,
        0.45,
        0.46,
        0.39,
        0.6,
        1.0,
        0.83,
        0.46,
        0.56,
        0.5,
        0.44,
        0.77,
        0.7,
        0.37,
        0.33,
        0.43,
        0.32,
        0.28,
        0.9,
        0.31,
        0.59,
        0.4,
        0.9,
        0.93,
        0.81,
        0.68,
        0.52,
        0.27,
        0.34,
        0.32,
        0.42,
        0.32,
        0.63,
        0.0,
        0.55,
        0.49,
        0.42,
        0.48,
        0.36,
        0.56,
        0.81,
        0.85,
        0.4,
        0.43,
        0.38,
        0.82,
        0.71,
        0.47,
        0.43,
        0.4,
        0.51,
        0.44,
        0.41,
        0.45,
        0.72,
        0.54,
        0.48,
        0.7,
        0.44,
        0.37,
        0.88,
        0.36,
        0.32
      ]
    }
  },
  "webshop": {
    "da": {
      "duration": 67.22,
      "chapters": [
        {
          "title": "Spørgsmål om et produkt",
          "start": 0.0
        },
        {
          "title": "Ordrestatus",
          "start": 37.53
        }
      ],
      "peaks": [
        0.56,
        0.39,
        0.56,
        0.36,
        0.48,
        0.23,
        0.5,
        0.48,
        0.82,
        1.0,
        0.89,
        0.49,
        0.45,
        0.19,
        0.56,
        0.32,
        0.26,
        0.44,
        0.2,
        0.37,
        0.53,
        0.26,
        0.92,
        0.55,
        0.47,
        0.34,
        0.5,
        0.48,
        0.47,
        0.44,
        0.26,
        0.44,
        0.22,
        0.85,
        0.58,
        0.42,
        0.44,
        0.56,
        0.34,
        0.47,
        0.41,
        0.16,
        0.5,
        0.69,
        1.0,
        0.87,
        0.66,
        0.58,
        0.39,
        1.0,
        0.53,
        0.01,
        0.6,
        0.43,
        0.36,
        0.36,
        0.44,
        0.38,
        0.33,
        0.4,
        0.54,
        0.6,
        0.31,
        0.23
      ]
    }
  }
};
