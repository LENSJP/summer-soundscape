export const DEFAULT_VOLUME = 50;

const MASTER_GAIN = 0.7;
// Time constant of volume changes in seconds. Instant changes are audible as clicks.
const SMOOTHING = 0.015;

let context: AudioContext | undefined;

/** Converts a slider value (0-100) to the gain of one sound. */
export const toGain = (volume: number) => (volume / 100) * MASTER_GAIN;

// Browsers allow audio only after a user gesture, so call this from a click handler, before any await.
function openContext(): AudioContext {
  if (!context) {
    // Safari only: without this, the iPhone silent switch mutes Web Audio.
    const { audioSession } = navigator as { audioSession?: { type: string } };
    if (audioSession) audioSession.type = 'playback';

    const created = new AudioContext();
    context = created;
    // iOS interrupts the context when the visitor leaves the page.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) void created.resume();
    });
  }
  void context.resume();
  return context;
}

async function load(url: string, context: AudioContext): Promise<AudioBuffer> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return context.decodeAudioData(await response.arrayBuffer());
}

/** A looping sound, loaded on first play. */
export function createTrack(url: string) {
  let volume = DEFAULT_VOLUME;
  let buffer: Promise<AudioBuffer> | undefined;
  let playing: { source: AudioBufferSourceNode; gain: GainNode } | undefined;
  // Counts play and stop calls, so that a play still loading can tell it was superseded.
  let latestCall = 0;

  function stop() {
    latestCall++;
    if (!playing) return;
    const { source, gain } = playing;
    const now = gain.context.currentTime;
    gain.gain.setTargetAtTime(0, now, SMOOTHING);
    source.stop(now + SMOOTHING * 8); // by then the fade is down to 0.03 %
    playing = undefined;
  }

  return {
    stop,

    /** Resolves to true once the sound plays, or to false if a later call superseded this one. */
    async play(): Promise<boolean> {
      stop();
      const call = latestCall;
      const context = openContext();
      const loading = (buffer ??= load(url, context));
      let loaded: AudioBuffer;
      try {
        loaded = await loading;
      } catch (error) {
        // Forget the failed load so that the next play retries, unless one already has.
        if (buffer === loading) buffer = undefined;
        if (call !== latestCall) return false;
        throw error;
      }
      if (call !== latestCall) return false;

      const gain = new GainNode(context, { gain: 0 });
      const source = new AudioBufferSourceNode(context, { buffer: loaded, loop: true });
      source.connect(gain).connect(context.destination);
      gain.gain.setTargetAtTime(toGain(volume), context.currentTime, SMOOTHING);
      source.start();
      playing = { source, gain };
      return true;
    },

    setVolume(value: number) {
      volume = value;
      if (!playing) return;
      const { gain } = playing;
      gain.gain.setTargetAtTime(toGain(value), gain.context.currentTime, SMOOTHING);
    },
  };
}
