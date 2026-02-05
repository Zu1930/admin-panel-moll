// RoleForm.tsx
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Flex, Form, Input, Typography } from 'antd';
import { FC, useState } from 'react';

const { Title } = Typography;

type RoleFormProps = {
  onCreated?: (newRoleId: string | null, newRoleName: string) => void;
};

export const RoleForm: FC<RoleFormProps> = ({ onCreated }) => {
  const { messageApi } = useHeader();
  const [name, setName] = useState('');
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: { Name: string; PermissionGroups?: string[] }) => {
      const { data } = await api.post('/Administrator/CreateAdministratorRole', payload);
      return data?.Data; // ожидаем объект созданной роли
    },
    mutationKey: ['role-create'],
    onSuccess: async (created) => {
      const newId = created?.Id ?? created?.id ?? null;
      messageApi.success('Role created successfully!');
      setName(''); // очистка инпута
      onCreated?.(newId, created?.Name ?? name.trim()); // сообщаем id или хотя бы name
      await qc.invalidateQueries({ queryKey: ['role'] }); // обновим список
    },
    onError: () => {
      messageApi.error('Failed to create role');
    },
  });

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    mutation.mutate({ Name: trimmed, PermissionGroups: [] });
  };

  return (
    <Form layout="vertical" onFinish={handleCreate}>
      <Title level={5}>Role name</Title>
      <Flex align="center" gap="small">
        <Input
          size="large"
          placeholder="Yerevan Mall Manager"
          value={name}
          onChange={(e) => setName(e.target.value)}
          allowClear
          onPressEnter={handleCreate}
        />
        <Button
          title="Discard"
          colorType="secondary"
          onClick={() => setName('')}
          disabled={mutation.isPending}
        />
        <Button
          title="Save"
          onClick={handleCreate}
          loading={mutation.isPending}
          disabled={!name.trim()}
        />
      </Flex>
    </Form>
  );
};
