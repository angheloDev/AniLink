import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Pricing from '../src/app/pricing';
import '../src/i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useAuth } from '../src/store/auth';
import { usePlanIntro } from '../src/store/planIntro';
import { ThemeProvider } from '../src/theme/ThemeProvider';

jest.mock('lucide-react-native', () => new Proxy({}, { get: () => () => null }));
const mockParams: { intro?: string } = {};
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), canGoBack: () => true, replace: jest.fn(), push: jest.fn() },
  useLocalSearchParams: () => mockParams,
  Stack: { Screen: () => null },
}));

const asRole = (role: 'farmer' | 'buyer') => {
  useAuth.setState({ user: { ...(useAuth.getState().user ?? ({} as never)), id: 'u1', name: 'Test', role } as never });
};

const metrics = { frame: { x: 0, y: 0, width: 360, height: 760 }, insets: { top: 24, left: 0, right: 0, bottom: 0 } };
const show = () =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>
        <Pricing />
      </ThemeProvider>
    </SafeAreaProvider>,
  );

describe('Pricing screen', () => {
  afterEach(() => useAuth.setState({ user: null }));

  it('opens on the farmer plans for a farmer, with the demo banner', async () => {
    asRole('farmer');
    await show();
    expect(screen.getByTestId('pricing-demo-banner')).toBeTruthy();
    expect(screen.getByTestId('plan-starter')).toBeTruthy();
    expect(screen.getByTestId('plan-pro')).toBeTruthy();
    expect(screen.queryByTestId('plan-suki')).toBeNull();
    expect(screen.getByTestId('pricing-preview')).toBeTruthy();
  });

  it('opens on the buyer plans for a buyer and switches roles', async () => {
    asRole('buyer');
    await show();
    expect(screen.getByTestId('plan-suki')).toBeTruthy();
    expect(screen.getByTestId('plan-business')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('role-toggle-farmer'));
    expect(screen.getByTestId('plan-pro')).toBeTruthy();
    expect(screen.queryByTestId('plan-business')).toBeNull();
  });

  it('shows 3-month prices and the saving when the period changes', async () => {
    asRole('farmer');
    await show();
    expect(screen.getByTestId('price-starter')).toHaveTextContent('₱100');
    expect(screen.getByTestId('price-pro')).toHaveTextContent('₱199');
    await fireEvent.press(screen.getByTestId('period-quarterly'));
    expect(screen.getByTestId('price-starter')).toHaveTextContent('₱249');
    expect(screen.getByTestId('price-pro')).toHaveTextContent('₱499');
    expect(screen.getByText('Save ₱51 vs paying monthly')).toBeTruthy();
    expect(screen.getByText('Save ₱98 vs paying monthly')).toBeTruthy();
  });

  it('only tells the user subscriptions open soon when a plan is chosen', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    asRole('farmer');
    await show();
    await fireEvent.press(screen.getByTestId('choose-pro'));
    expect(alert).toHaveBeenCalledWith('Subscriptions open soon', 'Enjoy full access to every feature during the demo.');
    alert.mockRestore();
  });

  it('opened from Profile, it is a normal screen without the preview-mode exit', async () => {
    asRole('buyer');
    await show();
    expect(screen.queryByTestId('continue-preview')).toBeNull();
    expect(screen.getByText('Plans & pricing')).toBeTruthy();
  });

  describe('right after sign-up (intro)', () => {
    beforeEach(() => {
      mockParams.intro = '1';
      usePlanIntro.setState({ seen: {} });
    });
    afterEach(() => {
      delete mockParams.intro;
    });

    it('says preview mode locks everything and has no back button', async () => {
      asRole('farmer');
      await show();
      expect(screen.getByText('Choose your plan')).toBeTruthy();
      expect(screen.queryByLabelText('Back')).toBeNull();
      expect(screen.getByTestId('pricing-intro-footer')).toHaveTextContent(/keeps every feature locked until you subscribe/);
      expect(screen.getByTestId('plan-pro')).toBeTruthy();
    });

    it('lets the user in only through "continue in preview mode", and remembers it', async () => {
      asRole('buyer');
      await show();
      await fireEvent.press(screen.getByTestId('continue-preview'));
      expect(router.replace).toHaveBeenCalledWith('/(tabs)/home');
      expect(usePlanIntro.getState().seen.u1).toBe(true);
      expect(await AsyncStorage.getItem('anilink.planIntro.u1')).toBe('1');
    });
  });
});
