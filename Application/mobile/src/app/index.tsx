import { Redirect } from 'expo-router';
import React, { useEffect } from 'react';
import { useAuth } from '../store/auth';
import { usePlanIntro } from '../store/planIntro';

/**
 * Routing gate: signed out -> welcome, signed in but not onboarded -> onboarding,
 * not past the plans screen yet -> plans (its "continue in preview mode" button is the way in), else the app.
 */
export default function Index() {
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const userId = user?.id;
  const onboarded = !!user?.onboarded;
  const seenPlans = usePlanIntro((s) => (userId ? s.seen[userId] : undefined));

  useEffect(() => {
    if (token && userId && onboarded && seenPlans === undefined) void usePlanIntro.getState().check(userId);
  }, [token, userId, onboarded, seenPlans]);

  if (!token || !user) return <Redirect href="/(auth)/welcome" />;
  if (!user.onboarded) return <Redirect href="/(onboarding)/role" />;
  if (seenPlans === undefined) return null;
  if (!seenPlans) return <Redirect href={{ pathname: '/pricing', params: { intro: '1' } }} />;
  return <Redirect href="/(tabs)/home" />;
}
