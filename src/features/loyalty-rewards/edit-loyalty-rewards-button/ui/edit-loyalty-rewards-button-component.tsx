import { FC } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { Button } from 'antd';

import { Routes } from '@app/providers/router/route.config';

import editPencil from '../../../../../public/svg/edit-rectangle.svg';

interface EditLoyaltyRewardsButtonProps {
  loyaltyRewardsId: string;
}

export const EditLoyaltyRewardsButton: FC<EditLoyaltyRewardsButtonProps> = ({
  loyaltyRewardsId,
}) => {
  const navigate = useNavigate();

  const handleNavigateEditPage = () => {
    const path = generatePath(Routes.EDIT_LOYALTY_REWARDS, {
      loyaltyRewardsId,
    });
    navigate(path);
  };

  return (
    <Button
      type='text'
      icon={<img src={editPencil} />}
      onClick={handleNavigateEditPage}
    />
  );
};
