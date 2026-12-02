/**
 * HTML templates for the game page: header, board, cards and the exit dialog.
 */

import { IMG_PATH } from '../constants';
import { state } from '../state';
import type { Card, Player } from '../types';
import { getExitDialogTemplate } from './popup-template';


/**
 * Returns the HTML of the game page: header, board and exit dialog.
 * @returns HTML string for the main container.
 */
export function getGameTemplate(): string {
  return `
    <section class="game" aria-labelledby="game-title">
      <h1 class="visually-hidden" id="game-title">Memory game</h1>
      <div class="container game__container">
        ${getHeaderTemplate()}
        ${getBoardTemplate()}
      </div>
      ${getExitDialogTemplate()}
    </section>
  `;
}

/**
 * Returns the header with scores, current player and exit button.
 * @returns HTML string of the header.
 */
function getHeaderTemplate(): string {
  return `
    <header class="game__header game__header--${state.theme}">
      ${getScoreboardTemplate()}
      <p class="game__current">
        Current player: <span class="game__player-tag" id="current-player" role="img"></span>
      </p>
      <button class="game__exit game__exit--${state.theme}" id="exit-button" type="button" aria-label="Exit game">
        <span class="game__exit-icon" aria-hidden="true"></span>
        <span class="game__exit-text">Exit game</span>
      </button>
    </header>
  `;
}

/**
 * Returns the box with the scores of both players, used in the game header and on the game over screen.
 * @param isLarge - True for the bigger version on the game over screen.
 * @returns HTML string of the scoreboard.
 */
export function getScoreboardTemplate(isLarge = false): string {
  const sizeClass = isLarge ? 'scoreboard--large' : '';
  return `
    <div class="scoreboard scoreboard--${state.theme} ${sizeClass}">
      ${getScoreTemplate('orange')}
      ${getScoreTemplate('blue')}
    </div>
  `;
}

/**
 * Returns the score of one player: icon, name (only visible in the code vibes theme) and number of found pairs.
 * @param player - Player color, used for the color and the id of the number.
 * @returns HTML string of the score.
 */
function getScoreTemplate(player: Player): string {
  return `
    <span class="scoreboard__score scoreboard__score--${player}" aria-label="${player} score">
      <span class="scoreboard__icon" aria-hidden="true"></span>
      <span class="scoreboard__name">${player}</span>
      <span class="scoreboard__count">
        <span id="score-${player}">${state.scores[player]}</span>
        ${getScoreReserveTemplate()}
      </span>
    </span>
  `;
}

/**
 * Returns every score that is possible on the chosen board as invisible text. All numbers lie on top of
 * the real score (see .scoreboard__count in the SCSS), so the box is as wide as its widest number and
 * nothing moves when a score changes. Most theme fonts have digits of different widths.
 * @returns HTML string of the hidden numbers, from 0 up to the number of pairs.
 */
function getScoreReserveTemplate(): string {
  const pairCount = (state.boardSize ?? 0) / 2;
  let html = '';
  for (let score = 0; score <= pairCount; score++) {
    html += `<span class="scoreboard__reserve" aria-hidden="true">${score}</span>`;
  }
  return html;
}

/**
 * Returns the board with all cards of the deck inside the area below the header.
 * The area fills the remaining height; its size decides the number of columns and the card size.
 * @returns HTML string of the board area.
 */
function getBoardTemplate(): string {
  return `
    <div class="game__board-area" id="board-area">
      <div class="game__board game__board--${state.boardSize}" id="board">
        ${state.cards.map(getCardTemplate).join('')}
      </div>
    </div>
  `;
}

/**
 * Returns the HTML of one card with back and front side.
 * @param card - Card of the deck.
 * @returns HTML string of the card.
 */
function getCardTemplate(card: Card): string {
  return `
    <button class="card" type="button" data-id="${card.id}" aria-label="Memory card">
      <span class="card__inner">
        <img class="card__face card__face--back" src="${IMG_PATH}themes/${state.theme}/card-back.svg" alt="">
        <img class="card__face card__face--front" src="${getCardImage(card.motifNumber)}" alt="">
      </span>
    </button>
  `;
}

/**
 * Builds the image path of a card motif for the chosen theme.
 * The number in the file name always has fileNumberDigits digits (card-07.svg).
 * @param motifNumber - Motif number between 1 and 18.
 * @returns Path like ".../themes/gaming/card-07.svg".
 */
function getCardImage(motifNumber: number): string {
  const fileNumberDigits = 2;
  const number = String(motifNumber).padStart(fileNumberDigits, '0');
  return `${IMG_PATH}themes/${state.theme}/card-${number}.svg`;
}
