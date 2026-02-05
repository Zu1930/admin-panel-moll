import { FC, useEffect } from 'react';
import { Flex, Table } from 'antd';
import type { TableProps } from 'antd';
import dayjs from 'dayjs';

import { FORMATEDDATE } from '@shared/config/formated';
// import { SearchInput } from '@shared/ui/search-input';
import { DatePicker } from '@shared/ui/date-picker';
import { useQuery } from '@tanstack/react-query';
import { getBonusCards } from '@entities/cards/api/cards-api';
import { useHeader } from '@shared/hooks/use-header';

type BonusCardItem = {
  OwnerFullName?: string;
  CardId?: string | number;
  CardNumber?: string;
  Balance?: number;
  CreationDateFrom?: string;
  DeliveryStatus?: string;
};

const columns: TableProps<BonusCardItem>['columns'] = [
  {
    title: 'User Name',
    dataIndex: 'OwnerFullName',
  },
  {
    title: 'Card Id',
    dataIndex: 'CardId',
    key: 'CardId',
  },
  {
    title: 'Card Number',
    dataIndex: 'CardNumber',
    key: 'CardNumber',
  },
  {
    title: 'Balance',
    dataIndex: 'Balance',
    key: 'Balance',
  },
  {
    title: 'Create Date',
    dataIndex: 'CreationDateFrom',
    key: 'CreateDate',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    sorter: (a, b) => {
      const aValue = a?.CreationDateFrom ? dayjs(a.CreationDateFrom).valueOf() : 0;
      const bValue = b?.CreationDateFrom ? dayjs(b.CreationDateFrom).valueOf() : 0;
      return aValue - bValue;
    },
  },
  {
    title: 'Status',
    dataIndex: 'DeliveryStatus',
    key: 'DeliveryStatus',
    sorter: (a, b) => (a?.DeliveryStatus ?? '').localeCompare(b?.DeliveryStatus ?? ''),
  },
];

export const BonusCards: FC = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const { data, isLoading } = useQuery({
    queryKey: ['bonus-card'],
    queryFn: () => getBonusCards(),
  });

  useEffect(() => {
    setTitle('Bonus card');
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
          <Flex>
            <DatePicker />
          </Flex>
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
