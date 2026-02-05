import { Button as AntButton, Flex, Modal, Typography } from 'antd';
import { FC, useState } from 'react';

import { Button } from '@shared/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import warningIcon from '../../../../../public/svg/alert-warning-icon.svg';
import svg from '../../../../../public/svg/trash.svg';
import { deleteSubscription } from '@entities/user/api/user-api';
import { useHeader } from '@shared/hooks/use-header';

interface DeleteSubscribeButtonProp {
  id: string;
}

const { Title, Paragraph } = Typography;

export const DeleteSubscribeButton: FC<DeleteSubscribeButtonProp> = ({ id }) => {
  const [isOpenModal, setIsModalOpen] = useState(false);
  const { messageApi } = useHeader();
  const queryClient = useQueryClient();

  const onHandleCilck = () => {
    setIsModalOpen((prev) => !prev);
  };

  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteSubscription(id, messageApi),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kinopark-subscription'] });
      onHandleCilck();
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
          <Title level={3}>Delete subcriber</Title>
          <Paragraph>You want to archive this item?</Paragraph>
        </Flex>
      </Modal>
    </>
  );
};
