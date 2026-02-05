import { FC, ReactNode, useState } from 'react';
import { PortalContext } from './portal-context';

interface PortalProviderProps {
  children: ReactNode;
}

export const PortalProvider: FC<PortalProviderProps> = ({ children }) => {
  const [isOpenPortal, setIsOpenPortal] = useState(false);

  return (
    <PortalContext.Provider value={{ isOpenPortal, setIsOpenPortal }}>
      {children}
    </PortalContext.Provider>
  );
};
