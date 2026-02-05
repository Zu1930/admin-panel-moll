import { Button as AntButton, Flex, Modal, Typography } from 'antd';
import { FC, useState } from 'react';

import { Button } from '@shared/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';

// import warningIcon from '../../../../../public/svg/alert-warning-icon.svg';
import warningIcon from '../../../../public/svg/alert-warning-icon.svg';
import svg from '../../../../public/svg/trash.svg';
import api from '@shared/services/axios';
import { useHeader } from '@shared/hooks/use-header';

interface DeleteEventTimelineButtonProp {
  bannerId: string;
}

const { Title, Paragraph } = Typography;

export const DeletePromotionButton: FC<DeleteEventTimelineButtonProp> = ({ bannerId }) => {
  const [isOpenModal, setIsModalOpen] = useState(false);

  const { messageApi } = useHeader();

  const queryClient = useQueryClient();

  const onHandleCilck = () => {
    setIsModalOpen((prev) => !prev);
  };

  const {
    mutate,
    // @ts-ignore
    isPending,
  } = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/GiftPromotion/UpdateGiftPromotionConfigurationState', {
        Id: bannerId,
        State: 2,
      });
      if (data.HasError) {
        messageApi.error(data.Message);
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['promotion-setup'] });
      messageApi.success(data.Message);
    },
  });

  return (
    <>
      <AntButton type="text" onClick={onHandleCilck}>
        <img src={svg} />
      </AntButton>
      <Modal
        onCancel={onHandleCilck}
        open={isOpenModal}
        footer={[
          <Flex align="center" justify="center" gap="small">
            <Button onClick={onHandleCilck} title="Cancel" />
            <Button loading={isPending} onClick={() => mutate()} title="Delete" />
          </Flex>,
        ]}
      >
        <Flex vertical align="center">
          <img src={warningIcon} width={56} height={56} />
          <Title level={3}>Delete Promotion</Title>
          <Paragraph>Are you sure you want to delete this item?</Paragraph>
        </Flex>
      </Modal>
    </>
  );
};
