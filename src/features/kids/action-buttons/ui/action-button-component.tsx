import { Button, Flex } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import './action-button-styles.css';

export const ActionButtons = () => {
  return (
    <Flex gap="small">
      <Button shape="round" className="approve-btn">
        Approve <CheckOutlined />
      </Button>

      <Button shape="round" className="reject-btn">
        Reject <CloseOutlined />
      </Button>
    </Flex>
  );
};
