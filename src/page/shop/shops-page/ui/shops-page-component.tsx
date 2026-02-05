import { useEffect, useMemo, useRef, useState } from 'react';
import { Flex, Table, Tag, Badge } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import api from '@shared/services/axios';
import { useHeader } from '@shared/hooks/use-header';
import { Button } from '@shared/ui/button';
import pencil from '../../../../../public/svg/pencil-create.svg';

import { Routes } from '@app/providers/router/route.config';
import { InfoShopUsersButton } from '@features/shop/info-shop-users-button';
import { EditShopButton } from '@features/shop/edit-shop-button';

import { FilterPanel } from '@widgets/filter-panel/ui/filter-panel-component';
import { FilterButton } from '@shared/ui/filter-button';
import { DeleteShopButton } from '@features/shop/delete-shop-button';
import { SearchInput } from '@shared/ui/search-input';

/* ================= columns ================= */
const columns = [
  {
    title: 'Shop Name',
    dataIndex: 'FullName',
    render: (name: { en: string }) => name.en,
  },
  {
    title: 'Order Id',
    dataIndex: 'OrderId',
  },
  {
    title: 'Status',
    dataIndex: 'State',
    render: (status: string) => (
      <Tag color={status === 'Active' ? 'success' : 'error'}>{status}</Tag>
    ),
  },
  {
    title: 'Subscribe User Count',
    dataIndex: 'SubscribedUserCount',
  },
  {
    title: 'Has Sale',
    dataIndex: 'HasSale',
    render: (isSale: boolean) => (
      <Tag color={isSale ? 'success' : 'error'}>{isSale ? 'Yes' : 'No'}</Tag>
    ),
  },
  {
    title: 'Actions',
    dataIndex: 'Actions',
    render: (_: string, shop: { Id: string }) => (
      <>
        <InfoShopUsersButton shopId={shop.Id} />
        <EditShopButton shopId={shop.Id} />
        {/* @ts-ignore */}
        {shop.ShopCategoryPreviewId && (
          // @ts-ignore
          <DeleteShopButton Id={shop.Id} PartnerId={shop.ShopCategoryPreviewId} />
        )}
      </>
    ),
  },
];

/* ================= helpers ================= */
const isFilled = (v: any) => v !== null && v !== undefined && v !== '';
const compactObject = <T extends Record<string, any>>(obj: T): T =>
  Object.keys(obj).reduce((acc, k) => {
    const v = obj[k as keyof T];
    if (isFilled(v)) (acc as any)[k] = v;
    return acc;
  }, {} as T);

/* ================= filter fields for panel ================= */
type ShopFilterKeys = 'State' | 'HasSale' | 'OrderId ';

const filterFields = [
  {
    type: 'select',
    name: 'State' as const,
    label: 'Status',
    options: [
      { label: 'Active', value: 'Active' },
      { label: 'Removed', value: 'Removed' },
    ],
  },
  {
    type: 'select',
    name: 'HasSale' as const,
    label: 'Has Sale',
    options: [
      { label: 'Yes', value: true },
      { label: 'No', value: false },
    ],
  },
];

export const Shops = () => {
  const { setTitle, messageApi } = useHeader();
  const navigate = useNavigate();

  useEffect(() => {
    setTitle('Shops');
  }, [setTitle]);

  // фильтры для API
  const [filters, setFilters] = useState<Partial<Record<ShopFilterKeys, any>>>({});

  // UI: панель + якорь
  const [isFiltersOpen, setFiltersOpen] = useState(false);
  const tableWrapRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['shops', compactObject(filters)],
    queryFn: async () => {
      const { data } = await api.post('/Shop/GetShops', {
        Filter: {
          ...compactObject(filters),
          Paging: { PageNumber: 0, ItemCount: 250 },
        },
      });
      if (data.HasError) messageApi.error(data.Message);
      return data.Data;
    },
  });

  const onHandleNavigateCreatePage = () => navigate(Routes.CREATE_SHOPS);
  const onHandleNavigateFilterPage = () => navigate(Routes.FILTER);
  const onHandleNavigateCategoryPage = () => navigate(Routes.CATEGORY);

  // счётчик активных
  const activeFiltersCount = useMemo(
    () => Object.values(filters).filter(isFilled).length,
    [filters],
  );

  const handleSearch = (val: string) => {
    setFilters((prev) => ({ ...prev, Name: val }));
  };

  return (
    <Flex vertical>
      <Flex justify="space-between" align="center">
        <Flex gap="small" align="center" style={{ marginBottom: '16px', marginTop: '16px' }}>
          <Button colorType="secondary" title="Filter" onClick={onHandleNavigateFilterPage} />
          <Button colorType="secondary" title="Category" onClick={onHandleNavigateCategoryPage} />
          <SearchInput onSearch={handleSearch} placeholder="Search by name" />
          <Badge count={activeFiltersCount} offset={[8, -2]}>
            <FilterButton open={isFiltersOpen} onClick={() => setFiltersOpen((v) => !v)} />
          </Badge>
        </Flex>

        <Button icon={<img src={pencil} />} title="Create" onClick={onHandleNavigateCreatePage} />
      </Flex>

      <div ref={tableWrapRef} style={{ position: 'relative' }}>
        <Table rowKey={'Id'} columns={columns} dataSource={data?.Items} loading={isLoading} />

        {/* Панель фильтров поверх таблицы */}
        <FilterPanel<ShopFilterKeys>
          open={isFiltersOpen}
          onClose={() => setFiltersOpen(false)}
          // @ts-ignore
          anchorRef={tableWrapRef}
          values={filters}
          // @ts-ignore
          fields={filterFields}
          onApply={(next) => {
            setFilters((prev) => ({ ...prev, ...compactObject(next) }));
            setFiltersOpen(false);
          }}
          onReset={() => setFilters({})}
          zIndex={2000}
        />
      </div>
    </Flex>
  );
};
