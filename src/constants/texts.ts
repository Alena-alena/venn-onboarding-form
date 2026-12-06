import { CORPORATION_NUMBER_LENGTH, MAX_NAME_LENGTH } from './limits';

export const texts = {
  title: 'Onboarding Form',
  firstName: {
    label: 'First Name',
    required: 'Please enter your first name',
    tooLong: `First name cannot exceed ${MAX_NAME_LENGTH} characters`,
  },
  lastName: {
    label: 'Last Name',
    required: 'Please enter your last name',
    tooLong: `Last name cannot exceed ${MAX_NAME_LENGTH} characters`,
  },
  phone: {
    label: 'Phone Number',
    required: 'Please enter your phone number',
    notCanadian: 'Please enter a valid Canadian phone number',
  },
  corporationNumber: {
    label: 'Corporation Number',
    required: 'Please enter your corporation number',
    wrongLength: `Corporation number must be ${CORPORATION_NUMBER_LENGTH} digits`,
    checking: 'Checking…',
    invalid: 'Invalid Corporation Number',
    unverified: "Couldn't verify the number. Please try again.",
  },
  submit: {
    label: 'Submit',
    sending: 'Submitting…',
    failed: "Couldn't submit the form. Please try again.",
  },
  success: {
    title: 'Thank you',
    message: 'Your details have been submitted.',
  },
} as const;
