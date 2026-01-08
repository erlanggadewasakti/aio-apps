import { createFileRoute } from '@tanstack/react-router';
import MainLayout from 'layout/Main';

export const Route = createFileRoute('/_dashboard')({
  component: RouteComponent
});

function RouteComponent() {
  return <MainLayout />;
}
