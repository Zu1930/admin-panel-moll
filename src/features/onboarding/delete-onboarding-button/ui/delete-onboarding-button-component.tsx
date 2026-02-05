import { FC, useState } from 'react';
import { Button as AntButton, Flex, message, Modal, Typography } from 'antd';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteOnboarding } from '@entities/onboarding/api/onboarding-api';
import { Button } from '@shared/ui/button';

import warningIcon from '../../../../../public/svg/alert-warning-icon.svg';
import svg from '../../../../../public/svg/trash.svg';

interface DeleteOnboardingButtonProps {
  onboardingId: string;
}

const { Title, Paragraph } = Typography;

export const DeleteOnboardingButton: FC<DeleteOnboardingButtonProps> = ({
  onboardingId,
}) => {
  const [isOpenModal, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const onHandleCilck = () => {
    setIsModalOpen((prev) => !prev);
  };

  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteOnboarding(onboardingId),
    onSuccess: (res) => {
      if (res?.HasError) {
        message.error(res.Message || 'Ошибка выполнения запроса');
        onHandleCilck();
        return;
      }

      queryClient.invalidateQueries({ queryKey: ['onboarding-items'] });
      onHandleCilck();
    },
  });

  return (
    <>
      <AntButton type='text' onClick={onHandleCilck}>
        <img src={svg} />
      </AntButton>
      <Modal
        onCancel={onHandleCilck}
        open={isOpenModal}
        footer={[
          <Flex align='center' justify='center' gap='small'>
            <Button onClick={onHandleCilck} title='Cancel' />
            <Button
              loading={isPending}
              onClick={() => mutate()}
              title='Delete'
            />
          </Flex>,
        ]}
      >
        <Flex vertical align='center'>
          <img src={warningIcon} width={56} height={56} />
          <Title level={3}>Delete Onboarding</Title>
          <Paragraph>Are you sure you want to delete the Onboarding?</Paragraph>
        </Flex>
      </Modal>
    </>
  );
};
