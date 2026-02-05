import { Drawer as AntDrawer } from 'antd';
import { FC } from 'react';

import styles from './drawer.module.css';

interface DrawerProps {
  title: React.ReactNode;
  children: React.ReactNode;
  open: boolean;
  onClose: () => void;
  closable?: boolean;
  footer?: React.ReactNode;
}

export const Drawer: FC<DrawerProps> = ({ title, open, onClose, children, ...props }) => {
  return (
    <AntDrawer
      title={title}
      placement="right"
      size="large"
      onClose={onClose}
      open={open}
      getContainer={false}
      closable
      style={{
        borderRadius: '12px',
      }}
      className={styles.drawer_wrapper}
      {...props}
    >
      {children}
    </AntDrawer>
  );
};
