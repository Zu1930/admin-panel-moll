import { RouteObject } from 'react-router';

export type AppRouteObject = RouteObject & {
  handle?: {
    section?: string;
    permissions?: string[];
  };
};
