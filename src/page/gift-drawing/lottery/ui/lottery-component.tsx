import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Flex, Table, TableProps, Tag } from 'antd';
import dayjs from 'dayjs';

import api from '@shared/services/axios';
import { SearchInput } from '@shared/ui/search-input';
import { useHeader } from '@shared/hooks/use-header';
import { FORMATEDDATE } from '@shared/config/formated';
import { LotteryDrawerRecipe } from './lottery-drawer-recipe-compoennt';
import { ViewButton } from '@shared/ui/view-button';
import { InfoUserButton } from '@features/users/info-user-button';

const DEFAULT_PAGE_SIZE = 20;

const lotteryCheckState = {
  0: 'In progress',
  1: 'Approved',
  2: 'Rejected',
  3: 'Won',
  4: 'No prize',
} as const;

type LotteryCheckStateKey = keyof typeof lotteryCheckState;
type LotteryCheckStateValue = (typeof lotteryCheckState)[LotteryCheckStateKey];

type LotteryColor = 'warning' | 'success' | 'error' | 'default';

const colorLotteryCheckState: Record<LotteryCheckStateValue, LotteryColor> = {
  [lotteryCheckState[0]]: 'warning',
  [lotteryCheckState[1]]: 'success',
  [lotteryCheckState[2]]: 'error',
  [lotteryCheckState[3]]: 'success',
  [lotteryCheckState[4]]: 'error',
} as const;

interface LotteryItem {
  UserId: string;
  Id: string;
  CheckId: string;
  UserName: string;
  CheckCount: number;
  FiscalNumber: string;
  Amount: number;
  Store: string;
  Location: string;
  CreationDate: string;
  UpdatedDate: string;
  State: LotteryCheckStateKey;
}

interface LotteryResponse {
  Items: LotteryItem[];
  TotalCount: number;
}

export const Lottery = () => {
  const [searchValue, setSearchValue] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    total: 0,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selecetedId, setSelecetedId] = useState('');

  const { setTitle, setHandleBack, setTitleHandleBack } = useHeader();

  const { data, isLoading } = useQuery<LotteryResponse>({
    queryKey: ['Lotteries', searchValue, pagination.current, pagination.pageSize],
    queryFn: async () => {
      const { data } = await api.post<{ Data: LotteryResponse }>('/MallEvent/LotteryRequests', {
        SearchPhrase: searchValue,
        Paging: {
          PageNumber: pagination.current - 1,
          ItemCount: pagination.pageSize,
        },
      });

      return data.Data;
    },
  });

  const items = data?.Items ?? [];
  const total = data?.TotalCount ?? 0;

  const onOpenDrawer = (item: LotteryItem) => {
    setSelecetedId(item.CheckId);
    setDrawerOpen((prev) => !prev);
  };

  const columns: TableProps<LotteryItem>['columns'] = [
    {
      title: 'User',
      dataIndex: 'UserName',
    },
    {
      title: 'Check Count',
      dataIndex: 'CheckCount',
      width: 80,
    },
    {
      title: 'Fiscal number',
      dataIndex: 'FiscalNumber',
    },
    {
      title: 'Amount',
      dataIndex: 'Amount',
    },
    {
      title: 'Store',
      dataIndex: 'Store',
    },
    {
      title: 'Location',
      dataIndex: 'Location',
    },
    {
      title: 'Creation Date',
      dataIndex: 'CreationDate',
      render: (date: string) => dayjs(date).format(FORMATEDDATE.DATE),
      sorter: (a, b) => dayjs(a.CreationDate).valueOf() - dayjs(b.CreationDate).valueOf(),
      width: 180,
    },
    {
      title: 'Update Date',
      dataIndex: 'UpdatedDate',
      render: (date: string) => dayjs(date).format(FORMATEDDATE.DATE),
    },
    {
      title: 'State',
      dataIndex: 'State',
      render: (state: LotteryItem['State']) => {
        const label = lotteryCheckState[state];
        const color = colorLotteryCheckState[label];

        return <Tag color={color}>{label}</Tag>;
      },
    },
    {
      title: 'Action',
      render: (_, rec) => (
        <Flex>
          <ViewButton onClick={() => onOpenDrawer(rec)} />
          <InfoUserButton userId={rec?.UserId || ''} />
        </Flex>
      ),
    },
  ];

  const handleTableChange: TableProps<LotteryItem>['onChange'] = (pager) => {
    setPagination((prev) => ({
      ...prev,
      current: pager.current ?? 1,
      pageSize: pager.pageSize ?? prev.pageSize,
    }));
  };

  const onSearch = (value: string) => {
    setSearchValue(value || null);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleClose = () => {
    setDrawerOpen((prev) => !prev);
  };

  useEffect(() => {
    setPagination((prev) => (total !== prev.total ? { ...prev, total } : prev));
  }, [total]);

  useEffect(() => {
    setTitle('Lottery');
    setHandleBack(() => {});
    setTitleHandleBack('');
  }, [setTitle, setHandleBack, setTitleHandleBack]);

  return (
    <Flex vertical>
      {selecetedId && (
        <LotteryDrawerRecipe checkId={selecetedId} open={drawerOpen} onClose={handleClose} />
      )}
      <Flex style={{ marginTop: 16, marginBottom: 16 }}>
        <SearchInput placeholder="Search by fiscal, phone" onSearch={onSearch} />
      </Flex>
      <Table<LotteryItem>
        columns={columns}
        dataSource={items}
        rowKey="Id"
        loading={isLoading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
        }}
        onChange={handleTableChange}
      />
    </Flex>
  );
};
