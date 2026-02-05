import { Button } from '@shared/ui/button';
import { SearchInput } from '@shared/ui/search-input';
import { Flex, Table } from 'antd';

export const KPGiftCard = () => {
  const columns = [
    {
      title: 'Title',
      dataIndex: 'Title',
    },
    {
      title: 'State',
      dataIndex: 'State',
    },
    {
      title: 'Order Id',
      dataIndex: 'OrderId',
    },
    {
      title: 'Created Date',
      dataIndex: 'CreatedDate',
    },
    {
      title: 'Modified Date',
      dataIndex: 'ModifiedDate',
    },
    {
      title: 'Order Count',
      dataIndex: 'OrderCount',
    },
    {
      title: 'Action',
    },
  ];

  return (
    <Flex vertical>
      <Flex justify="space-between">
        <SearchInput placeholder="Search by Id, title" onSearch={() => {}} />
        <Button title="Create" />
      </Flex>
      <Table columns={columns} />
    </Flex>
  );
};
