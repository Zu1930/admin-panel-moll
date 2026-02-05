import { FC, useEffect } from 'react';
import { Flex, Table, Tag } from 'antd';
import type { TableProps } from 'antd';
import dayjs from 'dayjs';
import { useQuery } from '@tanstack/react-query';

import { FORMATEDDATE } from '@shared/config/formated';
// import { SearchInput } from '@shared/ui/search-input';
import { DatePicker } from '@shared/ui/date-picker';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';

type KidCardItem = {
  Id: string | number;
  UserName?: string;
  CardId?: string | number;
  CardNumber?: string;
  CardType?: string | number;
  BalanceAmount?: number;
  BonusAmount?: number;
  CreationDate?: string;
  IsArchived?: boolean;
};

const columns: TableProps<KidCardItem>['columns'] = [
  {
    title: 'User Name',
    dataIndex: 'UserName',
    key: 'UserName',
  },
  {
    title: 'Card Id',
    dataIndex: 'CardId',
    key: 'CardId',
  },
  {
    title: 'Card Type',
    dataIndex: 'CardType',
    key: 'CardType',
    sorter: (a, b) => {
      const aValue = a?.CardType;
      const bValue = b?.CardType;

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return aValue - bValue;
      }

      return (aValue ?? '').toString().localeCompare((bValue ?? '').toString());
    },
  },
  {
    title: 'Card Number',
    dataIndex: 'CardNumber',
    key: 'CardNumber',
  },
  {
    title: 'Balance Amount',
    dataIndex: 'BalanceAmount',
    key: 'BalaneAmount',
  },
  {
    title: 'Bonus Amount',
    dataIndex: 'BonusAmount',
    key: 'BonusAmount',
  },
  {
    title: 'Create Date',
    dataIndex: 'CreationDate',
    key: 'CreationDate',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    sorter: (a, b) => {
      const aValue = a?.CreationDate ? dayjs(a.CreationDate).valueOf() : 0;
      const bValue = b?.CreationDate ? dayjs(b.CreationDate).valueOf() : 0;

      return aValue - bValue;
    },
  },
  {
    title: 'Satus',
    dataIndex: 'IsArchived',
    render: (status: boolean) => (
      <Tag color={status ? 'success' : 'error'}>{status ? 'Active' : 'Inactive'}</Tag>
    ),
  },
];

export const KidCards: FC = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const { data, isLoading } = useQuery({
    queryKey: ['kid-card'],
    queryFn: async () => {
      const { data } = await api.post('/User/GetKidCards', {
        Filter: {
          CardType: 4,
          Paging: {
            PageNumber: 0,
            ItemCount: 200,
          },
        },
      });

      return data.Data;
    },
  });

  useEffect(() => {
    setTitle('Kid card');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  return (
    <Flex vertical>
      <Flex gap="middle">
        <Flex
          style={{ width: '100%', marginBottom: '16px', marginTop: '16px' }}
          justify="space-between"
          align="center"
        >
          {/* <SearchInput placeholder="Search by name, card number" /> */}
          <DatePicker />
        </Flex>
      </Flex>
      <Table
        rowKey="Id"
        loading={isLoading}
        columns={columns}
        dataSource={data?.Items}
        scroll={{ y: 110 * 5 }}
      />
    </Flex>
  );
};
