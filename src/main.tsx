import { createRoot } from 'react-dom/client';

import { RouterProvider } from 'react-router';
import { routes } from '@app/providers/router/root.route';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <RouterProvider router={routes} />
  </QueryClientProvider>,
);
