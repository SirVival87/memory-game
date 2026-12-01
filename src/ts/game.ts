/**
 * Event handling of the game page: card clicks, turn flow, header updates and the exit dialog.
 */

import { BOARD_COLUMN_OPTIONS, FLIP_DELAY } from './constants';
import {
  canFlip,
  findCard,
  flipCard,
  isGameOver,
  isPair,
  isTurnComplete,
  missPair,
  scorePair,
  setBoardLock,
} from './game-logic';
import { state } from './state';
import type { BoardSize, Card } from './types';

/** Free space for the board in px, the gap between the cards and the card shape. */
interface BoardArea {
  width: number;
  height: number;
  gap: number;
  /** Card height divided by card width (--card-ratio from the theme). */
  ratio: number;
}

/**
 * Connects the game page: card clicks, exit button and dialog, board layout.
 * @param onExit - Called when the player leaves the game.
 * @param onGameOver - Called when all pairs are found.
 */
export function initGame(onExit: () => void, onGameOver: () => void): void {
  const board = getElement('board');
  board.addEventListener('click', (event) => handleCardClick(event, onGameOver));
  addExitListeners(onExit);
  watchBoardArea();
  renderScore();
  renderCurrentPlayer();
}

/**
 * Sets the board layout right away and again whenever the free space below the header changes.
 */
function watchBoardArea(): void {
  const observer = new ResizeObserver(() => updateBoardLayout(observer));
  updateBoardLayout(observer); // sofort, nicht erst beim nächsten Neuzeichnen
  observer.observe(getElement('board-area'));
}

/**
 * Reads the free space and the gap, picks the number of columns with the biggest cards
 * and passes columns and rows to the CSS. The card size itself is calculated in CSS.
 * @param observer - Stopped as soon as the game page is left.
 */
function updateBoardLayout(observer: ResizeObserver): void {
  const areaElement = document.getElementById('board-area');
  const board = document.getElementById('board');
  if (!areaElement || !board || !state.boardSize) {
    observer.disconnect(); // the game page was left
    return;
  }
  const columns = getBestColumns(state.boardSize, readBoardArea(areaElement, board));
  board.style.setProperty('--board-columns', String(columns));
  board.style.setProperty('--board-rows', String(state.boardSize / columns));
}

/**
 * Reads the free space below the header and the gap and card shape from the CSS.
 * @param areaElement - Area below the header.
 * @param board - Board inside the area.
 * @returns Free space, gap and card ratio.
 */
function readBoardArea(areaElement: HTMLElement, board: HTMLElement): BoardArea {
  const style = getComputedStyle(board);
  return {
    width: areaElement.clientWidth,
    height: areaElement.clientHeight,
    gap: parseFloat(style.columnGap),
    ratio: parseFloat(style.getPropertyValue('--card-ratio')) || 1,
  };
}

/**
 * Tries every allowed number of columns and returns the one that gives the biggest cards.
 * On a tie the first option (layout from Figma) wins.
 * @param cardCount - Number of cards on the board.
 * @param area - Free space and gap.
 * @returns Number of columns.
 */
function getBestColumns(cardCount: BoardSize, area: BoardArea): number {
  const options = BOARD_COLUMN_OPTIONS[cardCount];
  const sizes = options.map((columns) => getCardSize(columns, cardCount / columns, area));
  return options[sizes.indexOf(Math.max(...sizes))];
}

/**
 * Calculates how wide the cards can be so that the grid fits into the free space.
 * @param columns - Number of columns.
 * @param rows - Number of rows.
 * @param area - Free space, gap and card ratio.
 * @returns Width of one card in px.
 */
function getCardSize(columns: number, rows: number, area: BoardArea): number {
  const fitWidth = (area.width - (columns - 1) * area.gap) / columns;
  const fitHeight = (area.height - (rows - 1) * area.gap) / rows / area.ratio;
  return Math.min(fitWidth, fitHeight);
}

