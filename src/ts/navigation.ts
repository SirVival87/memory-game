/**
 * Render functions per screen: renderHome, renderSettings, renderGame, renderResult.
 */

import { getHomeTemplate } from './templates/home-template';
import { getSettingsTemplate } from './templates/settings-template';
import { initSettings } from './settings';
import { prepareGame, getWinner } from './game-logic';
import { getGameTemplate } from './templates/game-template';
import { getWinnerTemplate, getDrawTemplate, getGameOverTemplate } from './templates/result-template';
import { initGame } from './game';
import { resetState } from './state';
import { GAME_OVER_DELAY } from './constants';

const APP = document.getElementById('app');

/**
 * Inserts the home page template into the main container.
 */
export function renderHome(): void {
  if (APP) {
    APP.innerHTML = getHomeTemplate();
  }
  addPlayButtonListener();
}

/**
 * Opens the settings page when the play button is clicked.
 */
function addPlayButtonListener(): void {
  const playButton = document.getElementById('play-button');
  if (playButton) {
    playButton.addEventListener('click', renderSettings);
  }
}

/**
 * Inserts the settings page into the main container. Start opens the game board.
 */
export function renderSettings(): void {
  if (APP) {
    APP.innerHTML = getSettingsTemplate();
  }
  initSettings(startGame);
}

/**
 * Starts a new round with the chosen settings and shows the game board.
 */
function startGame(): void {
  prepareGame();
  renderGame();
}

/**
 * Inserts the game page into the main container and connects cards, header and exit dialog.
 */
export function renderGame(): void {
  if (APP) {
    APP.innerHTML = getGameTemplate();
  }
  initGame(leaveGame, renderResult);
}

/**
 * Leaves the game: resets the state, removes the theme and shows the home page.
 */
function leaveGame(): void {
  resetState();
  delete document.body.dataset.theme;
  renderHome();
}

/**
 * Shows the game over screen with the final score, then the winner or draw after GAME_OVER_DELAY.
 */
export function renderResult(): void {
  if (APP) {
    APP.innerHTML = getGameOverTemplate();
  }
  setTimeout(renderWinner, GAME_OVER_DELAY);
}

/**
 * Shows the winner or, if both players have the same score, the draw screen.
 */
function renderWinner(): void {
  const winner = getWinner();
  if (APP) {
    APP.innerHTML = winner ? getWinnerTemplate(winner) : getDrawTemplate();
  }
  addBackToStartListener();
}

/**
 * Leaves the result page and returns to the home page when "Back to start" is clicked.
 */
function addBackToStartListener(): void {
  const backButton = document.getElementById('back-to-start');
  if (backButton) {
    backButton.addEventListener('click', leaveGame);
  }
}