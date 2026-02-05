import { Button as AntButton, Flex, Modal, Typography } from 'antd';
import { FC, useState } from 'react';

import { Button } from '@shared/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import warningIcon from '../../../../../public/svg/alert-warning-icon.svg';
import svg from '../../../../../public/svg/trash.svg';

import api from '@shared/services/axios';
interface DeleteAdminButtonProp {
  filterId: string;
}

const { Title, Paragraph } = Typography;

export const DeleteFilterButton: FC<DeleteAdminButtonProp> = ({ filterId }) => {
  const [isOpenModal, setIsModalOpen] = useState(false);

  const queryClient = useQueryClient();

  const onHandleCilck = () => {
    setIsModalOpen((prev) => !prev);
  };

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('Shop/RemoveShopFilter', {
        Id: filterId,
      });
      return data.Data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['filter'] });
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
          <Title level={3}>Delete </Title>
          <Paragraph>Are you sure you want to delete this item?</Paragraph>
        </Flex>
      </Modal>
    </>
  );
};
