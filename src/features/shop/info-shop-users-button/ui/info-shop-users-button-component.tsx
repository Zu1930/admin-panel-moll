import { FC } from 'react';
import { Button } from 'antd';
import { useNavigate } from 'react-router';

import svg from '../../../../../public/svg/user.svg';

interface InfoUserButtonProps {
  shopId: string;
}

export const InfoShopUsersButton: FC<InfoUserButtonProps> = ({ shopId }) => {
  const navigate = useNavigate();

  const handleNavigateUserCard = () => {
    navigate(`/shop/${shopId}`);
  };

  return (
    <Button type="text">
      <img src={svg} onClick={handleNavigateUserCard} />
    </Button>
  );
};
