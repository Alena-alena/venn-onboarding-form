import { OnboardingPage } from './features/onboarding/OnboardingPage';
import { ThemeProvider } from './theme/ThemeProvider';

export function App() {
  return (
    <ThemeProvider>
      <OnboardingPage />
    </ThemeProvider>
  );
}
