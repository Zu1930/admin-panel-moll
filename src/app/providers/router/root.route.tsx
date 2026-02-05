import { createBrowserRouter } from 'react-router';

import { App } from '../../App';
import { Routes } from './route.config';

import { Dashbord } from '@page/dashbords';
import { Login } from '@page/login';
import { Transactions } from '@page/transactions';

import { settingsRoutes } from './sections/settings/settings-routes';
import { kinoparkRoutes } from './sections/kinopark/kinopark-routes';
import { messagingRoutes } from './sections/messaging/messaging-routes';
import { usersRoutes } from './sections/users/users-routes';
import { kidsRoutes } from './sections/kids/kids-routes';
import { shopsRoutes } from './sections/shops/shop-routes';
import { bannersRoutes } from './sections/banners/banner-routes';
import { giftRoutes } from './sections/gift/gift-routes';
import { cardsRoutes } from './sections/cards/cards-routes';

export const routes = createBrowserRouter([
  {
    children: [
      {
        element: <App />,
        children: [
          {
            path: Routes.DASHBORDS,
            element: <Dashbord />,
          },
          {
            path: Routes.TRANSACTIONS,
            element: <Transactions />,
            handle: { section: 'transactions' },
          },
          /* SETTINGS */
          ...settingsRoutes,
          /* KINOPARK*/
          ...kinoparkRoutes,
          /* MESSAGING*/
          ...messagingRoutes,
          /* USERS*/
          ...usersRoutes,
          /* KIDS */
          ...kidsRoutes,
          /* SHOPS */
          ...shopsRoutes,
          /* BANNERS */
          ...bannersRoutes,
          /* GIFT */
          ...giftRoutes,
          /* CARDS */
          ...cardsRoutes,
        ],
      },
    ],
  },
  {
    path: Routes.LOGIN,
    element: <Login />,
  },
]);
