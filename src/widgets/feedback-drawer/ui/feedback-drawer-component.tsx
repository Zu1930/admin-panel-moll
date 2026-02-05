import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { Drawer } from '@shared/ui/drawer';
import { useQuery } from '@tanstack/react-query';
import { Flex, Form, Input } from 'antd';
import { FC } from 'react';

interface FeedbackDrawerProps {
  open: boolean;
  onClose: () => void;
  feedbackId: string;
}

const { Item } = Form;

export const FeedbackDrawer: FC<FeedbackDrawerProps> = ({ open, onClose, feedbackId }) => {
  const { messageApi } = useHeader();

  if (!feedbackId) {
    return;
  }

  const { data } = useQuery({
    queryKey: ['feedbacks-details', feedbackId],
    queryFn: async () => {
      const { data } = await api.post('/Feedback/GetFeedbackById', {
        Id: feedbackId,
      });

      if (data.HasError) {
        messageApi.error(data.Message);
      }

      return data.Data;
    },
  });

  return (
    <Drawer title="View Message " open={open} onClose={onClose}>
      <Flex vertical gap={12} style={{ width: '100%', height: '100%' }}>
        <Form layout="vertical" style={{ width: '100%' }}>
          <Item label="Name">
            <Input size="large" readOnly value={data?.Name} />
          </Item>

          <Item label="Phone Number">
            <Input size="large" readOnly value={data?.UserPhoneNumber} />
          </Item>

          <Item label="Email">
            <Input size="large" readOnly value={data?.email} />
          </Item>

          <Item label="Message">
            <Input.TextArea
              readOnly
              value={data?.Message}
              autoSize={{ minRows: 10, maxRows: 20 }}
              style={{ borderRadius: 12 }}
            />
          </Item>
        </Form>

        {/* нижняя панель действий */}
        <Flex justify="flex-end" gap={8} style={{ marginTop: 'auto' }}>
          <Button colorType="primary" title="Close" onClick={onClose} />
        </Flex>
      </Flex>
    </Drawer>
  );
};
