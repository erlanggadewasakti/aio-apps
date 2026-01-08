import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    // Always redirect to dashboard, AuthGuard will handle protection
    throw redirect({
      to: '/home'
    });
  }
});
