import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';
import Index from '../src/app/index';
import { useAuth } from '../src/store/auth';
import { usePlanIntro } from '../src/store/planIntro';

jest.mock('expo-router', () => {
  const { Text: RNText } = jest.requireActual('react-native');
  return { Redirect: ({ href }: { href: unknown }) => <RNText testID="redirect">{JSON.stringify(href)}</RNText> };
});

const signedIn = (onboarded: boolean) =>
  useAuth.setState({ token: 't', user: { id: 'u9', name: 'New', role: 'buyer', onboarded } as never });

describe('index routing gate', () => {
  beforeEach(async () => {
    usePlanIntro.setState({ seen: {} });
    await AsyncStorage.clear();
  });
  afterEach(() => useAuth.setState({ token: null, user: null }));

  it('sends a newly onboarded user to the plans screen first', async () => {
    signedIn(true);
    await render(<Index />);
    await waitFor(() => expect(screen.getByTestId('redirect')).toHaveTextContent('"intro":"1"', { exact: false }));
    expect(screen.getByTestId('redirect')).toHaveTextContent('/pricing', { exact: false });
  });

  it('lets them into the app once they chose preview mode', async () => {
    await AsyncStorage.setItem('anilink.planIntro.u9', '1');
    signedIn(true);
    await render(<Index />);
    await waitFor(() => expect(screen.getByTestId('redirect')).toHaveTextContent('/(tabs)/home', { exact: false }));
  });

  it('still runs onboarding before the plans screen', async () => {
    signedIn(false);
    await render(<Index />);
    expect(screen.getByTestId('redirect')).toHaveTextContent('/(onboarding)/role', { exact: false });
  });

  it('sends signed-out users to welcome', async () => {
    await render(<Index />);
    expect(screen.getByTestId('redirect')).toHaveTextContent('/(auth)/welcome', { exact: false });
  });
});

