import { useRef, useState } from 'react';

import { checkCorporationNumber } from '../../api/corporationNumber';
import { copies } from '../../constants/copies';
import { corporationNumberSchema } from '../../schemas/onboardingSchema';

const { checking, invalid, unverified } = copies.corporationNumber;

const isNineDigits = (value: string) => corporationNumberSchema.safeParse(value).success;

export function useCorporationCheck() {
  const [message, setMessage] = useState<{ status?: string; error?: string }>({});
  // The latest check: its number isn't checked again, and older checks' answers are ignored.
  const latestCheck = useRef<{ number: string }>(null);

  function reset() {
    latestCheck.current = null;
    setMessage({});
  }

  function check(numberToCheck: string) {
    if (numberToCheck === latestCheck.current?.number || !isNineDigits(numberToCheck)) return;

    // A new object for every check, so two checks of the same number are still told apart.
    const thisCheck = { number: numberToCheck };
    latestCheck.current = thisCheck;
    setMessage({ status: checking });

    const isLatestCheck = () => latestCheck.current === thisCheck;
    checkCorporationNumber(numberToCheck).then(
      (valid) => {
        if (isLatestCheck()) setMessage(valid ? {} : { error: invalid });
      },
      () => {
        if (!isLatestCheck()) return;
        // Forgotten, so the next blur tries again.
        latestCheck.current = null;
        setMessage({ error: unverified });
      },
    );
  }

  return { check, reset, ...message };
}
