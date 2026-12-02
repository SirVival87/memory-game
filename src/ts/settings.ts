/**
 * Event handling of the settings page: store the selection, swap the preview, enable the start button.
 */

import { IMG_PATH } from './constants';
import { state } from './state';
import type { BoardSize, Player, Theme } from './types';

/** Name of a settings group, equals the name attribute of its radio buttons. */
type SettingName = 'theme' | 'player' | 'boardSize';

/** Number of settings groups (theme, player, board size) that must be chosen before the game can start. */
const settingsCount = 3;

/** Text shown in the bar for each theme. */
const themeLabels: Record<Theme, string> = {
  'code-vibes': 'Code vibes theme',
  'gaming': 'Gaming theme',
  'da-projects': 'DA Projects theme',
  'food': 'Foods theme',
};

/** Text shown in the bar for each player. */
const playerLabels: Record<Player, string> = {
  blue: 'Blue Player',
  orange: 'Orange Player',
};

/** All board sizes, used to find the longest bar text. */
const boardSizes: BoardSize[] = [16, 24, 36];

/** Text shown in the bar while nothing is chosen in a group. */
const barPlaceholders: Record<SettingName, string> = {
  theme: 'Game theme',
  player: 'Player',
  boardSize: 'Board size',
};

/** Id of the bar entry for each group. */
const barIds: Record<SettingName, string> = {
  theme: 'bar-theme',
  player: 'bar-player',
  boardSize: 'bar-board-size',
};

/** Theme whose preview is shown while no theme is chosen. */
const defaultPreview: Theme = 'code-vibes';

/**
 * Connects the settings form: clicks select or deselect options, hovering a theme shows its preview,
 * submit starts the game.
 * @param onStart - Called when the start button is clicked and all settings are chosen.
 */
export function initSettings(onStart: () => void): void {
  const form = document.getElementById('settings-form') as HTMLFormElement;
  form.addEventListener('click', handleOptionClick);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (countSelections() === settingsCount) {
      onStart();
    }
  });
  addPreviewHover();
  preloadPreviews();
  reserveBarWidths();
  updateSettingsView();
}

/**
 * Selects the clicked option, or deselects it when it was already selected.
 * @param event - Click inside the form; only clicks on radio inputs are handled.
 */
function handleOptionClick(event: MouseEvent): void {
  if (!(event.target instanceof HTMLInputElement)) {
    return;
  }
  const input = event.target;
  const name = input.name as SettingName;
  const wasSelected = String(state[name]) === input.value;
  input.checked = !wasSelected;
  if (wasSelected) {
    pauseHoverPreview(input);
  }
  selectSetting(name, wasSelected ? null : input.value);
  updateSettingsView();
}

/**
 * Hides the hover preview of a just deselected option until the mouse leaves it,
 * so the arrow can run its deselect animation although the mouse is still on the option.
 * @param input - Radio input that was deselected.
 */
function pauseHoverPreview(input: HTMLInputElement): void {
  const option = input.closest('.radio') as HTMLElement;
  option.classList.add('radio--deselected');
  option.addEventListener('mouseleave', () => {
    option.classList.remove('radio--deselected');
  }, { once: true });
}

/**
 * Stores a setting in the state. Null clears it.
 * @param name - Settings group.
 * @param value - Value of the radio input, or null to deselect.
 */
function selectSetting(name: SettingName, value: string | null): void {
  switch (name) {
    case 'theme':
      state.theme = value as Theme | null;
      break;
    case 'player':
      state.player = value as Player | null;
      break;
    case 'boardSize':
      state.boardSize = value === null ? null : (Number(value) as BoardSize);
      break;
  }
}

/**
 * Updates everything that depends on the selection: bar texts, preview, squares and start button.
 */
function updateSettingsView(): void {
  updateBar();
  updatePreview();
  updateProgress();
}

/**
 * Writes the current selection into the bar, or the placeholder if a group is not chosen.
 */
