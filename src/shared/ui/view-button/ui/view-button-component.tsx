import { Button } from 'antd';
import eye from '../../../../../public/svg/eye.svg';

export const ViewButton = ({ ...props }) => (
  <Button type="text" {...props}>
    <img src={eye} alt="" />
  </Button>
);
