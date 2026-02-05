import { Flex, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import dayjs from 'dayjs';

import { Routes } from '@app/providers/router/route.config';
import { getAdmins } from '@entities/admin/api/admin-api';
import { DeleteAdminButton } from '@features/delete-admin-button';
import { EditAdminButton } from '@features/admins/edit-admin-button';
import { Button } from '@shared/ui/button';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';

import pencil from '../../../../../public/svg/pencil-create.svg';

type AdminRow = {
  Id: string;
  Name: string;
  FullName: string;
  Role?: string | null;
  Roles?: string | null;
  RegistrationDate?: string | null;
  LastActiveDate?: string | null;
};

export const Administrators: FC = () => {
  const navigate = useNavigate();
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();

  const [filters] = useState({
    State: 'Active',
    RegistrationStartDate: null,
    RegistrationEndDate: null,
    Type: null,
    Paging: { PageNumber: 0, ItemCount: 1000 },
  });

  useEffect(() => {
    setTitle('All Administrators ');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['admins'],
    queryFn: () => getAdmins(filters),
  });

  const toTs = (v?: string | null) => (v ? dayjs(v).valueOf() : 0); // null/invalid => 0

  const sortRole = (a?: string | null, b?: string | null) => {
    const roleA = a || '';
    const roleB = b || '';
    return roleA.localeCompare(roleB);
  };

  const columns: ColumnsType<AdminRow> = useMemo(
    () => [
      { title: 'User Name', dataIndex: 'Name' },
      { title: 'Full name', dataIndex: 'FullName', key: 'FullName' },
      {
        title: 'Role',
        dataIndex: 'Roles',
        render: (text?: string | null) => {
          if (text === 'Partner') return <Tag color="orange">{text}</Tag>;
          if (text === 'Administrator' || text === 'SuperAdmin')
            return <Tag color="success">{text}</Tag>;
          if (text == null) return <Tag color="error">Without Role</Tag>;
          return <Tag color="blue">{text}</Tag>;
        },
        sorter: (a, b) => sortRole(a.Roles, b.Roles),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'Registration Date',
        dataIndex: 'RegistrationDate',
        key: 'RegistrationDate',
        render: (text?: string | null) => (text ? dayjs(text).format(FORMATEDDATE.DATE) : '—'),
        sorter: (a, b) => toTs(a.RegistrationDate) - toTs(b.RegistrationDate),
        sortDirections: ['descend', 'ascend'],
        // defaultSortOrder: 'descend', // ← если нужно по умолчанию убывание
      },
      {
        title: 'Last Activity Date',
        dataIndex: 'LastActiveDate',
        key: 'LastActiveDate',
        render: (text?: string | null) => (text ? dayjs(text).format(FORMATEDDATE.DATE) : '—'),
        sorter: (a, b) => toTs(a.LastActiveDate) - toTs(b.LastActiveDate),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'Actions',
        dataIndex: 'Actions',
        key: 'Actions',
        render: (_: unknown, record: { Id: string }) => (
          <Flex>
            <EditAdminButton adminId={record.Id} />
            <DeleteAdminButton adminId={record.Id} />
          </Flex>
        ),
      },
    ],
    [],
  );

  const handleNavigateCreateAdmin = () => navigate(Routes.CREATE_ADMIN);

  return (
    <Flex vertical>
      <Flex gap="middle">
        <Flex
          style={{ width: '100%', marginBottom: '16px', marginTop: '16px' }}
          justify="space-between"
          align="center"
        >
          <Flex gap="small" align="center">
            <Button title="Sessions" onClick={() => navigate(Routes.SESSIONS)} />
            <Button title="Roles" onClick={() => navigate(Routes.ROLES)} />
          </Flex>
          <Flex gap="small">
            <Button
              icon={<img src={pencil} alt="create" />}
              title="Create"
              onClick={handleNavigateCreateAdmin}
            />
          </Flex>
        </Flex>
      </Flex>

      <Table<AdminRow>
        rowKey="Id"
        loading={isLoading}
        columns={columns}
        dataSource={data?.Items}
        scroll={{ y: 110 * 5 }}
      />
    </Flex>
  );
};
