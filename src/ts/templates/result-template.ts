/**
 * HTML templates for game over, winner and draw.
 */

import { IMG_PATH } from '../constants';
import { state } from '../state';
import type { Player } from '../types';
import { getScoreboardTemplate } from './game-template';

/** Viewport width in px from which the long confetti strip is used (Figma note, same as $breakpoint-widescreen). */
const widescreenMinWidth = 1440;

/** Path of the trophy on the winner screen of the gaming theme. */
const trophyPath = `${IMG_PATH}illustrations/trophy.png`;

/**
 * Loads the trophy in advance when the gaming theme is played. It is the largest image of the game
 * and would otherwise appear a moment after the winner text.
 */
export function preloadWinnerImage(): void {
  if (state.theme === 'gaming') {
    new Image().src = trophyPath;
  }
}

/**
 * Returns the HTML of the game over screen: headline and final score.
 * @returns HTML string for the main container.
 */
export function getGameOverTemplate(): string {
  return `
    <section class="result result--${state.theme} result--game-over">
      <div class="container result__content">
        <h1 class="result__headline">Game over</h1>
        <div class="result__final">
          <p class="result__subline">Final score</p>
          ${getScoreboardTemplate(true)}
        </div>
      </div>
    </section>
  `;
}

/**
 * Returns the HTML of the winner screen: confetti, winner name, pawn (trophy in the gaming theme) and back button.
 * @param winner - Player with more pairs.
 * @returns HTML string for the main container.
 */
export function getWinnerTemplate(winner: Player): string {
  return `
    <section class="result result--${state.theme} result--winner">
      ${getConfettiTemplate()}
      <div class="container result__content result__content--slide-in">
        <hgroup class="result__titles">
          <p class="result__subline">The winner is</p>
          <h1 class="result__headline result__headline--winner result__headline--${winner}">${winner} player</h1>
        </hgroup>
        ${getWinnerIconTemplate(winner)}
        ${getBackButtonTemplate()}
      </div>
    </section>
  `;
}

/**
 * Returns the HTML of the draw screen: headline, scale and back button.
 * @returns HTML string for the main container.
 */
export function getDrawTemplate(): string {
  return `
    <section class="result result--${state.theme} result--draw">
      <div class="container result__content result__content--slide-in">
        <hgroup class="result__titles">
          <p class="result__subline">It's a</p>
          <h1 class="result__headline result__headline--draw">Draw</h1>
        </hgroup>
        <span class="result__figure">
          <span class="result__icon result__icon--scale" aria-hidden="true"></span>
        </span>
        ${getBackButtonTemplate()}
      </div>
    </section>
  `;
}

/**
 * Returns the confetti at the top of the winner screen, the long strip from the widescreen breakpoint on.
 * Only the code vibes theme has confetti.
 * @returns HTML string of the confetti, or an empty string.
 */
function getConfettiTemplate(): string {
  if (state.theme !== 'code-vibes') {
    return '';
  }
  return `
    <picture>
      <source media="(min-width: ${widescreenMinWidth}px)" srcset="${IMG_PATH}illustrations/confetti-long.svg">
      <img class="result__confetti" src="${IMG_PATH}illustrations/confetti.svg" alt="">
    </picture>
  `;
}

/**
 * Returns the pawn in the color of the winner, or the trophy in the gaming theme.
 * @param winner - Player with more pairs.
 * @returns HTML string of the icon.
 */
function getWinnerIconTemplate(winner: Player): string {
  if (state.theme === 'gaming') {
    return `<img class="result__trophy" src="${trophyPath}" alt="">`;
  }
  return `
    <span class="result__figure">
      <span class="result__icon result__icon--pawn result__icon--${winner}" aria-hidden="true"></span>
    </span>
  `;
}

/**
 * Returns the button that leads back to the home page, styled for the active theme.
 * @returns HTML string of the button.
 */
function getBackButtonTemplate(): string {
  return `
    <button class="result__button result__button--${state.theme}" id="back-to-start" type="button">
      ${getBackButtonLabel()}
    </button>
  `;
}

/**
 * Returns the label of the back button: "Back to start" in the code vibes theme, "Home" in all others.
 * @returns Button text for the active theme.
 */
function getBackButtonLabel(): string {
  return state.theme === 'code-vibes' ? 'Back to start' : 'Home';
}
