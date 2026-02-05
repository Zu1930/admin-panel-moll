import { FC } from 'react';
import { Button } from 'antd';

import gmail from '../../../../../public/svg/gmail.svg';

interface OpenMessageDrawerButtonProps {
  onClick: () => void;
}

export const OpenMessageDrawerButton: FC<OpenMessageDrawerButtonProps> = ({
  onClick,
  ...props
}) => {
  return <Button type="text" icon={<img src={gmail} />} {...props} onClick={onClick} />;
};
