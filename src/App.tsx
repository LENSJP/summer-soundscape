import { type Component, createSignal, For } from 'solid-js';
import { createStore } from 'solid-js/store';
import { createTrack, DEFAULT_VOLUME } from './audio';
import { SOUNDS, type SoundId } from './sounds';
import { ChevronRight } from 'lucide-solid';
// Simple SVG icons to avoid import issues
const PlayIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5,3 19,12 5,21" />
  </svg>
);

const PauseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4" width="4" height="16" />
    <rect x="14" y="4" width="4" height="16" />
  </svg>
);

const VolumeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" />
    <path
      d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"
      stroke="currentColor"
      fill="none"
    />
  </svg>
);

type Status = 'stopped' | 'loading' | 'playing';

const tracks = Object.fromEntries(
  SOUNDS.map((sound) => [sound.id, createTrack(sound.url)])
) as Record<SoundId, ReturnType<typeof createTrack>>;

const App: Component = () => {
  const [state, setState] = createStore(
    Object.fromEntries(
      SOUNDS.map((sound) => [sound.id, { status: 'stopped', volume: DEFAULT_VOLUME }])
    ) as Record<SoundId, { status: Status; volume: number }>
  );
  const [error, setError] = createSignal<string | null>(null);
  const [showHowToUse, setShowHowToUse] = createSignal(false);
  const [showRestart, setShowRestart] = createSignal(false);

  const changeVolume = (id: SoundId, volume: number) => {
    setState(id, 'volume', volume);
    tracks[id].setVolume(volume);
  };

  const stop = (id: SoundId) => {
    tracks[id].stop();
    setState(id, 'status', 'stopped');
  };

  const toggle = async ({ id, name }: (typeof SOUNDS)[number]) => {
    if (state[id].status !== 'stopped') return stop(id);

    setError(null);
    setState(id, 'status', 'loading');
    try {
      if (await tracks[id].play()) setState(id, 'status', 'playing');
    } catch (cause) {
      console.error(cause);
      setState(id, 'status', 'stopped');
      setError(`「${name}」を再生できませんでした。もう一度お試しください。`);
    }
  };

  const reset = () => {
    for (const { id } of SOUNDS) {
      stop(id);
      changeVolume(id, DEFAULT_VOLUME);
    }
    setError(null);
    setShowRestart(false);
  };

  return (
    <div class="min-h-screen flex flex-col relative">
      {/* Fixed background */}
      <div
        class="fixed inset-0 bg-cover bg-center bg-no-repeat -z-10"
        style="background-image: url('./background.webp')"
      />

      {/* Logo at top left */}
      <div class="logo-position">
        <img src="./logo.svg" alt="夏の存在証明" class="h-8" />
      </div>

      {/* Top right buttons */}
      <div class="top-right-buttons">
        <button
          onClick={() => setShowHowToUse(true)}
          class="text-sm text-white hover:text-gray-200 px-3 py-1"
          style="font-family: serif; background: none; border: none; color: white;"
        >
          使い方
        </button>
        <button
          onClick={() => setShowRestart(true)}
          class="text-sm text-white hover:text-gray-200 px-3 py-1"
          style="font-family: serif; background: none; border: none; color: white;"
        >
          はじめから
        </button>
      </div>

      {/* Error display */}
      <div role="alert">
        {error() && (
          <div class="mb-6 p-4 rounded-lg max-w-3xl mx-auto w-full">
            <p class="text-red-700 text-sm bg-white/90 p-2 rounded">{error()}</p>
          </div>
        )}
      </div>

      {/* Spacer to push content to bottom */}
      <div class="flex-grow" />

      {/* Sound Controls at bottom - 4x2 grid */}
      <div class="sound-controls">
        <div class="sound-grid">
          <For each={SOUNDS}>
            {(sound) => {
              const status = () => state[sound.id].status;
              return (
                <div class="p-4">
                  {/* Top row: Sound name immediately followed by play button */}
                  <div class="sound-header">
                    <span class="text-sm font-medium text-gray-800">{sound.name}</span>
                    <button
                      onClick={() => toggle(sound)}
                      aria-label={sound.name}
                      aria-pressed={status() === 'stopped' ? 'false' : 'true'}
                      aria-busy={status() === 'loading' ? 'true' : 'false'}
                      class={`w-8 h-8 rounded-none flex items-center justify-center transition-colors border-none ${
                        status() !== 'stopped'
                          ? 'text-green-600'
                          : 'text-gray-600 hover:text-gray-800'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                      style="background: none; -webkit-appearance: none; color: inherit;"
                    >
                      {status() === 'stopped' ? <PlayIcon /> : <PauseIcon />}
                    </button>
                  </div>

                  {/* Bottom row: Volume icon and slider aligned vertically */}
                  <div class="flex items-center space-x-3">
                    <div class="text-gray-600 flex-shrink-0 flex items-center">
                      <VolumeIcon />
                    </div>
                    <div class="flex-1 relative flex items-center">
                      <input
                        type="range"
                        aria-label={`${sound.name}の音量`}
                        min="0"
                        max="100"
                        value={state[sound.id].volume}
                        onInput={(e) => changeVolume(sound.id, e.currentTarget.valueAsNumber)}
                        class="custom-slider w-full h-2 cursor-pointer disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>
              );
            }}
          </For>
        </div>
      </div>

      {/* Debug info */}
      {/* <div style="position: fixed; top: 50px; left: 50px; background: red; color: white; padding: 5px; z-index: 999;"> */}
      {/*   Modal State: {showHowToUse() ? 'OPEN' : 'CLOSED'} */}
      {/* </div> */}

      {/* How to Use Modal */}
      {showHowToUse() && (
        <div
          class="fixed inset-0 z-50 flex items-center justify-center"
          style="background: rgba(0,0,0,0.5); position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;"
        >
          <div
            class="bg-white p-6 relative"
            style="background: white; padding: 24px; border-radius: 8px; width: 800px; height: 500px; overflow-y: auto; margin: 16px; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;"
          >
            <button
              onClick={() => setShowHowToUse(false)}
              class="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-xl"
              style="position: absolute; top: 8px; right: 8px; background: none; border: none; font-size: 20px; cursor: pointer;"
            >
              ×
            </button>
            <h2
              class="text-lg font-bold mb-4"
              style="font-size: 18px; font-weight: bold; margin-bottom: 24px; text-align: center;"
            >
              使い方
            </h2>
            <div
              class="text-sm text-gray-700 space-y-2"
              style="font-size: 14px; color: #374151; text-align: center; margin-bottom: 32px;"
            >
              <ol style="list-style: none; padding: 0;">
                <li>8つの夏の音を聴きながら、音の中に存在する夏を思い浮かべる</li>
                <li>カルーセルを調整して音を組み合わせ、自分の記憶に残る夏の音を作る</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* Restart Modal */}
      {showRestart() && (
        <div
          class="fixed inset-0 z-50 flex items-center justify-center"
          style="background: rgba(0,0,0,0.5); position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;"
        >
          <div
            class="bg-white p-6 relative"
            style="background: white; padding: 24px; border-radius: 8px; width: 800px; height: 500px; overflow-y: auto; margin: 16px; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;"
          >
            <button
              onClick={() => setShowRestart(false)}
              class="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-xl"
              style="position: absolute; top: 8px; right: 8px; background: none; border: none; font-size: 20px; cursor: pointer;"
            >
              ×
            </button>
            <h2
              class="text-lg font-bold mb-4"
              style="font-size: 18px; font-weight: bold; margin-bottom: 24px; text-align: center;"
            >
              はじめから
            </h2>
            <div
              class="text-sm text-gray-700 space-y-2"
              style="font-size: 14px; color: #374151; text-align: center; margin-bottom: 32px;"
            >
              <p>これまでのデータを全て削除し、初めから作り直しますか？</p>
            </div>
            <div style="display: flex; flex-direction: column; align-items: center; gap: 16px;">
              <button
                onClick={reset}
                style="width: 350px; height: 40px; flex-shrink: 0; border-radius: 50px; border: 1px solid #000; font-family: serif; background: none; color: #000; display: flex; align-items: center; justify-content: center; gap: 8px;"
                class="hover:bg-gray-100"
              >
                はじめから作り直す
                <ChevronRight size={16} />
              </button>
              <button
                onClick={() => setShowRestart(false)}
                style="width: 350px; height: 40px; flex-shrink: 0; border-radius: 50px; border: 1px solid #000; font-family: serif; background: none; color: #000; display: flex; align-items: center; justify-content: center; gap: 8px;"
                class="hover:bg-gray-100"
              >
                キャンセルする
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
