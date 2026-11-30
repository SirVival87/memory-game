/**
 * HTML template for the exit dialog.
 */

import { state } from '../state';
import type { Theme } from '../types';

/** Labels of the two dialog buttons per theme (Figma). */
interface DialogLabels {
  back: string;
  exit: string;
}

/** Button labels of the exit dialog for each theme. */
const DIALOG_LABELS: Record<Theme, DialogLabels> = {
  'code-vibes': { back: 'Back to game', exit: 'Exit game' },
  'gaming': { back: 'No, back to game', exit: 'Yes, quit game' },
  'da-projects': { back: 'Back to game', exit: 'Exit game' },
  'food': { back: 'No, back to game', exit: 'Exit game' },
};

/**
 * Returns the exit dialog "Are you sure you want to quit the game?", styled and labeled for the active theme.
 * @returns HTML string of the dialog.
 */
export function getExitDialogTemplate(): string {
  const labels = getDialogLabels();
  return `
    <dialog class="popup popup--${state.theme}" id="exit-dialog" aria-labelledby="exit-question">
      <p class="popup__question" id="exit-question">Are you sure you want to quit the game?</p>
      <div class="popup__buttons">
        <button class="popup__button popup__button--back" id="back-to-game" type="button">${labels.back}</button>
        <button class="popup__button popup__button--exit" id="confirm-exit" type="button">${labels.exit}</button>
      </div>
    </dialog>
  `;
}

/**
 * Returns the button labels of the exit dialog for the active theme.
 * @returns Labels of the back and the exit button.
 */
function getDialogLabels(): DialogLabels {
  return state.theme ? DIALOG_LABELS[state.theme] : DIALOG_LABELS['code-vibes'];
}
