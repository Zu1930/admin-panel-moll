import { Menu as AntdMenu, MenuProps } from 'antd';
import { Link } from 'react-router';

import { Routes } from '@app/providers/router/route.config';

import dashboards from '../../../../public/svg/apps.svg';
import banners from '../../../../public/svg/calculator.svg';
// import calendar from '../../../../public/svg/calendar.svg';
import { default as kids } from '../../../../public/svg/card.svg';
import cardMenu from '../../../../public/svg/cardMenu.svg';
import coinDollar from '../../../../public/svg/coin-dollar.svg';
import gift from '../../../../public/svg/gift.svg';
import gmail from '../../../../public/svg/gmail.svg';
import settings from '../../../../public/svg/setting.svg';
import store from '../../../../public/svg/store.svg';
import trees from '../../../../public/svg/tree-logo-kinopark.svg';
import userAdd from '../../../../public/svg/user-add.svg';

import './menu.styles.css';

type MenuItem = Required<MenuProps>['items'][number];

const items: MenuItem[] = [
  {
    key: '1',
    icon: <img src={dashboards} alt="Dashboard Icon" />,
    label: <Link to={Routes.DASHBORDS}>{'Dashboard'}</Link>,
  },
  {
    key: '2',
    icon: <img src={coinDollar} alt="Coin Icon" />,
    label: <Link to={Routes.TRANSACTIONS}>{'Transactions'}</Link>,
  },
  {
    key: '3',
    icon: <img src={userAdd} alt="Users Icon" />,
    label: 'Users',
    children: [
      {
        key: '3-1',
        label: <Link to={Routes.USERS}>{'All Users'}</Link>,
      },
      {
        key: '3-2',
        label: <Link to={Routes.USERS_DEVICES}>{'User Devices'}</Link>,
      },
      {
        key: '3-3',
        label: <Link to={Routes.USERS_SESSIONS}>{'User Sessions'}</Link>,
      },
      {
        key: '3-4',
        label: <Link to={Routes.USERS_KINOPARK}>{'KinoPark Subscribers '}</Link>,
      },
    ],
  },
  {
    key: '4',
    icon: <img src={gmail} alt="Gmail Icon" />,
    label: 'Messaging',
    children: [
      {
        key: '4-1',
        label: <Link to={Routes.PUSH_NOTIFICATIONS}>{'Broadcast Pushes'}</Link>,
      },
      {
        key: '4-2',
        label: <Link to={Routes.FEEDBACKS}>{'Feedbacks'}</Link>,
      },
      {
        key: '4-3',
        label: <Link to={Routes.PUSHES}>{'Individual Pushes'}</Link>,
      },
    ],
  },
  {
    key: '5',
    icon: <img src={banners} alt="Banners Icon" />,
    label: <Link to={Routes.BANNERS}>{'Banners'}</Link>,
  },
  {
    key: '7',
    icon: <img src={store} alt="Store Icon" />,
    label: <Link to={Routes.SHOPS}>{'Shops'}</Link>,
  },
  {
    key: '8',
    icon: <img src={trees} />,
    label: 'Kinopark',
    children: [
      {
        key: '8-1',
        label: <Link to={Routes.BLOG_AND_EVENTS}>{'Blog and Events'}</Link>,
      },
      {
        key: '8-2',
        label: <Link to={Routes.PROMOTION_BANNERS}>{'Promotion Banners'}</Link>,
      },
      {
        key: '8-4',
        label: <Link to={Routes.PROMOTION_LENDING}>{'Promotion Lending'}</Link>,
      },
      {
        key: '8-3',
        label: <Link to={Routes.PROMOTION_CODS}>{'Promotion Codes'}</Link>,
      },
      {
        key: '8-5',
        label: <Link to={Routes.PROMOTION_RECIPIENTS}>{'Promotion Recipients'}</Link>,
      },
      {
        key: '8-6',
        label: <Link to={Routes.PROMO_USAGE_PANEL}>{'Promo Usage Panel'}</Link>,
      },
      {
        key: '8-7',
        label: <Link to={Routes.PROMOCODE_ALIAS}>{'Promocode Alias'}</Link>,
      },
    ],
  },
  {
    key: '9',
    icon: <img src={kids} alt="Kids Icon" />,
    label: 'Kids',
    children: [
      {
        key: '9-1',
        label: <Link to={Routes.KIDS_EDIT_INFO}>{'Edit Kid Info'}</Link>,
      },
      {
        key: '9-2',
        label: <Link to={Routes.KIDS_BALANCE}>{'Kid Balance'}</Link>,
      },
      {
        key: '9-3',
        label: <Link to={Routes.KIDS_NEW_REQUEST}>{'Competition'}</Link>,
      },
    ],
  },
  {
    key: '10',
    icon: <img src={cardMenu} alt="Kids Icon" />,
    label: 'Cards',
    children: [
      {
        key: '10-1',
        label: <Link to={Routes.YM_GIFT_CARDS}>{'YM Gift Cards'}</Link>,
      },
      {
        key: '10-2',
        label: <Link to={Routes.BONUS_CARDS}>{'Bonus Cards'}</Link>,
      },
      {
        key: '10-3',
        label: <Link to={Routes.PAYMENT_CARDS}>{'Payment Cards'}</Link>,
      },
      {
        key: '10-',
        label: <Link to={Routes.KID_CARDS}>{'Kid Cards'}</Link>,
      },
    ],
  },
  {
    key: '11',
    icon: <img src={gift} alt="Gift Icon" />,
    label: 'Gift drawing',
    children: [
      {
        key: '11-1',
        label: <Link to={Routes.PROMOTION_SETUP}>{'Promotion setup'}</Link>,
      },
      {
        key: '11-2',
        label: <Link to={Routes.WINNERS_LIST}>{'Winners List'}</Link>,
      },

      {
        key: '11-3',
        label: <Link to={Routes.GIFT_TEMPLATE}>{'Gift Template'}</Link>,
      },
      {
        key: '11-4',
        label: <Link to={Routes.REMINDER_NOTIFICATION}>{'Reminder Notification'}</Link>,
      },
      {
        key: '11-5',
        label: <Link to={Routes.LOTTERY}>{'Lottery'}</Link>,
      },
    ],
  },
  {
    key: '12',
    icon: <img src={settings} alt="Gift Icon" />,
    label: 'Settings',
    children: [
      {
        key: '12-1',
        label: <Link to={Routes.ADMINISTRATORS}>{'Administrators'}</Link>,
      },
      {
        key: '12-2',
        label: <Link to={Routes.LOGS}>{'Logs'}</Link>,
      },
      {
        key: '12-3',
        label: <Link to={Routes.MALL_SERVICES}>{'Mall Services'}</Link>,
      },
      {
        key: '12-4',
        label: <Link to={Routes.ONBOARDING}>{'Onboarding'}</Link>,
      },
      {
        key: '12-5',
        label: <Link to={Routes.LOYALTY_REWARDS}>{'Loyalty Rewards'}</Link>,
      },
      {
        key: '12-7',
        label: <Link to={Routes.CONFIGURATION}>{'Configuration'}</Link>,
      },
    ],
  },
];

export const Menu = () => {
  return (
    <AntdMenu
      className="sidebar-menu"
      style={{ minHeight: '100vh' }}
      theme="light"
      defaultSelectedKeys={['1']}
      mode="inline"
      items={items}
    />
  );
};
