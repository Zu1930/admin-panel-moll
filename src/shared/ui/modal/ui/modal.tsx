import { FC, ReactNode } from 'react';
import { Modal as AntModal } from 'antd';

interface ModalProps {
  children: ReactNode;
  isOpen: boolean;
  closeModal: () => void;
}

export const Modal: FC<ModalProps> = ({ isOpen }) => {
  return <AntModal open={isOpen} footer={[]}></AntModal>;
};
