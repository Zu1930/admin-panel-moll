import { FC, memo, ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface PortalProps {
  children: ReactNode;
}

export const Portal: FC<PortalProps> = memo(({ children }) =>
  createPortal(children, document.body as HTMLElement)
);
