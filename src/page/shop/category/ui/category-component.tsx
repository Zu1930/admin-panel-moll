import { useEffect } from 'react';
import { Flex, Table } from 'antd';
import { useQuery } from '@tanstack/react-query';

import { Button } from '@shared/ui/button';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';

import pencil from '../../../../../public/svg/pencil-create.svg';
import { useNavigate } from 'react-router';
import { Routes } from '@app/providers/router/route.config';

const columns = [
  {
    title: 'Id',
    dataIndex: 'Id',
  },
  {
    title: 'Title',
    dataIndex: 'Title',
    render: (title: { en: string }) => title.en,
  },
  {
    title: 'State',
    dataIndex: 'State',
  },

  {
    title: 'Total count',
    dataIndex: 'TotalCount',
  },
  {
    title: 'Actions',
    dataIndex: 'Actions',
  },
];

export const Category = () => {
  const { setTitle, messageApi, setTitleHandleBack, setHandleBack } = useHeader();

  const navigate = useNavigate();

  const handleNavigateShopPage = () => {
    navigate(Routes.SHOPS);
  };

  useEffect(() => {
    setTitle('Category');
    setTitleHandleBack('Shop');
    setHandleBack(() => handleNavigateShopPage);
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['category'],
    queryFn: async () => {
      const { data } = await api.post('/Shop/GetShopCategories', {
        Filter: {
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

  const handleNavigateFilterPage = () => {
    navigate(Routes.FILTER);
  };

  return (
    <Flex vertical gap="small">
      <Flex justify="space-between" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <Flex gap="small">
          <Button title="Category" />
          <Button colorType="secondary" title="Filter" onClick={handleNavigateFilterPage} />
        </Flex>
        <Button icon={<img src={pencil} />} title="Create" />
      </Flex>
      <Table rowKey={'Id'} columns={columns} dataSource={data} loading={isLoading} />
    </Flex>
  );
};
