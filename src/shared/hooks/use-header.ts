import { HeaderContext } from '@app/providers/header-context/header-context';
import { useContext } from 'react';

export const useHeader = () => {
  const context = useContext(HeaderContext);
  if (!context) throw new Error('useHeader must be used within HeaderProvider');
  return context;
};
