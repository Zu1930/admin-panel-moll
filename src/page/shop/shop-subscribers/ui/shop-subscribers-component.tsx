import { useEffect } from 'react';
import { Flex, Table, Tag, Tooltip } from 'antd';
import { useQuery } from '@tanstack/react-query';

import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { useParams } from 'react-router';
import { InfoUserButton } from '@features/users/info-user-button';
import dayjs from 'dayjs';
import { FORMATEDDATE } from '@shared/config/formated';

const columns = [
  {
    title: 'Id',
    dataIndex: 'Id',
    render: (text: string) =>
      text ? (
        <Tooltip title={text}>{text.length > 8 ? `${text.slice(0, 8)}...` : text}</Tooltip>
      ) : null,
  },
  {
    title: 'Name',
    dataIndex: 'FirstName',
  },
  {
    title: 'Last Name',
    dataIndex: 'LastName',
  },
  {
    title: 'Phone number',
    dataIndex: 'PhoneNumber',
  },
  {
    title: 'Email',
    dataIndex: 'Email',
  },
  {
    title: 'Birth date',
    dataIndex: 'BirthDate',
    render: (text: string) => dayjs(text).format('DD.MM.YYYY'),
  },
  {
    title: 'Gender',
    dataIndex: 'Gender',
  },
  {
    title: 'Register Date',
    dataIndex: 'RegisterDate',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
  },
  {
    title: 'Suspended Date',
    dataIndex: 'SuspendedDate',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
  },
  {
    title: 'State',
    dataIndex: 'State',
    render: (state: string) => (
      <Tag color={state === 'Active' ? 'success' : 'error'}>
        {state === 'Active' ? 'Active' : 'Delete'}
      </Tag>
    ),
  },
  {
    title: 'Actions',
    dataIndex: 'Actions',
    render: (_: string, user: { Id: string }) => <InfoUserButton userId={user.Id} />,
  },
];

export const ShopSubscribers = () => {
  const { setTitle, messageApi } = useHeader();
  const { shopId } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['subscribers', shopId],
    queryFn: async () => {
      const { data } = await api.post('/Shop/GetUsersByFavoriteShopsById', {
        Filter: {
          ShopId: shopId,
          Paging: {
            PageNumber: 0,
            ItemCount: 250,
          },
        },
      });

      if (data.HasError) {
        messageApi.error(data.Message);
      }

      return data.Data;
    },
  });

  useEffect(() => {
    setTitle('Subscribers');
  }, []);

  return (
    <Flex vertical>
      <Table rowKey={'Id'} columns={columns} dataSource={data?.Items} loading={isLoading} />
    </Flex>
  );
};
