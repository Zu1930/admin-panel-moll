import { Button } from 'antd';
import editPencil from '../../../../../public/svg/edit-rectangle.svg';
import { FC } from 'react';
import { useNavigate } from 'react-router';

interface EditAdminButtonProps {
  adminId: string;
}

export const EditAdminButton: FC<EditAdminButtonProps> = ({ adminId }) => {
  const navigate = useNavigate();

  return (
    <Button type="text" onClick={() => navigate(`/administrators/${adminId}`)}>
      <img src={editPencil} alt="" />
    </Button>
  );
};
