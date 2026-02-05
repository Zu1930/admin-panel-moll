import { Button } from 'antd';
import { FC } from 'react';
import eye from '../../../../../public/svg/eye.svg';

export const ViewAdminButton: FC = ({ ...props }) => {
  return (
    <Button type="text" {...props}>
      <img src={eye} alt="" />
    </Button>
  );
};
