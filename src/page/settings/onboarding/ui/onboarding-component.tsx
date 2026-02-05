import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Flex, Table, Tag } from 'antd';
import dayjs from 'dayjs';

import { DeleteOnboardingButton } from '@features/onboarding/delete-onboarding-button';
import { EditOnboardingButton } from '@features/onboarding/edit-onboarding-button/ui/edit-onboarding-button-component';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import { Button } from '@shared/ui/button';
import api from '@shared/services/axios';

import pencil from '../../../../../public/svg/pencil-create.svg';
import { Routes } from '@app/providers/router/route.config';
import { useNavigate } from 'react-router';

const StatusType = {
  Active: 'success',
  Removed: 'error',
} as const;

const colums = [
  {
    title: 'ID',
    dataIndex: 'Id',
    key: 'Id',
  },
  {
    title: 'Order ID',
    dataIndex: 'OrderId',
    key: 'OrderId',
  },
  {
    title: 'Title',
    dataIndex: 'Title',
    key: 'Title',
    render: (title: { en: string }) => title.en,
  },
  {
    title: 'Status',
    dataIndex: 'State',
    render: (status: keyof typeof StatusType) => <Tag color={StatusType[status]}>{status}</Tag>,
    // @ts-ignore
    sorter: (a, b) => (a.State ?? '').localeCompare(b.State ?? ''),
  },
  {
    title: 'Create Date',
    dataIndex: 'CreatedDate',
    key: 'CreateDate',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    // @ts-ignore
    sorter: (a, b) => dayjs(a.CreatedDate).valueOf() - dayjs(b.CreatedDate).valueOf(),
  },
  {
    title: 'Actions',
    dataIndex: 'Actions',
    key: 'Actions',
    render: (_: string, record: { Id: string }) => (
      <>
        <EditOnboardingButton onboardingId={record.Id} />
        <DeleteOnboardingButton onboardingId={record.Id} />
      </>
    ),
  },
];

export const Onboarding = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const navigate = useNavigate();

  useEffect(() => {
    setTitle('Onboarding');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['onboarding-items'],
    queryFn: async () => {
      const { data } = await api.post('/OnBoarding/Steps', {
        Id: null,
        OrderId: null,
        State: null,
        Paging: {
          PageNumber: 0,
          ItemCount: 20,
        },
      });

      return data.Data;
    },
  });

  return (
    <Flex gap="middle" vertical>
      <Flex style={{ marginTop: '16px', marginBottom: '16px' }} justify="end">
        <Button
          icon={<img src={pencil} />}
          title="Create"
          onClick={() => navigate(Routes.CREATE_ONBOARDING)}
        />
      </Flex>
      <Table
        rowKey="id"
        columns={colums}
        loading={isLoading}
        dataSource={data?.Items}
        scroll={{ y: 110 * 5 }}
      />
    </Flex>
  );
};
