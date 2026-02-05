import { KidBalance } from '@page/kids/kid-balance';
import { Routes } from '../../route.config';
import { AppRouteObject } from '../../router-types';
import { EditKidInfo } from '@page/kids/edit-kid-info';
import { Competition, NewRequest } from '@page/kids/competition';

export const kidsRoutes: AppRouteObject[] = [
  {
    path: Routes.KIDS_EDIT_INFO,
    element: <EditKidInfo />,
    handle: { section: 'kids' },
  },
  {
    path: Routes.KIDS_BALANCE,
    element: <KidBalance />,
    handle: { section: 'kids' },
  },
  {
    path: Routes.KIDS_NEW_REQUEST,
    element: <NewRequest />,
    handle: { section: 'kids' },
  },
  {
    path: Routes.KIDS_COMPETITION,
    element: <Competition />,
    handle: { section: 'kids' },
  },
];
