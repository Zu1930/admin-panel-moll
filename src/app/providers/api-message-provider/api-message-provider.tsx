// src/shared/lib/api-message-provider.tsx
import { message } from 'antd';
import { useMemo } from 'react';
import { ApiMessageContext } from './api-message-context';

export const ApiMessageProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [messageApi, contextHolder] = message.useMessage();

  const contextValue = useMemo(() => messageApi, [messageApi]);

  return (
    <ApiMessageContext.Provider value={contextValue}>
      {contextHolder}
      {children}
    </ApiMessageContext.Provider>
  );
};
