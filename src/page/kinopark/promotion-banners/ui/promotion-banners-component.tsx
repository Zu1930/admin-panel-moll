import { Routes } from '@app/providers/router/route.config';
import { DeleteEventButton } from '@features/delete-event-button/ui/delete-event-button';
import { EditEventButton } from '@features/edit-event-button/ui/edit-event-button';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { useQuery } from '@tanstack/react-query';
import { Flex, Table, Tag } from 'antd';
import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import pencil from '../../../../../public/svg/pencil-create.svg';
import styles from '../styles/promotion-banners.module.css';

const StateType = {
  0: 'Removed',
  1: 'Active',
  2: 'Pending',
} as const;

export const PromotionBanners = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const navigate = useNavigate();

  useEffect(() => {
    setTitle('Promotion Banners');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const handleCreateClick = () => {
    navigate(Routes.CREATE_PROMOTION_BANNERS);
  };

  const { data, isLoading } = useQuery({
    queryKey: ['promotionBanners'],
    queryFn: async () => {
      const { data } = await api.post('/KinoParkPromo/GetPromotionBanners', {
        Paging: {
          PageNumber: 0,
          ItemCount: 1000,
        },
      });

      return data.Data.Items;
    },
  });

  const columns = [
    {
      title: 'Title',
      dataIndex: 'Title',
      key: 'Title',
      render: (titlte: { en: string }) => titlte.en,
    },
    {
      title: 'Order ID',
      dataIndex: 'OrderId',
      key: 'OrderId',
    },
    {
      title: 'Created Date',
      dataIndex: 'CreatedDate',
      key: 'CreatedDate',
      // @ts-ignore
      sorter: (a, b) => dayjs(a.CreatedDate).valueOf() - dayjs(b.CreatedDate).valueOf(),
      sortDirections: ['descend', 'ascend'],
    },
    {
      title: 'State',
      dataIndex: 'State',
      key: 'State',
      render: (state: keyof typeof StateType) => (
        <Tag color={state === 0 ? 'gray' : 'success'}>{StateType[state]}</Tag>
      ),
      // @ts-ignore
      sorter: (a: Row, b: Row) => (a.State ?? 0) - (b.State ?? 0),
    },
    {
      title: 'Actions',
      dataIndex: 'aactions',
      key: 'aactions',
      render: () => (
        <Flex>
          <DeleteEventButton />
          <EditEventButton />
        </Flex>
      ),
    },
  ];

  return (
    <div>
      <div className={styles.option_container_banners}>
        <Button
          className={styles.create_banners_button}
          type="primary"
          htmlType="submit"
          onClick={handleCreateClick}
          icon={<img src={pencil} />}
          title={'Create'}
        />
      </div>
      {/* @ts-ignore */}
      <Table loading={isLoading} columns={columns} dataSource={data} rowKey="Id" />
    </div>
  );
};
