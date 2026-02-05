import { CreateEvent } from '@page/kinopark/blog-and-events/ui/create-event';
import { Routes } from '../../route.config';
import { AppRouteObject } from '../../router-types';
import { BlogAndEvents } from '@page/kinopark/blog-and-events/ui/blog-and-events-component';
import { EditBlogEvent } from '@page/kinopark/blog-and-events/ui/edit-event-component';
import { PromotionBanners } from '@page/kinopark/promotion-banners/ui/promotion-banners-component';
import { EditBanners } from '@page/kinopark/promotion-banners/ui/edit-promotion-banners';
import { PromotionLending } from '@page/kinopark/promotion-lending';
import { PromotionRecipients } from '@page/kinopark/promotion-recipients';
import { PromotionCods } from '@page/kinopark/promotion-cods';
import { PromoUsagePanel } from '@page/kinopark/promo-usage-panel';
import { PromocodeAlias } from '@page/kinopark/promocode-alias';

export const kinoparkRoutes: AppRouteObject[] = [
  {
    path: Routes.CREATE_EVENT,
    element: <CreateEvent />,
    handle: { section: 'kinopark' },
  },
  {
    path: Routes.BLOG_AND_EVENTS,
    element: <BlogAndEvents />,
    handle: { section: 'kinopark' },
  },
  {
    path: Routes.EDIT_BLOG_EVENT,
    element: <EditBlogEvent />,
    handle: { section: 'kinopark' },
  },
  {
    path: Routes.PROMOTION_BANNERS,
    element: <PromotionBanners />,
    handle: { section: 'kinopark' },
  },
  {
    path: Routes.CREATE_PROMOTION_BANNERS,
    element: <EditBanners />,
    handle: { section: 'kinopark' },
  },
  {
    path: Routes.PROMOTION_LENDING,
    element: <PromotionLending />,
    handle: { section: 'kinopark' },
  },
  {
    path: Routes.PROMOTION_RECIPIENTS,
    element: <PromotionRecipients />,
    handle: { section: 'kinopark' },
  },
  {
    path: Routes.PROMOTION_CODS,
    element: <PromotionCods />,
    handle: { section: 'kinopark' },
  },
  {
    path: Routes.PROMO_USAGE_PANEL,
    element: <PromoUsagePanel />,
    handle: { section: 'kinopark' },
  },
  {
    path: Routes.PROMOCODE_ALIAS,
    element: <PromocodeAlias />,
    handle: { section: 'kinopark' },
  },
];
