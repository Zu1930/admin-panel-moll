import { FC, useEffect } from 'react';
import { Flex, Table } from 'antd';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';

import { Routes } from '@app/providers/router/route.config';
import { getLoyaltyRewards } from '@entities/loyalty-rewards/api/loyalty-rewards-api';
import { EditLoyaltyRewardsButton } from '@features/loyalty-rewards/edit-loyalty-rewards-button';
import { useHeader } from '@shared/hooks/use-header';
import { Button } from '@shared/ui/button';

import pencil from '../../../../../public/svg/pencil-create.svg';

interface LoyaltyRewardRecord {
  Id: string;
  ServiceId: string;
  IsActive: boolean;
  Point: number;
  Name: { en: string };
  Description: { en: string };
}

const colums = [
  {
    title: 'ID',
    dataIndex: 'Id',
    key: 'Id',
  },
  {
    title: 'Service ID',
    dataIndex: 'ServiceId',
    key: 'ServiceId',
  },
  {
    title: 'Is Active',
    dataIndex: 'IsActive',
    key: 'IsActive',
    render: (text: boolean) => text.toString(),
    sorter: (a: LoyaltyRewardRecord, b: LoyaltyRewardRecord) => {
      if (a.IsActive === b.IsActive) return 0;
      return a.IsActive ? 1 : -1;
    },
  },
  {
    title: 'Point',
    dataIndex: 'Point',
    key: 'Point',
  },
  {
    title: 'Name',
    dataIndex: 'Name',
    key: 'Name',
    render: (text: { en: string }) => text.en,
    sorter: (a: LoyaltyRewardRecord, b: LoyaltyRewardRecord) => {
      return a.Name.en.localeCompare(b.Name.en);
    },
  },
  {
    title: 'Description',
    dataIndex: 'Description',
    key: 'Description',
    render: (text: { en: string }) => text.en,
  },
  {
    title: 'Actions',
    dataIndex: 'Actions',
    key: 'Actions',
    render: (_: string, record: LoyaltyRewardRecord) => (
      <EditLoyaltyRewardsButton loyaltyRewardsId={record.Id} />
    ),
  },
];

export const LoyaltyRewards: FC = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['loyalty-rewards'],
    queryFn: () => getLoyaltyRewards(),
  });

  useEffect(() => {
    setTitle('Loyalty Rewards');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  return (
    <Flex gap="middle" vertical>
      <Flex style={{ marginTop: '16px', marginBottom: '16px' }} justify="end">
        <Button
          icon={<img src={pencil} />}
          title="Create"
          onClick={() => navigate(Routes.CREATE_LOYALTY_REWARDS)}
        />
      </Flex>
      <Table
        rowKey="Id"
        style={{ width: '100%' }}
        columns={colums}
        loading={isLoading}
        dataSource={data?.Items}
        scroll={{ y: 110 * 5 }}
      />
    </Flex>
  );
};
