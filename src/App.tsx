import { RouterProvider, createRouter } from '@tanstack/react-router';

// project-imports
import ThemeCustomization from 'themes';

import Snackbar from 'components/@extended/Snackbar';
import Loader from 'components/Loader';
import Locales from 'components/Locales';
import RTLLayout from 'components/RTLLayout';
import ScrollTop from 'components/ScrollTop';
import MaintenanceError from 'pages/maintenance/error/404';

// auth-provider
import { JWTProvider as AuthProvider } from 'contexts/JWTContext';

// Import the generated route tree
import { routeTree } from './routeTree.gen';

// Create a new router instance
const router = createRouter({
  routeTree,
  basepath: import.meta.env.VITE_APP_BASE_NAME,
  defaultNotFoundComponent: MaintenanceError,
  defaultPendingComponent: Loader,
  defaultPendingMinMs: 500, // Minimum 500ms sebelum loading muncul (mencegah flash)
  defaultPendingMs: 1000 // Jika loading lebih dari 1 detik, tetap tampilkan
});

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

// ==============================|| APP - THEME, ROUTER, LOCAL  ||============================== //

export default function App() {
  return (
    <>
      <ThemeCustomization>
        <RTLLayout>
          <Locales>
            <ScrollTop>
              <AuthProvider>
                <>
                  <RouterProvider router={router} />
                  <Snackbar />
                </>
              </AuthProvider>
            </ScrollTop>
          </Locales>
        </RTLLayout>
      </ThemeCustomization>
    </>
  );
}
