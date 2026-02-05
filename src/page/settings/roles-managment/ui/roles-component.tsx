// Roles.tsx
import { Routes } from '@app/providers/router/route.config';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { useQuery } from '@tanstack/react-query';
import { RoleForm } from '@widgets/role-form';
import { Flex, Table, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { PermissionTree } from './permission-tree-component';
import { DeleteButton } from '@features/admins/delete-button';

const { Title } = Typography;

type RoleRow = {
  Id: string;
  Name: string;
  AssignedTotalQuantity: number;
};

const columns: ColumnsType<RoleRow> = [
  { title: 'Name', dataIndex: 'Name' },
  { title: 'Assigned to person', dataIndex: 'AssignedTotalQuantity' },
  { render: (_, obj) => <DeleteButton bannerId={obj.Id} /> },
];

export const Roles: FC = () => {
  const { setTitle, setHandleBack, setTitleHandleBack } = useHeader();
  const navigate = useNavigate();

  const { data, status } = useQuery({
    queryKey: ['role'],
    queryFn: async (): Promise<RoleRow[]> => {
      const { data } = await api.post('/Administrator/GetAdministratorRole', {
        Paging: { PageNumber: 0, ItemCount: 20 },
      });
      return data.Data as RoleRow[];
    },
  });

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [pendingRoleName, setPendingRoleName] = useState<string | null>(null);

  // Автовыбор первой роли (только если ничего не выбрано и нет ожидания выбора по имени)
  useEffect(() => {
    if (data && data.length && !selectedRoleId && !pendingRoleName) {
      setSelectedRoleId(data[0].Id);
    }
  }, [data, selectedRoleId, pendingRoleName]);

  // После обновления списка — если ждём роль по имени, выбираем её
  useEffect(() => {
    if (!pendingRoleName || !data?.length) return;
    const found = data.find((r) => r.Name === pendingRoleName);
    if (found) {
      setSelectedRoleId(found.Id);
      setPendingRoleName(null);
    }
  }, [data, pendingRoleName]);

  useEffect(() => {
    setTitle('Roles Managment');
    setTitleHandleBack('All Administrators');
    setHandleBack(() => () => navigate(Routes.ADMINISTRATORS));
  }, [navigate, setHandleBack, setTitle, setTitleHandleBack]);

  return (
    <Flex justify="space-between" gap="small" style={{ marginTop: '16px' }}>
      <Flex
        gap="middle"
        vertical
        style={{ width: '100%', background: 'white', borderRadius: 8, padding: 12 }}
      >
        <Title level={3}>Roles</Title>

        <Table<RoleRow>
          rowKey="Id"
          columns={columns}
          dataSource={data}
          loading={status === 'pending'}
          scroll={{ y: 80 * 5 }}
          rowClassName={(record) => (record.Id === selectedRoleId ? 'ant-table-row-selected' : '')}
          onRow={(record) => ({
            onClick: () => setSelectedRoleId(record.Id),
            onKeyDown: (e) => {
              if (e.key === 'Enter' || e.key === ' ') setSelectedRoleId(record.Id);
            },
            tabIndex: 0,
            style: { cursor: 'pointer' },
          })}
        />

        <RoleForm
          onCreated={(newRoleId, newRoleName) => {
            if (newRoleId) {
              setSelectedRoleId(newRoleId);
              setPendingRoleName(null);
            } else if (newRoleName) {
              setPendingRoleName(newRoleName);
            }
          }}
        />
      </Flex>

      <Flex vertical style={{ width: '100%', background: 'white', borderRadius: 8, padding: 12 }}>
        <Title level={3}>Permisions</Title>
        <PermissionTree roleId={selectedRoleId} />
      </Flex>
    </Flex>
  );
};
