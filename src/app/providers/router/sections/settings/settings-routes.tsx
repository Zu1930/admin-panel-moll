import { Administrators } from '@page/settings/administrators';
import { Routes } from '../../route.config';

import { EditeAdmin } from '@page/settings/edit-admin';
import { Roles } from '@page/settings/roles-managment';
import { Sessions } from '@page/settings/sessions';
import { CreateAdmin } from '@page/settings/create-admin';

import { MallServices } from '@page/settings/mall-services';
import { CreateMallServices } from '@page/settings/create-mall-services';
import { EditMallServices } from '@page/settings/edit-mall-services';
import { Onboarding } from '@page/settings/onboarding';
import { CreateOnboarding } from '@page/settings/create-onboarding';
import { EditOnboarding } from '@page/settings/edit-onboarding';
import { LoyaltyRewards } from '@page/settings/loyalty-rewards/ui/loyalty-rewards-component';
import { CreateLoyaltyRewards } from '@page/settings/create-loyalty-rewards';
import { EditLoyaltyRewards } from '@page/settings/edit-loyalty-rewards';
import { Configuration } from '@page/settings/configuration';
import { AppRouteObject } from '../../router-types';
import { Logs } from '@page/settings/logs';

export const settingsRoutes: AppRouteObject[] = [
  {
    path: Routes.ADMINISTRATORS,
    element: <Administrators />,
    handle: { section: 'settings', permissions: ['admin:view'] },
  },
  {
    path: Routes.EDIT_ADMINISTRATOR,
    element: <EditeAdmin />,
    handle: { section: 'settings', permissions: ['admin:edit'] },
  },
  {
    path: Routes.ROLES,
    element: <Roles />,
    handle: { section: 'settings', permissions: ['roles:view'] },
  },
  {
    path: Routes.SESSIONS,
    element: <Sessions />,
    handle: { section: 'settings', permissions: ['sessions:view'] },
  },
  {
    path: Routes.CREATE_ADMIN,
    element: <CreateAdmin />,
    handle: { section: 'settings', permissions: ['admin:create'] },
  },
  {
    path: Routes.LOGS,
    element: <Logs />,
    handle: { section: 'settings', permissions: ['logs:view'] },
  },
  {
    path: Routes.MALL_SERVICES,
    element: <MallServices />,
    handle: { section: 'settings' },
  },
  {
    path: Routes.CREATE_MALL_SERVICES,
    element: <CreateMallServices />,
    handle: { section: 'settings' },
  },
  {
    path: Routes.UPDATE_MALL_SERVICES,
    element: <EditMallServices />,
    handle: { section: 'settings' },
  },
  {
    path: Routes.ONBOARDING,
    element: <Onboarding />,
    handle: { section: 'settings' },
  },
  {
    path: Routes.CREATE_ONBOARDING,
    element: <CreateOnboarding />,
    handle: { section: 'settings' },
  },
  {
    path: Routes.EDIT_ONBOARDING,
    element: <EditOnboarding />,
    handle: { section: 'settings' },
  },
  {
    path: Routes.LOYALTY_REWARDS,
    element: <LoyaltyRewards />,
    handle: { section: 'settings' },
  },
  {
    path: Routes.CREATE_LOYALTY_REWARDS,
    element: <CreateLoyaltyRewards />,
    handle: { section: 'settings' },
  },
  {
    path: Routes.EDIT_LOYALTY_REWARDS,
    element: <EditLoyaltyRewards />,
    handle: { section: 'settings' },
  },
  {
    path: Routes.CONFIGURATION,
    element: <Configuration />,
    handle: { section: 'settings' },
  },
];
