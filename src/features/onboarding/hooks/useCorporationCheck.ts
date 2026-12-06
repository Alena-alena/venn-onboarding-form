import { useRef, useState } from 'react';

import { checkCorporationNumber } from '../../../api/corporationNumber';
import { texts } from '../../../constants/texts';
import { corporationNumberSchema } from '../../../schemas/onboardingSchema';

const { checking, invalid, unverified } = texts.corporationNumber;

const hasCorporationNumberFormat = (value: string) =>
  corporationNumberSchema.safeParse(value).success;

interface NumberCheck {
  number: string;
  isValid: Promise<boolean>;
}

export function useCorporationCheck() {
  const [message, setMessage] = useState<{ status?: string; error?: string }>({});
  // Only the latest check changes the message, and its number isn't checked again.
  const latestCheck = useRef<NumberCheck>(null);

  function reset() {
    latestCheck.current = null;
    setMessage({});
  }

  function check(numberToCheck: string) {
    const isSameNumber = numberToCheck === latestCheck.current?.number;
    if (isSameNumber || !hasCorporationNumberFormat(numberToCheck)) return;

    const isLatestCheck = () => latestCheck.current === thisCheck;

    async function askApi() {
      let valid: boolean;
      try {
        valid = await checkCorporationNumber(numberToCheck);
      } catch {
        if (isLatestCheck()) {
          // Forgotten, so the next blur or submit tries again.
          latestCheck.current = null;
          setMessage({ error: unverified });
        }
        return false;
      }
      if (isLatestCheck()) setMessage(valid ? {} : { error: invalid });
      return valid;
    }

    const thisCheck: NumberCheck = { number: numberToCheck, isValid: askApi() };
    latestCheck.current = thisCheck;
    setMessage({ status: checking });
  }

  // For submit: reuses this number's check, finished or not, or starts one.
  async function isValid(numberToCheck: string) {
    check(numberToCheck);
    const latest = latestCheck.current;
    return latest?.number === numberToCheck && (await latest.isValid);
  }

  return { check, isValid, reset, ...message };
}
