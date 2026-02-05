import { MessageInstance } from 'antd/es/message/interface';
import { createContext } from 'react';

export const ApiMessageContext = createContext<MessageInstance | null>(null);
