import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

import { internalPath, publicPath } from "./shared/lib/adminPaths";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    rewrite: {
      input: ({ url }) => {
        url.pathname = internalPath(url.pathname);
        return url;
      },
      output: ({ url }) => {
        url.pathname = publicPath(url.pathname);
        return url;
      },
    },
  });

  return router;
};
