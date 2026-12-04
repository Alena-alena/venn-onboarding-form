import { parsePhoneNumberFromString } from 'libphonenumber-js/min';

export const COUNTRY_CODE = '+1';

export const withCountryCode = (digits: string) => COUNTRY_CODE + digits;

export const isCanadianNumber = (digits: string) =>
  parsePhoneNumberFromString(withCountryCode(digits))?.country === 'CA';
