import type { KeyDefinition, Language, RgbPaletteId } from '../types';

export const KEYBOARD_ROWS: KeyDefinition[][] = [
  [
    { code: 'Backquote', label: '`', shiftLabel: '~', ruLabel: 'ё', ruShiftLabel: 'Ё', widthU: 1, finger: 'lp' },
    { code: 'Digit1', label: '1', shiftLabel: '!', ruLabel: '1', ruShiftLabel: '!', widthU: 1, finger: 'lp' },
    { code: 'Digit2', label: '2', shiftLabel: '@', ruLabel: '2', ruShiftLabel: '"', widthU: 1, finger: 'lr' },
    { code: 'Digit3', label: '3', shiftLabel: '#', ruLabel: '3', ruShiftLabel: '№', widthU: 1, finger: 'lm' },
    { code: 'Digit4', label: '4', shiftLabel: '$', ruLabel: '4', ruShiftLabel: ';', widthU: 1, finger: 'li' },
    { code: 'Digit5', label: '5', shiftLabel: '%', ruLabel: '5', ruShiftLabel: '%', widthU: 1, finger: 'li' },
    { code: 'Digit6', label: '6', shiftLabel: '^', ruLabel: '6', ruShiftLabel: ':', widthU: 1, finger: 'ri' },
    { code: 'Digit7', label: '7', shiftLabel: '&', ruLabel: '7', ruShiftLabel: '?', widthU: 1, finger: 'ri' },
    { code: 'Digit8', label: '8', shiftLabel: '*', ruLabel: '8', ruShiftLabel: '*', widthU: 1, finger: 'rm' },
    { code: 'Digit9', label: '9', shiftLabel: '(', ruLabel: '9', ruShiftLabel: '(', widthU: 1, finger: 'rr' },
    { code: 'Digit0', label: '0', shiftLabel: ')', ruLabel: '0', ruShiftLabel: ')', widthU: 1, finger: 'rp' },
    { code: 'Minus', label: '-', shiftLabel: '_', ruLabel: '-', ruShiftLabel: '_', widthU: 1, finger: 'rp' },
    { code: 'Equal', label: '=', shiftLabel: '+', ruLabel: '=', ruShiftLabel: '+', widthU: 1, finger: 'rp' },
    { code: 'Backspace', label: 'Backspace', widthU: 2, finger: 'rp', isModifier: true },
  ],
  [
    { code: 'Tab', label: 'Tab', widthU: 1.5, finger: 'lp', isModifier: true },
    { code: 'KeyQ', label: 'Q', ruLabel: 'Й', widthU: 1, finger: 'lp' },
    { code: 'KeyW', label: 'W', ruLabel: 'Ц', widthU: 1, finger: 'lr' },
    { code: 'KeyE', label: 'E', ruLabel: 'У', widthU: 1, finger: 'lm' },
    { code: 'KeyR', label: 'R', ruLabel: 'К', widthU: 1, finger: 'li' },
    { code: 'KeyT', label: 'T', ruLabel: 'Е', widthU: 1, finger: 'li' },
    { code: 'KeyY', label: 'Y', ruLabel: 'Н', widthU: 1, finger: 'ri' },
    { code: 'KeyU', label: 'U', ruLabel: 'Г', widthU: 1, finger: 'ri' },
    { code: 'KeyI', label: 'I', ruLabel: 'Ш', widthU: 1, finger: 'rm' },
    { code: 'KeyO', label: 'O', ruLabel: 'Щ', widthU: 1, finger: 'rr' },
    { code: 'KeyP', label: 'P', ruLabel: 'З', widthU: 1, finger: 'rp' },
    { code: 'BracketLeft', label: '[', shiftLabel: '{', ruLabel: 'Х', widthU: 1, finger: 'rp' },
    { code: 'BracketRight', label: ']', shiftLabel: '}', ruLabel: 'Ъ', widthU: 1, finger: 'rp' },
    { code: 'Backslash', label: '\\', shiftLabel: '|', ruLabel: '\\', ruShiftLabel: '/', widthU: 1.5, finger: 'rp' },
  ],
  [
    { code: 'CapsLock', label: 'Caps', widthU: 1.75, finger: 'lp', isModifier: true },
    { code: 'KeyA', label: 'A', ruLabel: 'Ф', widthU: 1, finger: 'lp' },
    { code: 'KeyS', label: 'S', ruLabel: 'Ы', widthU: 1, finger: 'lr' },
    { code: 'KeyD', label: 'D', ruLabel: 'В', widthU: 1, finger: 'lm' },
    { code: 'KeyF', label: 'F', ruLabel: 'А', widthU: 1, finger: 'li' },
    { code: 'KeyG', label: 'G', ruLabel: 'П', widthU: 1, finger: 'li' },
    { code: 'KeyH', label: 'H', ruLabel: 'Р', widthU: 1, finger: 'ri' },
    { code: 'KeyJ', label: 'J', ruLabel: 'О', widthU: 1, finger: 'ri' },
    { code: 'KeyK', label: 'K', ruLabel: 'Л', widthU: 1, finger: 'rm' },
    { code: 'KeyL', label: 'L', ruLabel: 'Д', widthU: 1, finger: 'rr' },
    { code: 'Semicolon', label: ';', shiftLabel: ':', ruLabel: 'Ж', widthU: 1, finger: 'rp' },
    { code: 'Quote', label: "'", shiftLabel: '"', ruLabel: 'Э', widthU: 1, finger: 'rp' },
    { code: 'Enter', label: 'Enter', widthU: 2.25, finger: 'rp', isModifier: true },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', widthU: 2.25, finger: 'lp', isModifier: true },
    { code: 'KeyZ', label: 'Z', ruLabel: 'Я', widthU: 1, finger: 'lp' },
    { code: 'KeyX', label: 'X', ruLabel: 'Ч', widthU: 1, finger: 'lr' },
    { code: 'KeyC', label: 'C', ruLabel: 'С', widthU: 1, finger: 'lm' },
    { code: 'KeyV', label: 'V', ruLabel: 'М', widthU: 1, finger: 'li' },
    { code: 'KeyB', label: 'B', ruLabel: 'И', widthU: 1, finger: 'li' },
    { code: 'KeyN', label: 'N', ruLabel: 'Т', widthU: 1, finger: 'ri' },
    { code: 'KeyM', label: 'M', ruLabel: 'Ь', widthU: 1, finger: 'ri' },
    { code: 'Comma', label: ',', shiftLabel: '<', ruLabel: 'Б', widthU: 1, finger: 'rm' },
    { code: 'Period', label: '.', shiftLabel: '>', ruLabel: 'Ю', widthU: 1, finger: 'rr' },
    { code: 'Slash', label: '/', shiftLabel: '?', ruLabel: '.', ruShiftLabel: ',', widthU: 1, finger: 'rp' },
    { code: 'ShiftRight', label: 'Shift', widthU: 2.75, finger: 'rp', isModifier: true },
  ],
  [
    { code: 'ControlLeft', label: 'Ctrl', widthU: 1.25, finger: 'lp', isModifier: true },
    { code: 'MetaLeft', label: 'Win', widthU: 1.25, finger: 'lp', isModifier: true },
    { code: 'AltLeft', label: 'Alt', widthU: 1.25, finger: 'thumb', isModifier: true },
    { code: 'Space', label: 'Space', widthU: 6.25, finger: 'thumb' },
    { code: 'AltRight', label: 'Alt', widthU: 1.25, finger: 'thumb', isModifier: true },
    { code: 'Fn', label: 'Fn', widthU: 1.25, finger: 'rp', isModifier: true },
    { code: 'ContextMenu', label: 'Menu', widthU: 1.25, finger: 'rp', isModifier: true },
    { code: 'ControlRight', label: 'Ctrl', widthU: 1.25, finger: 'rp', isModifier: true },
  ],
];

