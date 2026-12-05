import { useRef, useState } from 'react';

import { checkCorporationNumber } from '../../api/corporationNumber';
import { copies } from '../../constants/copies';
import { corporationNumberSchema } from '../../schemas/onboardingSchema';

const { checking, invalid, unverified } = copies.corporationNumber;

const isNineDigits = (value: string) => corporationNumberSchema.safeParse(value).success;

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
    if (numberToCheck === latestCheck.current?.number || !isNineDigits(numberToCheck)) return;

    const isLatestCheck = () => latestCheck.current === thisCheck;
    const thisCheck: NumberCheck = {
      number: numberToCheck,
      isValid: checkCorporationNumber(numberToCheck).then(
        (valid) => {
          if (isLatestCheck()) setMessage(valid ? {} : { error: invalid });
          return valid;
        },
        () => {
          if (isLatestCheck()) {
            // Forgotten, so the next blur or submit tries again.
            latestCheck.current = null;
            setMessage({ error: unverified });
          }
          return false;
        },
      ),
    };
    latestCheck.current = thisCheck;
    setMessage({ status: checking });
  }

  // For submit: reuses this number's check, finished or not, or starts one.
  async function isValid(numberToCheck: string) {
    check(numberToCheck);
    const latest = latestCheck.current;
    if (latest?.number !== numberToCheck) return false;
    // Edited while waiting: the answer is for a number no longer in the field.
    return (await latest.isValid) && latestCheck.current === latest;
  }

  return { check, isValid, reset, ...message };
}
