import { Banners } from '@page/banners/banners';
import { Routes } from '../../route.config';
import { AppRouteObject } from '../../router-types';
import { CreateApplicationBanner } from '@page/banners/create-application-banner';
import { EditApplicationBanner } from '@page/banners/edit-application-banner';
import { EditTerminalBanner } from '@page/banners/edit-terminal-banner';
import { EditEventTimelineBanner } from '@page/banners/edit-event-timeliene-banner';
import { CreateEventTimelineBanner } from '@page/banners/create-event-timeliene-banner';

export const bannersRoutes: AppRouteObject[] = [
  {
    path: Routes.BANNERS,
    element: <Banners />,
    handle: { section: 'banners' },
  },
  {
    path: Routes.CREATE_BANNERS,
    element: <CreateApplicationBanner />,
    handle: { section: 'banners' },
  },
  {
    path: Routes.EDIT_APPLICATION_BANNERS,
    element: <EditApplicationBanner />,
    handle: { section: 'banners' },
  },
  {
    path: Routes.EDIT_TERMINAL_BANNERS,
    element: <EditTerminalBanner />,
    handle: { section: 'banners' },
  },
  {
    path: Routes.EDIT_EVENT_TIMELINE_BANNERS,
    element: <EditEventTimelineBanner />,
    handle: { section: 'banners' },
  },
  {
    path: Routes.CREATE_EVENT_TIMELINE_BANNERS,
    element: <CreateEventTimelineBanner />,
    handle: { section: 'banners' },
  },
];
