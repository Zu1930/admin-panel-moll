import { AllUsers } from '@page/users/all-users';
import { Routes } from '../../route.config';
import { AppRouteObject } from '../../router-types';
import { User } from 'lucide-react';
import { UserDevices } from '@page/users/users-devices';
import { UserSessions } from '@page/users/user-sessions';
import { KinoparkSubcribers } from '@page/users/kinopark-subscribers ';
import { Transactions } from '@page/transactions';

export const usersRoutes: AppRouteObject[] = [
  {
    path: Routes.USERS,
    element: <AllUsers />,
    handle: { section: 'users' },
  },
  {
    path: Routes.USER,
    element: <User />,
    handle: { section: 'users' },
  },
  {
    path: Routes.USERS_DEVICES,
    element: <UserDevices />,
    handle: { section: 'users' },
  },
  {
    path: Routes.USERS_SESSIONS,
    element: <UserSessions />,
    handle: { section: 'users' },
  },
  {
    path: Routes.USERS_KINOPARK,
    element: <KinoparkSubcribers />,
    handle: { section: 'users' },
  },
  {
    path: Routes.USER_TRANSACTION,
    element: <Transactions />,
    handle: { section: 'users' },
  },
];
