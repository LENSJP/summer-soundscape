import { createTrack, DEFAULT_VOLUME } from './audio';
import { SOUNDS } from './sounds';
import './style.css';

type Sound = {
  name: string;
  track: ReturnType<typeof createTrack>;
  status: 'stopped' | 'loading' | 'playing';
  volume: number;
  button: HTMLButtonElement;
  slider: HTMLInputElement;
};

function find<T extends Element>(selector: string, parent: ParentNode = document): T {
  const element = parent.querySelector<T>(selector);
  if (!element) throw new Error(`No element matches ${selector}`);
  return element;
}

const errorText = find('#error');
const guide = find<HTMLDialogElement>('#guide');
const restart = find<HTMLDialogElement>('#restart');

let error = '';

const sounds = SOUNDS.map(({ name, url }) => {
  const item = document.importNode(find<HTMLTemplateElement>('#sound').content, true);
  const sound: Sound = {
    name,
    track: createTrack(url),
    status: 'stopped',
    volume: DEFAULT_VOLUME,
    button: find('button', item),
    slider: find('input', item),
  };
  find('.name', item).textContent = name;
  sound.slider.ariaLabel = `${name}の音量`;
  sound.button.addEventListener('click', () => void toggle(sound));
  sound.slider.addEventListener('input', () => changeVolume(sound, sound.slider.valueAsNumber));
  find('#sounds').append(item);
  return sound;
});

// The only place that writes state to the page.
function render() {
  for (const { status, volume, button, slider } of sounds) {
    button.ariaPressed = String(status !== 'stopped');
    button.ariaBusy = String(status === 'loading');
    slider.valueAsNumber = volume;
  }
  // Writing the same text again could make screen readers repeat it.
  if (errorText.textContent !== error) errorText.textContent = error;
}

function changeVolume(sound: Sound, volume: number) {
  sound.volume = volume;
  sound.track.setVolume(volume);
  render();
}

function stop(sound: Sound) {
  sound.track.stop();
  sound.status = 'stopped';
  render();
}

async function toggle(sound: Sound) {
  if (sound.status !== 'stopped') return stop(sound);

  error = '';
  sound.status = 'loading';
  render();
  try {
    if (await sound.track.play()) sound.status = 'playing';
  } catch (cause) {
    console.error(cause);
    sound.status = 'stopped';
    error = `「${sound.name}」を再生できませんでした。もう一度お試しください。`;
  }
  render();
}

find('#sound-count').textContent = String(SOUNDS.length);
find('#open-guide').addEventListener('click', () => guide.showModal());
find('#open-restart').addEventListener('click', () => restart.showModal());
for (const dialog of [guide, restart]) {
  dialog.addEventListener('click', ({ target, clientX, clientY }) => {
    // Clicks on the backdrop target the dialog itself, but so do clicks on its padding.
    if (target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (clientX < left || clientX > right || clientY < top || clientY > bottom) dialog.close();
  });
}
find('#reset').addEventListener('click', () => {
  error = '';
  for (const sound of sounds) {
    stop(sound);
    changeVolume(sound, DEFAULT_VOLUME);
  }
});
render();
