import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_dashboard/akreditasi-prodi/')({
  component: RouteComponent
});

function RouteComponent() {
  return <div>Hello "/akreditasi-prodi/"!</div>;
}
