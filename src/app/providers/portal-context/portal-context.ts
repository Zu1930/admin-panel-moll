import { createContext } from 'react';

interface ProtalState {
  isOpenPortal: boolean;
  setIsOpenPortal: (value: boolean) => void;
}

const portalState = {
  isOpenPortal: false,
  setIsOpenPortal: () => {},
};

export const PortalContext = createContext<ProtalState>(portalState);
