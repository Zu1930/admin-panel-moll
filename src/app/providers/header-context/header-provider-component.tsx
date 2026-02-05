import { ReactNode, useState } from 'react';
import { HeaderContext } from './header-context';
import { message } from 'antd';

export const HeaderProvider = ({ children }: { children: ReactNode }) => {
  const [title, setTitle] = useState('');
  const [titleHandleBack, setTitleHandleBack] = useState('');
  const [handleBack, setHandleBack] = useState<() => void>();
  const [messageApi, contextHolder] = message.useMessage();

  return (
    <HeaderContext.Provider
      value={{
        title,
        setTitle,
        titleHandleBack,
        handleBack,
        setHandleBack,
        setTitleHandleBack,
        messageApi,
      }}
    >
      {contextHolder}
      {children}
    </HeaderContext.Provider>
  );
};
