import { createRootRoute, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import MaintenanceError from 'pages/maintenance/error/404';

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: MaintenanceError
});

function RootComponent() {
  return (
    <>
      <Outlet />
      <TanStackRouterDevtools />
    </>
  );
}
