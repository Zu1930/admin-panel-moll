import { MessageInstance } from 'antd/es/message/interface';
import { createContext } from 'react';

interface HeaderContextValue {
  title: string;
  titleHandleBack: string;
  setTitle: (title: string) => void;
  handleBack?: () => void;
  setHandleBack: (fn?: () => void) => void;
  setTitleHandleBack: (title: string) => void;
  messageApi: MessageInstance;
}

export const HeaderContext = createContext<HeaderContextValue | null>(null);
