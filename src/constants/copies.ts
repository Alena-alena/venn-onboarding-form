export const copies = {
  title: 'Onboarding Form',
  firstName: {
    label: 'First Name',
    placeholder: 'Jane',
    required: 'Please enter your first name',
    tooLong: 'First name cannot exceed 50 characters',
  },
  lastName: {
    label: 'Last Name',
    placeholder: 'Doe',
    required: 'Please enter your last name',
    tooLong: 'Last name cannot exceed 50 characters',
  },
  phone: {
    label: 'Phone Number',
    placeholder: '+13062776103',
    required: 'Phone number is required',
    noCountryCode: 'Phone number must start with +1',
    wrongLength: 'Enter 10 digits after +1',
    notCanadian: 'Enter a valid Canadian phone number',
  },
  corporationNumber: {
    label: 'Corporation Number',
    placeholder: '9 digits',
    required: 'Corporation number is required',
    wrongLength: 'Corporation number must be 9 digits',
    invalid: 'Invalid Corporation Number',
    unverified: "Couldn't verify the number, please try again",
    checking: 'Checking…',
  },
  submit: {
    label: 'Submit',
    sending: 'Submitting',
    unreachable: "Couldn't submit the form, please try again",
  },
  success: {
    title: 'Thank you',
    text: 'Your details have been submitted.',
  },
} as const;
