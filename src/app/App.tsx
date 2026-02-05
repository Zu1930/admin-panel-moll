import { FC } from 'react';

import { ConfigProvider, Flex, Layout } from 'antd';
import { Outlet } from 'react-router';

import { Header } from '@widgets/header';
import { Sidebar } from '@widgets/sidebar';

import { HeaderProvider } from './providers/header-context/header-provider-component';

import './styles/index.css';

const { Content } = Layout;

export const App: FC = () => {
  return (
    <ConfigProvider
      theme={{
        components: {
          Layout: {
            siderBg: 'white',
            headerBg: 'white',
            bodyBg: '#FFFFFF',
          },
          Segmented: {
            itemSelectedBg: '#E65896',
            itemSelectedColor: 'white',
            itemColor: '#3C4254',
            trackBg: 'white',
          },
        },

        token: {
          fontFamily: 'Poppins, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          colorPrimary: '#E65896',
          colorPrimaryHover: '#cc4a7e',
          colorLinkHover: '#cc4a7e',
        },
      }}
    >
      <Layout style={{ height: '100vh', overflow: 'hidden' }}>
        <Sidebar />
        <Layout>
          <HeaderProvider>
            <Header />
            <Flex
              style={{
                backgroundColor: '#F6F6F9',
                overflowY: 'auto',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              }}
            >
              <Content
                style={{
                  margin: '0px 32px 0px 32px',
                  width: '100%',
                  height: '100vh',
                }}
              >
                <Outlet />
              </Content>
            </Flex>
          </HeaderProvider>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};
