import { parsePhoneNumberFromString } from 'libphonenumber-js/min';
import type { ChangeEvent, KeyboardEvent } from 'react';

const CANADA_CALLING_CODE = '1';
export const CANADA_COUNTRY_CODE = `+${CANADA_CALLING_CODE}`;
export const CANADA_PHONE_LENGTH = 10;
const CANADA_REGION = 'CA';

const BACKSPACE_KEY = 'Backspace';
const DELETE_KEY = 'Delete';

export const withCountryCode = (digits: string) => CANADA_COUNTRY_CODE + digits;

export const isCanadianNumber = (digits: string) =>
  parsePhoneNumberFromString(withCountryCode(digits))?.country === CANADA_REGION;

const isDigit = (char: string) => /\d/.test(char);

const onlyDigits = (text: string) => text.replace(/\D/g, '');

// Too many digits starting with 1 means the country code was typed again.
const startsWithCountryCode = (digits: string) =>
  digits.length > CANADA_PHONE_LENGTH && digits.startsWith(CANADA_CALLING_CODE);

export function toPhoneDigits(text: string) {
  const digits = onlyDigits(text);
  const withoutCountryCode = startsWithCountryCode(digits)
    ? digits.slice(CANADA_CALLING_CODE.length)
    : digits;
  return withoutCountryCode.slice(0, CANADA_PHONE_LENGTH);
}

export function formatPhone(digits: string) {
  const area = digits.slice(0, 3);
  const exchange = digits.slice(3, 6);
  const line = digits.slice(6);
  if (line) return `(${area}) ${exchange}-${line}`;
  if (exchange) return `(${area}) ${exchange}`;
  if (area) return `(${area})`;
  return '';
}

function positionAfterDigits(text: string, count: number) {
  if (count <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (isDigit(text.charAt(i))) seen++;
    if (seen === count) return i + 1;
  }
  return text.length;
}

// Keeps the caret after the same digit, so an edit mid-number doesn't jump to the end.
export function formatPhoneInput(event: ChangeEvent<HTMLInputElement>) {
  const input = event.target;
  const typed = input.value;
  const typedBeforeCaret = onlyDigits(typed.slice(0, input.selectionStart ?? typed.length)).length;
  // A country code typed again is removed from the front, so one digit fewer stays before the caret.
  const digitsBeforeCaret = startsWithCountryCode(onlyDigits(typed))
    ? typedBeforeCaret - CANADA_CALLING_CODE.length
    : typedBeforeCaret;

  input.value = formatPhone(toPhoneDigits(typed));
  const caret = positionAfterDigits(input.value, digitsBeforeCaret);
  input.setSelectionRange(caret, caret);
}

// Backspace and Delete jump over brackets, spaces and dashes, so they always remove a digit.
export function skipFormattingOnDelete(event: KeyboardEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  const { selectionStart, selectionEnd, value } = input;
  const isBackspace = event.key === BACKSPACE_KEY;
  if (!isBackspace && event.key !== DELETE_KEY) return;
  if (selectionStart === null || selectionStart !== selectionEnd) return;

  let caret = selectionStart;
  if (isBackspace) {
    while (caret > 0 && !isDigit(value.charAt(caret - 1))) caret--;
  } else {
    while (caret < value.length && !isDigit(value.charAt(caret))) caret++;
  }
  input.setSelectionRange(caret, caret);
}
