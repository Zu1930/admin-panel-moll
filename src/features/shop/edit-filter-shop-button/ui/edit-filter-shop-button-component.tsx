import { FC } from 'react';
import { Button } from 'antd';

import editPencil from '../../../../../public/svg/edit-rectangle.svg';

export const EditFilterShopButton: FC = ({ ...props }) => {
  return <Button type="text" icon={<img src={editPencil} />} {...props} />;
};
