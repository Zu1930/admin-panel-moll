import { FC } from 'react';
import { Button } from 'antd';
import { generatePath, useNavigate } from 'react-router';

import { Routes } from '@app/providers/router/route.config';

import editPencil from '../../../../../public/svg/edit-rectangle.svg';

interface EditOnboardingButtonProps {
  onboardingId: string;
}

export const EditOnboardingButton: FC<EditOnboardingButtonProps> = ({
  onboardingId,
}) => {
  const navigate = useNavigate();

  const handleNavigateEditPage = () => {
    const path = generatePath(Routes.EDIT_ONBOARDING, { onboardingId });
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
