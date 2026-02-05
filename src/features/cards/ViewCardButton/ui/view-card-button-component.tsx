import { Button } from 'antd';
import { FC } from 'react';
import eye from '../../../../../public/svg/eye.svg';

export const ViewCardButton: FC = ({ ...prop }) => {
  return (
    <Button type="text" {...prop}>
      <img src={eye} alt="" />
    </Button>
  );
};