export const RGB_PALETTES: Record<
  RgbPaletteId,
  { name: string; primary: string; secondary: string; glow: string }
> = {
  amber: {
    name: 'Amber Forge',
    primary: '#f59e0b',
    secondary: '#fb7185',
    glow: 'rgba(245, 158, 11, 0.48)',
  },
  emerald: {
    name: 'Emerald Pulse',
    primary: '#10b981',
    secondary: '#22d3ee',
    glow: 'rgba(16, 185, 129, 0.45)',
  },
  cyan: {
    name: 'Ice Cyan',
    primary: '#06b6d4',
    secondary: '#6366f1',
    glow: 'rgba(6, 182, 212, 0.48)',
  },
  crimson: {
    name: 'Crimson Sport',
    primary: '#ef4444',
    secondary: '#f97316',
    glow: 'rgba(239, 68, 68, 0.48)',
  },
  spectrum: {
    name: 'Spectrum',
    primary: '#a855f7',
    secondary: '#06b6d4',
    glow: 'rgba(168, 85, 247, 0.44)',
  },
};

export const FINGER_LABELS_UZ: Record<KeyDefinition['finger'], string> = {
  lp: 'Chap jimjiloq',
  lr: 'Chap nomsiz barmoq',
  lm: 'Chap o‘rta barmoq',
  li: 'Chap ko‘rsatkich',
  ri: 'O‘ng ko‘rsatkich',
  rm: 'O‘ng o‘rta barmoq',
  rr: 'O‘ng nomsiz barmoq',
  rp: 'O‘ng jimjiloq',
  thumb: 'Bosh barmoq',
};

