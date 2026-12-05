import { useRef, useState } from 'react';

import { checkCorporationNumber } from '../../api/corporationNumber';
import { copies } from '../../constants/copies';
import { corporationNumberSchema } from '../../schemas/onboardingSchema';

const { checking, invalid, unverified } = copies.corporationNumber;

const isNineDigits = (value: string) => corporationNumberSchema.safeParse(value).success;

export function useCorporationCheck() {
  const [message, setMessage] = useState<{ status?: string; error?: string }>({});
  // The number checked last: leaving the field again doesn't repeat it, and an older answer is ignored.
  const checkedNumber = useRef<string>(null);

  function reset() {
    checkedNumber.current = null;
    setMessage({});
  }

  function check(numberToCheck: string) {
    if (numberToCheck === checkedNumber.current || !isNineDigits(numberToCheck)) return;

    checkedNumber.current = numberToCheck;
    setMessage({ status: checking });

    const isNumberUnchanged = () => checkedNumber.current === numberToCheck;
    checkCorporationNumber(numberToCheck).then(
      (valid) => {
        if (isNumberUnchanged()) setMessage(valid ? {} : { error: invalid });
      },
      () => {
        if (!isNumberUnchanged()) return;
        // Forgotten, so the next blur tries again.
        checkedNumber.current = null;
        setMessage({ error: unverified });
      },
    );
  }

  return { check, reset, ...message };
}
