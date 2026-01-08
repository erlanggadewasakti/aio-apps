import { createFileRoute } from '@tanstack/react-router';
import ConverterPage from 'sections/converter/ConverterPage';

export const Route = createFileRoute('/_dashboard/converter/')({
  component: RouteComponent
});

function RouteComponent() {
  return <ConverterPage />;
}
