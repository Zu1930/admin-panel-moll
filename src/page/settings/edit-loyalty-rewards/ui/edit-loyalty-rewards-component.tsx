import { useEffect } from 'react';
import { Flex, Form } from 'antd';
import { useNavigate, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';

import { Button } from '@shared/ui/button';
import { useHeader } from '@shared/hooks/use-header';
import { getLoyaltyReward } from '@entities/loyalty-rewards/api/loyalty-rewards-api';
import { LoyaltyRewards } from '@entities/loyalty-rewards/api/loyalty-rewards-types';
import { LoyaltyRewardsForm } from '@widgets/loyalty-rewards-form';

const { useForm } = Form;

export const EditLoyaltyRewards = () => {
  const { loyaltyRewardId } = useParams();
  const { setTitle } = useHeader();
  const navigate = useNavigate();

  useEffect(() => {
    setTitle('Edit LoyaltyRewards');
  }, []);

  const { data } = useQuery({
    queryKey: ['loyalty-rewards'],
    queryFn: () => getLoyaltyReward(loyaltyRewardId!),
  });

  console.log(data, 'data');

  const [form] = useForm<LoyaltyRewards>();

  const handleNavigateBack = () => {
    navigate(-1);
  };

  return (
    <Flex vertical gap="small" style={{ height: '100%', width: '100%' }}>
      <Flex justify="flex-end" gap="small">
        <Button colorType="secondary" title="Cancle" onClick={handleNavigateBack} />
        <Button title="Save" />
      </Flex>
      <LoyaltyRewardsForm form={form} />
    </Flex>
  );
};
