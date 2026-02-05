import { FC, useState } from 'react';
import { Button as AntButton, Flex, message, Modal, Typography } from 'antd';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteMallServices } from '@entities/mall-services/api/mall-services-api';
import { Button } from '@shared/ui/button';

import warningIcon from '../../../../../public/svg/alert-warning-icon.svg';
import svg from '../../../../../public/svg/trash.svg';

interface DeleteMallServicesButtonProps {
  mallServicesId: string;
}

const { Title, Paragraph } = Typography;

export const DeleteMallServicesButton: FC<DeleteMallServicesButtonProps> = ({ mallServicesId }) => {
  const [isOpenModal, setIsModalOpen] = useState(false);

  const queryClient = useQueryClient();

  const onHandleCilck = () => {
    setIsModalOpen((prev) => !prev);
  };

  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteMallServices(mallServicesId),
    onSuccess: (res) => {
      if (res?.HasError) {
        message.error(res.Message || 'Ошибка выполнения запроса');
        onHandleCilck();
        return;
      }

      queryClient.invalidateQueries({ queryKey: ['mall-services'] });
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
          <Title level={3}>Delete Mall services</Title>
          <Paragraph>Are you sure you want to delete the mall services?</Paragraph>
        </Flex>
      </Modal>
    </>
  );
};
