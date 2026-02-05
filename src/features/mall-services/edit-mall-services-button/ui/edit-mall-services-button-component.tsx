import { FC } from 'react';

import { generatePath, useNavigate } from 'react-router';
import { Routes } from '@app/providers/router/route.config';
import { Button } from 'antd';
import editPencil from '../../../../../public/svg/edit-rectangle.svg';

interface EditMallServicesButtonProps {
  mallServicesId: string;
}

export const EditMallServicesButton: FC<EditMallServicesButtonProps> = ({
  mallServicesId,
}) => {
  const navigate = useNavigate();

  const handleNavigateEditPage = () => {
    const path = generatePath(Routes.UPDATE_MALL_SERVICES, { mallServicesId });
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