const LATIN_CHAR_TO_CODE: Record<string, { code: string; shift?: boolean }> = {
  ' ': { code: 'Space' },
  '\n': { code: 'Enter' },
  '`': { code: 'Backquote' },
  '~': { code: 'Backquote', shift: true },
  '1': { code: 'Digit1' },
  '!': { code: 'Digit1', shift: true },
  '2': { code: 'Digit2' },
  '@': { code: 'Digit2', shift: true },
  '3': { code: 'Digit3' },
  '#': { code: 'Digit3', shift: true },
  '4': { code: 'Digit4' },
  '$': { code: 'Digit4', shift: true },
  '5': { code: 'Digit5' },
  '%': { code: 'Digit5', shift: true },
  '6': { code: 'Digit6' },
  '^': { code: 'Digit6', shift: true },
  '7': { code: 'Digit7' },
  '&': { code: 'Digit7', shift: true },
  '8': { code: 'Digit8' },
  '*': { code: 'Digit8', shift: true },
  '9': { code: 'Digit9' },
  '(': { code: 'Digit9', shift: true },
  '0': { code: 'Digit0' },
  ')': { code: 'Digit0', shift: true },
  '-': { code: 'Minus' },
  '_': { code: 'Minus', shift: true },
  '—': { code: 'Minus', shift: true },
  '=': { code: 'Equal' },
  '+': { code: 'Equal', shift: true },
  '[': { code: 'BracketLeft' },
  '{': { code: 'BracketLeft', shift: true },
  ']': { code: 'BracketRight' },
  '}': { code: 'BracketRight', shift: true },
  '\\': { code: 'Backslash' },
  '|': { code: 'Backslash', shift: true },
  ';': { code: 'Semicolon' },
  ':': { code: 'Semicolon', shift: true },
  "'": { code: 'Quote' },
  '‘': { code: 'Quote' },
  '’': { code: 'Quote' },
  'ʻ': { code: 'Quote' },
  '"': { code: 'Quote', shift: true },
  ',': { code: 'Comma' },
  '<': { code: 'Comma', shift: true },
  '.': { code: 'Period' },
  '>': { code: 'Period', shift: true },
  '/': { code: 'Slash' },
  '?': { code: 'Slash', shift: true },
};

