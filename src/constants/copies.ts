export const copies = {
  title: 'Onboarding Form',
  firstName: {
    label: 'First Name',
    required: 'Please enter your first name',
    tooLong: 'First name cannot exceed 50 characters',
  },
  lastName: {
    label: 'Last Name',
    required: 'Please enter your last name',
    tooLong: 'Last name cannot exceed 50 characters',
  },
  phone: {
    label: 'Phone Number',
    required: 'Phone number is required',
    notCanadian: 'Enter a valid Canadian phone number',
  },
  corporationNumber: {
    label: 'Corporation Number',
    required: 'Corporation number is required',
    wrongLength: 'Corporation number must be 9 digits',
    checking: 'Checking…',
    invalid: 'Invalid Corporation Number',
    unverified: "Couldn't verify the number, please try again",
  },
  submit: {
    label: 'Submit',
    sending: 'Submitting',
    failed: "Couldn't submit the form, please try again",
  },
  success: {
    title: 'Thank you',
    message: 'Your details have been submitted.',
  },
} as const;
