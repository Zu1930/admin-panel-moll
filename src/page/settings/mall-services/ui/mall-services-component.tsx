import { useEffect } from 'react';
import { Flex, Table, Tag, TableColumnsType } from 'antd';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

import { Routes } from '@app/providers/router/route.config';
import { DeleteMallServicesButton } from '@features/mall-services/delete-mall-services-button';
import { EditMallServicesButton } from '@features/mall-services/edit-mall-services-button';
import { useHeader } from '@shared/hooks/use-header';
import { Button } from '@shared/ui/button';
import { FORMATEDDATE } from '@shared/config/formated';
import api from '@shared/services/axios';

import pencil from '../../../../../public/svg/pencil-create.svg';

const StatusType = {
  Active: 'success',
} as const;

const StatusTitle = {
  1: 'Active',
} as const;

const colums: TableColumnsType = [
  {
    title: 'ID',
    dataIndex: 'Id',
    key: 'Id',
  },
  {
    title: 'Title',
    dataIndex: 'Title',
    key: 'Title',
    render: (title: { en: string }) => title.en,
  },
  {
    title: 'Order ID',
    dataIndex: 'OrderId',
    key: 'OrderId',
  },
  {
    title: 'Date',
    dataIndex: 'Date',
    key: 'Date',
    render: (date: string) => (date ? dayjs(date).format(FORMATEDDATE.DATE) : '-'),
    // @ts-ignore
    sorter: (a, b) => {
      if (!a.Date && !b.Date) return 0;
      if (!a.Date) return 1;
      if (!b.Date) return -1;
      return dayjs(a.Date).valueOf() - dayjs(b.Date).valueOf();
    },
    sortDirections: ['descend', 'ascend'],
  },
  {
    title: 'Source',
    dataIndex: 'Source',
    key: 'Source',
    // @ts-ignore
    sorter: (a, b) => {
      const sourceA = a.Source ?? '';
      const sourceB = b.Source ?? '';
      return sourceA.localeCompare(sourceB);
    },
    sortDirections: ['ascend', 'descend'],
  },
  {
    title: 'Status',
    dataIndex: 'Status',
    key: 'Status',
    render: (status: keyof typeof StatusTitle) => (
      <Tag color={StatusType[StatusTitle[status]]}>{StatusTitle[status]}</Tag>
    ),
    // @ts-ignore
    sorter: (a, b) => (a.Status ?? 0) - (b.Status ?? 0),
    sortDirections: ['ascend', 'descend'],
  },
  {
    title: 'Actions',
    dataIndex: 'Actions',
    key: 'Actions',
    // @ts-ignore
    render: (_: string, record: { Id: string }) => (
      <>
        <EditMallServicesButton mallServicesId={record.Id} />
        <DeleteMallServicesButton mallServicesId={record.Id} />
      </>
    ),
  },
];

export const MallServices = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const navigate = useNavigate();

  useEffect(() => {
    setTitle('Mall Services');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['mall-services'],
    queryFn: async () => {
      const { data } = await api.post('/MallServices/GetAll', {
        Id: null,
        StartDate: null,
        EndDate: null,
        Level: null,
        Logger: null,
        LogLevel: null,
        SystemType: null,
        AppType: 3,
        Paging: {
          PageNumber: 0,
          ItemCount: 50,
        },
      });

      return data.Data;
    },
  });

  return (
    <Flex vertical>
      <Flex style={{ marginTop: '16px', marginBottom: '16px' }} justify="end">
        <Button
          icon={<img src={pencil} />}
          title="Create"
          onClick={() => navigate(Routes.CREATE_MALL_SERVICES)}
        />
      </Flex>
      <Table
        rowKey="Id"
        style={{ width: '100%' }}
        columns={colums}
        loading={isLoading}
        dataSource={data?.Items}
        scroll={{ y: 110 * 5 }}
      />
    </Flex>
  );
};
