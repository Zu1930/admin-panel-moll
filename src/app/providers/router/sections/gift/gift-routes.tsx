import { PromotionSetup } from '@page/gift-drawing/promotion-setup';
import { Routes } from '../../route.config';
import { AppRouteObject } from '../../router-types';
import { PromotionCreatePage } from '@page/gift-drawing/create-promotion-setup';
import { GiftTemplate } from '@page/gift-drawing/gift-template';
import { ReminderNotification } from '@page/gift-drawing/reminder-notification';
import { WinnersList } from '@page/gift-drawing/winners-list';
import { Lottery } from '@page/gift-drawing/lottery';

export const giftRoutes: AppRouteObject[] = [
  {
    path: Routes.PROMOTION_SETUP,
    element: <PromotionSetup />,
    handle: { section: 'gift' },
  },
  {
    path: Routes.CREATE_PROMOTION_SETUP,
    element: <PromotionCreatePage />,
    handle: { section: 'gift' },
  },
  {
    path: Routes.EDIT_PROMOTION_SETUP,
    element: <PromotionCreatePage />,
    handle: { section: 'gift' },
  },
  {
    path: Routes.GIFT_TEMPLATE,
    element: <GiftTemplate />,
    handle: { section: 'gift' },
  },
  {
    path: Routes.REMINDER_NOTIFICATION,
    element: <ReminderNotification />,
    handle: { section: 'gift' },
  },
  {
    path: Routes.WINNERS_LIST,
    element: <WinnersList />,
    handle: { section: 'gift' },
  },
  {
    path: Routes.LOTTERY,
    element: <Lottery />,
    handle: { section: 'gift' },
  },
];
