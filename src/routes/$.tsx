import { createFileRoute } from '@tanstack/react-router';
import Error404 from 'pages/maintenance/error/404';

export const Route = createFileRoute('/$')({
  component: Error404
});
