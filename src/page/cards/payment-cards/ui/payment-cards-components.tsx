import { FC, useEffect } from 'react';
import { Flex, Table } from 'antd';
import dayjs from 'dayjs';

import { FORMATEDDATE } from '@shared/config/formated';
// import { SearchInput } from '@shared/ui/search-input';
import { DatePicker } from '@shared/ui/date-picker';
import { useQuery } from '@tanstack/react-query';
import { getPaymentCards } from '@entities/cards/api/cards-api';
import { useHeader } from '@shared/hooks/use-header';

const columns = [
  {
    title: 'User Name',
    dataIndex: 'OwnerFullName',
  },
  {
    title: 'Card Type',
    dataIndex: 'CartType',
    key: 'CardType',
  },
  {
    title: 'Card Number',
    dataIndex: 'CardNumber',
    key: 'CardNumber',
  },
  {
    title: 'Card Id',
    dataIndex: 'CardId',
    key: 'CardId',
  },
  {
    title: 'Create Date',
    dataIndex: 'CreationDateFrom',
    key: 'CreateDate',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
  },
];

export const PaymentCards: FC = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const { data, isLoading } = useQuery({
    queryKey: ['payment-card'],
    queryFn: () => getPaymentCards(),
  });

  useEffect(() => {
    setTitle('Payment Cards');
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
          {/* <SearchInput placeholder="Search by name or last 4 number" /> */}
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
