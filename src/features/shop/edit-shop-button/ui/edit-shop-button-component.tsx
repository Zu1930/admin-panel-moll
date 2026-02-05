import { FC } from 'react';
import { Button } from 'antd';
import { generatePath, useNavigate } from 'react-router';

import { Routes } from '@app/providers/router/route.config';

import editPencil from '../../../../../public/svg/edit-rectangle.svg';

interface EditTerminalBannersButtonProps {
  shopId: string;
}

export const EditShopButton: FC<EditTerminalBannersButtonProps> = ({ shopId }) => {
  const navigate = useNavigate();

  const handleNavigateEditPage = () => {
    const path = generatePath(Routes.EDIT_SHOP, { shopId });
    navigate(path);
  };

  return <Button type="text" icon={<img src={editPencil} />} onClick={handleNavigateEditPage} />;
};
