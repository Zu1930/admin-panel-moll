import { YerevanMallGiftCard } from '@page/cards/yerevan-mall-gift-card';
import { Routes } from '../../route.config';
import { AppRouteObject } from '../../router-types';
import { BonusCards } from '@page/cards/bonus-card';
import { PaymentCards } from '@page/cards/payment-cards';
import { KidCards } from '@page/cards/kid-cards';

export const cardsRoutes: AppRouteObject[] = [
  {
    path: Routes.YM_GIFT_CARDS,
    element: <YerevanMallGiftCard />,
    handle: { section: 'cards' },
  },
  {
    path: Routes.BONUS_CARDS,
    element: <BonusCards />,
    handle: { section: 'cards' },
  },
  {
    path: Routes.PAYMENT_CARDS,
    element: <PaymentCards />,
    handle: { section: 'cards' },
  },
  {
    path: Routes.KID_CARDS,
    element: <KidCards />,
    handle: { section: 'cards' },
  },
];
