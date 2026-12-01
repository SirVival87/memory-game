/**
 * Constants instead of magic numbers, e.g. FLIP_DELAY, GAME_OVER_DELAY, BOARD_SIZES, image paths.
 */

import type { BoardSize } from './types';

/** Base path of the images in public/img. Respects `base` from vite.config.ts. */
export const IMG_PATH = `${import.meta.env.BASE_URL}img/`;

/** Number of settings groups (theme, player, board size) that must be chosen before the game can start. */
export const SETTINGS_COUNT = 3;

/** Number of different motifs per theme (card-01 … card-18). */
export const CARD_MOTIF_COUNT = 18;

/** Time in ms before two non-matching cards are turned back. */
export const FLIP_DELAY = 1000;

/** Number of cards that are turned over per turn. */
export const CARDS_PER_TURN = 2;

/** Number of cards with the same motif (one pair). */
export const CARDS_PER_PAIR = 2;

/** Time in ms the "Game over" screen is shown before the winner appears. */
export const GAME_OVER_DELAY = 1200;

/** Viewport width in px from which the widescreen layout applies (Figma note, same as $breakpoint-widescreen). */
export const WIDESCREEN_MIN_WIDTH = 1440;

/**
 * Possible numbers of columns per board size; the rows follow from the number of cards.
 * The first entry is the layout from Figma and wins if two layouts give the same card size.
 * No layouts with 2 or 3 columns: they would make a narrow strip instead of a board.
 */
export const BOARD_COLUMN_OPTIONS: Record<BoardSize, number[]> = {
  16: [4, 8],
  24: [6, 4, 8],
  36: [6, 4, 9],
};