function updateBar(): void {
  setBarText('theme', state.theme ? themeLabels[state.theme] : null);
  setBarText('player', state.player ? playerLabels[state.player] : null);
  setBarText('boardSize', state.boardSize ? getBoardLabel(state.boardSize) : null);
}

/**
 * Builds the bar text for a board size.
 * @param boardSize - Number of cards.
 * @returns Text like "Board-16 Cards".
 */
function getBoardLabel(boardSize: BoardSize): string {
  return `Board-${boardSize} Cards`;
}

/**
 * Sets the text of one bar entry.
 * @param name - Settings group.
 * @param text - Text to show, or null for the placeholder.
 */
function setBarText(name: SettingName, text: string | null): void {
  const entry = document.querySelector(`#${barIds[name]} .settings__bar-text`) as HTMLElement;
  entry.textContent = text ?? barPlaceholders[name];
}

/**
 * Puts every possible text of a bar entry invisibly into the entry. All texts lie on top of each other
 * (see .settings__bar-item in the SCSS), so the entry is as wide as its widest text and entries
 * and dividers stay in place when the selection changes.
 */
function reserveBarWidths(): void {
  const texts: Record<SettingName, string[]> = {
    theme: Object.values(themeLabels),
    player: Object.values(playerLabels),
    boardSize: boardSizes.map(getBoardLabel),
  };
  (Object.keys(texts) as SettingName[]).forEach((name) => {
    const entry = document.getElementById(barIds[name]) as HTMLElement;
    [...texts[name], barPlaceholders[name]].forEach((text) => entry.append(createReserveText(text)));
  });
}

/**
 * Creates an invisible text that only reserves its width in a bar entry.
 * @param text - Possible text of the entry.
 * @returns Hidden span element.
 */
function createReserveText(text: string): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = 'settings__bar-reserve';
  span.ariaHidden = 'true';
  span.textContent = text;
  return span;
}

/**
 * Shows the preview of a theme while the mouse is on its option, and the chosen theme again afterwards.
 */
function addPreviewHover(): void {
  document.querySelectorAll<HTMLInputElement>('input[name="theme"]').forEach((input) => {
    const option = input.closest('.radio') as HTMLElement;
    option.addEventListener('mouseenter', () => setPreview(input.value as Theme, false));
    option.addEventListener('mouseleave', updatePreview);
  });
}

/**
 * Loads all preview images in advance, so they appear at once on hover.
 */
function preloadPreviews(): void {
  (Object.keys(themeLabels) as Theme[]).forEach((theme) => {
    new Image().src = getPreviewPath(theme);
  });
}

/**
 * Shows the preview image of the chosen theme. Without a chosen theme the default preview
 * is shown dimmed, so it does not look like a selection.
 */
function updatePreview(): void {
  setPreview(state.theme ?? defaultPreview, state.theme === null);
}

/**
 * Sets the preview image.
 * @param theme - Theme whose preview is shown.
 * @param isPlaceholder - True to show it dimmed.
 */
function setPreview(theme: Theme, isPlaceholder: boolean): void {
  const preview = document.getElementById('settings-preview') as HTMLImageElement;
  preview.src = getPreviewPath(theme);
  preview.classList.toggle('settings__preview--placeholder', isPlaceholder);
}

/**
 * Builds the path of a preview image.
 * @param theme - Theme of the preview.
 * @returns Path like ".../previews/gaming.png".
 */
function getPreviewPath(theme: Theme): string {
  return `${IMG_PATH}previews/${theme}.png`;
}

/**
 * Shows one square per chosen group and enables the start button once all groups are chosen.
 */
function updateProgress(): void {
  const count = countSelections();
  document.querySelectorAll('.settings__divider').forEach((divider, index) => {
    divider.classList.toggle('settings__divider--active', index < count);
  });
  const startButton = document.querySelector('.button--start') as HTMLButtonElement;
  startButton.disabled = count < settingsCount;
}

/**
 * Counts how many settings groups are chosen.
 * @returns Number between 0 and settingsCount.
 */
function countSelections(): number {
  return [state.theme, state.player, state.boardSize].filter((value) => value !== null).length;
}
