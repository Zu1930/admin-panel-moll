import { useEffect, useState } from 'react';
import { Flex, Table, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';

import { Button } from '@shared/ui/button';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';

import pencil from '../../../../../public/svg/pencil-create.svg';
import { useNavigate } from 'react-router';
import { Routes } from '@app/providers/router/route.config';
import { FilterShopDrawer, FilterShopEditDrawer } from '@widgets/filter-shop-drawer';
import { EditFilterShopButton } from '@features/shop/edit-filter-shop-button';
import { DeleteFilterButton } from '@features/shop/delete-filter-button';

export const Filter = () => {
  const { setTitle, messageApi, setTitleHandleBack, setHandleBack } = useHeader();
  const [open, setOpen] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [id, setId] = useState('');

  const navigate = useNavigate();

  const handleNavigateShopPage = () => {
    navigate(Routes.SHOPS);
  };

  useEffect(() => {
    setTitle('Filter');
    setTitleHandleBack('Shop');
    setHandleBack(() => handleNavigateShopPage);
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['filter'],
    queryFn: async () => {
      const { data } = await api.post('/Shop/GetShopFilters', {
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

  const handleNavigateCategoryPage = () => {
    navigate(Routes.CATEGORY);
  };

  const columns = [
    {
      title: 'Id',
      dataIndex: 'Id',
    },
    {
      title: 'Order Id',
      dataIndex: 'OrderId',
    },
    {
      title: 'Shop Category Name',
      dataIndex: 'ShopCategoryName',
    },
    {
      title: 'Name',
      dataIndex: 'Name',
      render: (name: { en: string }) => name.en,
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
      render: (_: string, obj: { Id: string }) => (
        <>
          <EditFilterShopButton
            // @ts-ignore
            onClick={() => {
              setOpenEdit(true);
              setId(obj.Id);
            }}
          />
          <DeleteFilterButton filterId={obj.Id} />
        </>
      ),
    },
  ];

  return (
    <Flex vertical>
      {open && <FilterShopDrawer open={open} onClose={() => setOpen(false)} />}
      {openEdit && (
        <FilterShopEditDrawer open={openEdit} onClose={() => setOpenEdit(false)} filterId={id} />
      )}
      <Flex justify="space-between" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <Flex gap="small">
          <Button colorType="secondary" title="Category" onClick={handleNavigateCategoryPage} />
          <Button title="Filter" />
        </Flex>
        <Button icon={<img src={pencil} />} title="Create" onClick={() => setOpen(true)} />
      </Flex>
      <Table rowKey={'Id'} columns={columns} dataSource={data} loading={isLoading} />
    </Flex>
  );
};
