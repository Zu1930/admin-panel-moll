import { Flex, Table } from 'antd';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

import { getKinoparkSubscriptions } from '@entities/user/api/user-api';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import { DatePicker } from '@shared/ui/date-picker';
import { DeleteSubscribeButton } from '@features/users/delete-subscription-button';
// import { SearchInput } from '@shared/ui/search-input';

const columns = [
  {
    title: 'Id',
    dataIndex: 'Id',
    key: 'Id',
  },
  {
    title: 'Email',
    dataIndex: 'Email',
    key: 'Email',
  },
  {
    title: 'Create Date',
    dataIndex: 'CreateDate',
    key: 'CreateDate',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    // @ts-ignore
    sorter: (a, b) => dayjs(a.CreateDate).valueOf() - dayjs(b.CreateDate).valueOf(),
    sortDirections: ['descend', 'ascend'],
  },
  {
    title: 'Actions',
    dataIndex: 'Action',
    key: 'Action',

    // @ts-ignore
    render: (str, obj) => <DeleteSubscribeButton id={obj.Id} />,
  },
];

export const KinoparkSubcribers = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();

  const { data, isLoading } = useQuery({
    queryKey: ['kinopark-subscription'],
    queryFn: () => getKinoparkSubscriptions(),
  });

  useEffect(() => {
    setTitle('KinoPark Subscription');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  return (
    <Flex vertical>
      <Flex gap="middle">
        <Flex
          style={{ width: '100%', marginBottom: '16px', marginTop: '16px' }}
          justify="space-between"
        >
          {/* <SearchInput placeholder="Search by mail" /> */}
          <DatePicker />
        </Flex>
      </Flex>
      <Table
        rowKey="Id"
        loading={isLoading}
        // @ts-ignore
        columns={columns}
        dataSource={data?.Items}
        scroll={{ y: 110 * 5 }}
      />
    </Flex>
  );
};
