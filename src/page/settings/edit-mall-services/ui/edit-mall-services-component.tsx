import { Flex, Form } from 'antd';

import { MallServices } from '@entities/mall-services/api/mall-services-types';
import { MallServicesForm } from '@widgets/mall-services-form';
import { Button } from '@shared/ui/button';
import { useNavigate, useParams } from 'react-router';
import { useEffect } from 'react';
import { useHeader } from '@shared/hooks/use-header';
import { getMallService } from '@entities/mall-services/api/mall-services-api';
import { useQuery } from '@tanstack/react-query';

const { useForm } = Form;

export const EditMallServices = () => {
  const { mallServicesId } = useParams();
  const { setTitle } = useHeader();
  const navigate = useNavigate();

  useEffect(() => {
    setTitle('Edit Mall Services');
  }, []);
  // @ts-ignore
  const { data } = useQuery({
    queryKey: ['mall-service'],
    queryFn: () => getMallService(mallServicesId!),
  });

  const [form] = useForm<MallServices>();

  const handleNavigateBack = () => {
    navigate(-1);
  };

  return (
    <Flex vertical gap="small" style={{ height: '100%', width: '100%' }}>
      <Flex justify="flex-end" gap="small">
        <Button colorType="secondary" title="Cancle" onClick={handleNavigateBack} />
        <Button title="Save" />
      </Flex>
      <MallServicesForm form={form} />
    </Flex>
  );
};