/**
 * Handles a click on the board: turns the card over and evaluates the turn when two are open.
 * @param event - Click inside the board; only clicks on cards are handled.
 * @param onGameOver - Passed on, called when the last pair is found.
 */
function handleCardClick(event: MouseEvent, onGameOver: () => void): void {
  const card = getClickedCard(event);
  if (!card || !canFlip(card)) {
    return;
  }
  flipCard(card);
  renderCard(card);
  if (isTurnComplete()) {
    resolveTurn(onGameOver);
  }
}

/**
 * Finds the card in the state that belongs to the clicked element.
 * @param event - Click inside the board.
 * @returns The card, or null if no card was clicked.
 */
function getClickedCard(event: MouseEvent): Card | null {
  const element = (event.target as HTMLElement).closest<HTMLElement>('.card');
  if (!element) {
    return null;
  }
  return findCard(Number(element.dataset.id)) ?? null;
}

/**
 * Evaluates the two face-up cards: keeps a pair open, otherwise turns them back after FLIP_DELAY.
 * @param onGameOver - Called when the last pair is found.
 */
function resolveTurn(onGameOver: () => void): void {
  if (isPair()) {
    handleMatch(onGameOver);
  } else {
    handleMismatch();
  }
}

/**
 * Handles a found pair: score, header update and check for the end of the game.
 * @param onGameOver - Called when the last pair is found.
 */
function handleMatch(onGameOver: () => void): void {
  const pair = [...state.flippedCards];
  scorePair();
  pair.forEach(renderCard);
  renderScore();
  if (isGameOver()) {
    onGameOver();
  }
}

/**
 * Handles a miss: locks the board, turns the cards back after FLIP_DELAY and changes the player.
 */
function handleMismatch(): void {
  const pair = [...state.flippedCards];
  setBoardLock(true);
  setTimeout(() => {
    missPair();
    pair.forEach(renderCard);
    renderCurrentPlayer();
    setBoardLock(false);
  }, FLIP_DELAY);
}

/**
 * Shows or hides the front of a card on the board and marks found pairs.
 * @param card - Card whose element is updated.
 */
function renderCard(card: Card): void {
  const element = document.querySelector<HTMLElement>(`.card[data-id="${card.id}"]`);
  if (!element) {
    return; // the game page was left in the meantime
  }
  element.classList.toggle('is-flipped', card.isFlipped);
  element.classList.toggle('is-matched', card.isMatched);
}

/**
 * Writes the scores of both players into the header.
 */
function renderScore(): void {
  getElement('score-blue').textContent = String(state.scores.blue);
  getElement('score-orange').textContent = String(state.scores.orange);
}

/**
 * Shows whose turn it is in the header.
 */
function renderCurrentPlayer(): void {
  const tag = document.getElementById('current-player');
  if (!tag) {
    return; // the game page was left in the meantime
  }
  tag.dataset.player = state.currentPlayer;
  tag.setAttribute('aria-label', state.currentPlayer);
}

/**
 * Connects the exit button and the two buttons of the exit dialog.
 * @param onExit - Called when the player confirms leaving the game.
 */
function addExitListeners(onExit: () => void): void {
  getElement('exit-button').addEventListener('click', openExitDialog);
  getElement('back-to-game').addEventListener('click', closeExitDialog);
  getElement('confirm-exit').addEventListener('click', onExit);
}

/**
 * Opens the dialog "Are you sure you want to quit the game?".
 */
function openExitDialog(): void {
  (getElement('exit-dialog') as HTMLDialogElement).showModal();
}

/**
 * Closes the exit dialog and returns to the game.
 */
function closeExitDialog(): void {
  (getElement('exit-dialog') as HTMLDialogElement).close();
}

/**
 * Returns an element of the game page by its id.
 * @param id - Id from the game template.
 * @returns The element; it always exists while the game page is shown.
 */
function getElement(id: string): HTMLElement {
  return document.getElementById(id) as HTMLElement;
}
