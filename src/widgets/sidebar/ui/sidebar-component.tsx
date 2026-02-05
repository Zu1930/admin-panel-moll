import { FC, useState } from 'react';

import { Button, Flex, Layout } from 'antd';

import { Menu } from '@widgets/menu';

import right from '../../../../public/svg/rightSide.svg';
import left from '../../../../public/svg/leftSide.svg';
import logo from '../../../../public/svg/logo.svg';
import shortLogo from '../../../../public/svg/shortLogo.svg';

const { Sider } = Layout;

export const Sidebar: FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Sider
      collapsed={collapsed}
      width='276px'
      style={{
        overflow: !collapsed ? 'auto' : 'hidden',
        overflowX: 'hidden',
        height: '100vh',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}
    >
      <Flex style={{ margin: '12px' }} justify='space-between' align='center'>
        {collapsed ? (
          <img src={shortLogo} style={{ width: '44px', height: '40px' }} />
        ) : (
          <img src={logo} />
        )}

        <Button
          type='text'
          style={{
            position: 'absolute',
            right: 0,
            background: 'none',
            boxShadow: 'none',
          }}
          icon={collapsed ? <img src={right} /> : <img src={left} />}
          onClick={() => setCollapsed(!collapsed)}
        />
      </Flex>
      <Menu />
    </Sider>
  );
};
