import { Feedbacks } from '@page/messaging/feedbacks/feedbacks-component';
import { Routes } from '../../route.config';
import { AppRouteObject } from '../../router-types';
import { FeedbackReplyCard } from '@page/messaging/feedbacks/feedback-replay-form-component';
import { IndividualPushes } from '@page/messaging/individual-pushes/individual-pushes-component';
import { PushNotifications } from '@page/messaging/push-notifications/broadcast-pushes';
import { EditBanners } from '@page/kinopark/promotion-banners/ui/edit-promotion-banners';

export const messagingRoutes: AppRouteObject[] = [
  {
    path: Routes.FEEDBACKS,
    element: <Feedbacks />,
    handle: { section: 'messaging' },
  },
  {
    path: Routes.CREATE_FEEDBACKS,
    element: <FeedbackReplyCard />,
    handle: { section: 'messaging' },
  },
  {
    path: Routes.PUSHES,
    element: <IndividualPushes />,
    handle: { section: 'messaging' },
  },
  {
    path: Routes.PUSH_NOTIFICATIONS,
    element: <PushNotifications />,
    handle: { section: 'messaging' },
  },
  {
    path: Routes.EDIT_BANNERS,
    element: <EditBanners />,
    handle: { section: 'messaging' },
  },
];
