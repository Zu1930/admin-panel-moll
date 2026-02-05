import { FC } from 'react';
import { Button } from 'antd';

import svg from '../../../../../public/svg/user.svg';

interface InfoUserButtonProps {
  userId: string;
}

export const InfoUserButton: FC<InfoUserButtonProps> = ({ userId }) => {
  const handleNavigateUserCard = () => {
    window.open(`/users/${userId}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <Button type="text">
      <img src={svg} onClick={handleNavigateUserCard} />
    </Button>
  );
};
