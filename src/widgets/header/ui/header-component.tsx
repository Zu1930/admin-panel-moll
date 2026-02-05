import { DownOutlined, LeftOutlined } from '@ant-design/icons';

import { useUserStore } from '@entities/user/model/user-store';
import { useHeader } from '@shared/hooks/use-header';
import { Dropdown, Flex, Layout, MenuProps, Space, Typography } from 'antd';
import Link from 'antd/es/typography/Link';
import { FC } from 'react';

const AntHeader = Layout.Header;

const { Title } = Typography;

export const Header: FC = () => {
  const { title, titleHandleBack, handleBack, setHandleBack } = useHeader();

  const { user, logout } = useUserStore();

  const items: MenuProps['items'] = [
    {
      key: 0,
      label: <Space onClick={logout}>Logout</Space>,
    },
  ];

  const onBack = () => {
    handleBack?.();
    setHandleBack(undefined);
  };

  return (
    <AntHeader style={{ padding: 0 }}>
      <Flex justify="space-between" style={{ margin: '0 32px', padding: '8px' }}>
        <Flex vertical justify="center">
          {handleBack && (
            <Link
              onClick={onBack}
              style={{
                color: 'rgba(128, 135, 158, 1)',
                padding: 0,
                height: 'auto',
              }}
            >
              <LeftOutlined />
              {titleHandleBack}
            </Link>
          )}
          <Title
            level={3}
            style={{
              margin: 0,
              lineHeight: 1.2,
            }}
          >
            {title}
          </Title>
        </Flex>
        <Flex>
          <Dropdown menu={{ items }} trigger={['click']}>
            <a onClick={(e) => e.preventDefault()}>
              <Space style={{ color: 'black' }}>
                {user?.name}
                <DownOutlined style={{ color: 'black' }} />
              </Space>
            </a>
          </Dropdown>
        </Flex>
      </Flex>
    </AntHeader>
  );
};