const RU_CHAR_TO_CODE: Record<string, { code: string; shift?: boolean }> = {
  ' ': { code: 'Space' },
  '\n': { code: 'Enter' },
  'ё': { code: 'Backquote' },
  'й': { code: 'KeyQ' },
  'ц': { code: 'KeyW' },
  'у': { code: 'KeyE' },
  'к': { code: 'KeyR' },
  'е': { code: 'KeyT' },
  'н': { code: 'KeyY' },
  'г': { code: 'KeyU' },
  'ш': { code: 'KeyI' },
  'щ': { code: 'KeyO' },
  'з': { code: 'KeyP' },
  'х': { code: 'BracketLeft' },
  'ъ': { code: 'BracketRight' },
  'ф': { code: 'KeyA' },
  'ы': { code: 'KeyS' },
  'в': { code: 'KeyD' },
  'а': { code: 'KeyF' },
  'п': { code: 'KeyG' },
  'р': { code: 'KeyH' },
  'о': { code: 'KeyJ' },
  'л': { code: 'KeyK' },
  'д': { code: 'KeyL' },
  'ж': { code: 'Semicolon' },
  'э': { code: 'Quote' },
  'я': { code: 'KeyZ' },
  'ч': { code: 'KeyX' },
  'с': { code: 'KeyC' },
  'м': { code: 'KeyV' },
  'и': { code: 'KeyB' },
  'т': { code: 'KeyN' },
  'ь': { code: 'KeyM' },
  'б': { code: 'Comma' },
  'ю': { code: 'Period' },
  '.': { code: 'Slash' },
  ',': { code: 'Slash', shift: true },
  '!': { code: 'Digit1', shift: true },
  '"': { code: 'Digit2', shift: true },
  '«': { code: 'Digit2', shift: true },
  '»': { code: 'Digit2', shift: true },
  '№': { code: 'Digit3', shift: true },
  ';': { code: 'Digit4', shift: true },
  '%': { code: 'Digit5', shift: true },
  ':': { code: 'Digit6', shift: true },
  '?': { code: 'Digit7', shift: true },
  '*': { code: 'Digit8', shift: true },
  '(': { code: 'Digit9', shift: true },
  ')': { code: 'Digit0', shift: true },
  '-': { code: 'Minus' },
  '—': { code: 'Minus' },
  '_': { code: 'Minus', shift: true },
  '=': { code: 'Equal' },
  '+': { code: 'Equal', shift: true },
  '/': { code: 'Backslash', shift: true },
  '1': { code: 'Digit1' },
  '2': { code: 'Digit2' },
  '3': { code: 'Digit3' },
  '4': { code: 'Digit4' },
  '5': { code: 'Digit5' },
  '6': { code: 'Digit6' },
  '7': { code: 'Digit7' },
  '8': { code: 'Digit8' },
  '9': { code: 'Digit9' },
  '0': { code: 'Digit0' },
};

export function findTargetKeyCodes(
  char: string | undefined,
  language: Language,
): { mainCode: string | null; shiftCode: string | null; fingerHint: string | null } {
  if (!char) {
    return { mainCode: null, shiftCode: null, fingerHint: null };
  }

  const lower = char.toLowerCase();
  const isUpper = char !== lower && char.toUpperCase() === char;

  if (language === 'ru') {
    const mapped = RU_CHAR_TO_CODE[lower];
    if (mapped) {
      const needsShift = Boolean(mapped.shift || isUpper);
      const keyDef = findKeyDef(mapped.code);
      const shiftSide =
        keyDef && ['lp', 'lr', 'lm', 'li'].includes(keyDef.finger)
          ? 'ShiftRight'
          : 'ShiftLeft';
      return {
        mainCode: mapped.code,
        shiftCode: needsShift ? shiftSide : null,
        fingerHint: keyDef ? FINGER_LABELS_UZ[keyDef.finger] : null,
      };
    }
  }

  if (lower >= 'a' && lower <= 'z') {
    const code = `Key${lower.toUpperCase()}`;
    const keyDef = findKeyDef(code);
    const shiftSide =
      keyDef && ['lp', 'lr', 'lm', 'li'].includes(keyDef.finger)
        ? 'ShiftRight'
        : 'ShiftLeft';
    return {
      mainCode: code,
      shiftCode: isUpper ? shiftSide : null,
      fingerHint: keyDef ? FINGER_LABELS_UZ[keyDef.finger] : null,
    };
  }

  const mapped = LATIN_CHAR_TO_CODE[lower] ?? LATIN_CHAR_TO_CODE[char];
  if (mapped) {
    const keyDef = findKeyDef(mapped.code);
    const shiftSide =
      keyDef && ['lp', 'lr', 'lm', 'li'].includes(keyDef.finger)
        ? 'ShiftRight'
        : 'ShiftLeft';
    return {
      mainCode: mapped.code,
      shiftCode: mapped.shift ? shiftSide : null,
      fingerHint: keyDef ? FINGER_LABELS_UZ[keyDef.finger] : null,
    };
  }

  return { mainCode: null, shiftCode: null, fingerHint: null };
}

export function findKeyDef(code: string): KeyDefinition | undefined {
  for (const row of KEYBOARD_ROWS) {
    const found = row.find((k) => k.code === code);
    if (found) return found;
  }
  return undefined;
}
