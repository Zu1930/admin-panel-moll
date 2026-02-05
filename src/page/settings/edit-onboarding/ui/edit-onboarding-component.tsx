import { useEffect } from 'react';
import { Flex, Form } from 'antd';
import { useNavigate, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';

import { Onboarding } from '@entities/onboarding/api/onboarding-types';
import { OnboardingForm } from '@widgets/onboarding-form/ui/onboarding-from-component';
import { Button } from '@shared/ui/button';
import { useHeader } from '@shared/hooks/use-header';
import { getOnboarding } from '@entities/onboarding/api/onboarding-api';

const { useForm } = Form;

export const EditOnboarding = () => {
  const { onboardingId } = useParams();
  const { setTitle } = useHeader();
  const navigate = useNavigate();

  useEffect(() => {
    setTitle('Edit Onboarding');
  }, []);
  // @ts-ignore
  const { data } = useQuery({
    queryKey: ['onboarding-items'],
    queryFn: () => getOnboarding(onboardingId!),
  });

  const [form] = useForm<Onboarding>();

  const handleNavigateBack = () => {
    navigate(-1);
  };

  return (
    <Flex vertical gap="small" style={{ height: '100%', width: '100%' }}>
      <Flex justify="flex-end" gap="small">
        <Button colorType="secondary" title="Cancle" onClick={handleNavigateBack} />
        <Button title="Save" />
      </Flex>
      <OnboardingForm form={form} />
    </Flex>
  );
};
