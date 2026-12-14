// wahano-insurance/src/router.tsx
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

// Keep the insurance landing route at the site root, and expose the admin sign-in under the brand.
const PUBLIC_LOGIN_PATH = "/wahano-safar-suraksha/login";
const INTERNAL_LOGIN_PATH = "/login";

const PUBLIC_HOME_PATH = "/";
const INTERNAL_HOME_PATH = "/wahano-safar-suraksha";

const stripTrailingSlash = (pathname: string): string =>
  pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    rewrite: {
      input: ({ url }) => {
        const path = stripTrailingSlash(url.pathname);

        if (path === PUBLIC_LOGIN_PATH) {
          url.pathname = INTERNAL_LOGIN_PATH;
        } else if (path === PUBLIC_HOME_PATH) {
          url.pathname = INTERNAL_HOME_PATH;
        }

        return url;
      },
      output: ({ url }) => {
        const path = stripTrailingSlash(url.pathname);

        if (path === INTERNAL_LOGIN_PATH) {
          url.pathname = PUBLIC_LOGIN_PATH;
        } else if (path === INTERNAL_HOME_PATH) {
          url.pathname = PUBLIC_HOME_PATH;
        }

        return url;
      },
    },
  });

  return router;
};
