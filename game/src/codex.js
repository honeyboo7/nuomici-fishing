// Nuomici Fishing — the fish codex: which species have been caught at least
// once. Uncaught species show as ???. One job: the collection.
import { SPECIES } from './fish.js';

export function createCodex() {
  return { caught: new Set() };
}

export function unlockCodex(codex, speciesId) {
  codex.caught.add(speciesId);
}

export function isCodexUnlocked(codex, speciesId) {
  return codex.caught.has(speciesId);
}

export function codexCount(codex) {
  return codex.caught.size;
}

export function codexTotal() {
  return SPECIES.length;
}
