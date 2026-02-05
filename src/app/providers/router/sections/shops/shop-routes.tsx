import { Shops } from '@page/shop/shops-page';
import { Routes } from '../../route.config';
import { AppRouteObject } from '../../router-types';
import { ShopSubscribers } from '@page/shop/shop-subscribers';
import { CreateShop } from '@page/shop/create-shop';
import { EditShop } from '@page/shop/edit-shop';
import { Filter } from 'lucide-react';
import { Category } from '@page/shop/category';

export const shopsRoutes: AppRouteObject[] = [
  {
    path: Routes.SHOPS,
    element: <Shops />,
    handle: { section: 'shops' },
  },
  {
    path: Routes.SHOPS_SUBSCRIBERS,
    element: <ShopSubscribers />,
    handle: { section: 'shops' },
  },
  {
    path: Routes.CREATE_SHOPS,
    element: <CreateShop />,
    handle: { section: 'shops' },
  },
  {
    path: Routes.EDIT_SHOP,
    element: <EditShop />,
    handle: { section: 'shops' },
  },
  {
    path: Routes.FILTER,
    element: <Filter />,
    handle: { section: 'shops' },
  },
  {
    path: Routes.CATEGORY,
    element: <Category />,
    handle: { section: 'shops' },
  },
];
