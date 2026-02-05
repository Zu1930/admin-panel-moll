import { messagingApi } from '@entities/messaging/messaging-api';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import { useQuery } from '@tanstack/react-query';
import { DatePicker, Flex, Table, Tag } from 'antd';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import calendar from '../../../../public/svg/calendar.svg';
import styles from './individual-pushes-component.module.css';

const StateType = {
  1: 'Pending',
  2: 'Confirmed',
  3: 'Rejected',
} as const;

const TagColor = {
  1: 'gold',
  2: 'success',
  3: 'error',
} as const;

const columns = [
  {
    title: 'ID',
    dataIndex: 'Id',
    key: 'Id',
  },

  {
    title: 'Device ID',
    dataIndex: 'DeviceId',
    key: 'Device ID',
  },
  {
    title: 'State',
    dataIndex: 'State',
    key: 'State',
    render: (text: keyof typeof StateType) => (
      <Tag style={{ fontFamily: 'Poppins' }} color={TagColor[text]}>
        {StateType[text]}
      </Tag>
    ),
  },
  {
    title: 'Creation Date',
    dataIndex: 'CreationDate',
    key: 'Creation Date',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    // @ts-ignore
    sorter: (a, b) => dayjs(a.CreationDate).valueOf() - dayjs(b.CreationDate).valueOf(),
    sortDirections: ['descend', 'ascend'],
  },
  {
    title: 'Last Update Date',
    dataIndex: 'LastUpdateDate',
    key: 'Last Update Date',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    // @ts-ignore
    sorter: (a, b) => dayjs(a.LastUpdateDate).valueOf() - dayjs(b.LastUpdateDate).valueOf(),
    sortDirections: ['descend', 'ascend'],
  },
  {
    title: 'Title',
    dataIndex: 'Title',
    key: 'Title',
    render: (titlte: { en: string }) => titlte.en,
  },
  {
    title: 'Message',
    dataIndex: 'Message',
    key: 'Message',
    render: (titlte: { en: string }) => titlte.en,
  },
  {
    title: 'FeedbackID',
    dataIndex: 'FeedbackId',
    key: 'Feedback ID',
  },
  {
    title: 'Type',
    dataIndex: 'Type',
    key: 'Type',
  },
];

export const IndividualPushes = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();

  const {
    data: notifications,
    refetch,
    isLoading,
  } = useQuery({
    queryKey: ['individual-pushes-feedbacks'],
    queryFn: messagingApi.getDeviceNotification,
    enabled: false,
  });

  useEffect(() => {
    setTitle('Individual Pushes');
    setTitleHandleBack('');
    setHandleBack(() => {});
    refetch();
  }, []);
  return (
    <Flex vertical style={{ width: '100%' }}>
      <div className={styles.header}>
        <DatePicker
          style={{ width: '255px', height: '40px' }}
          placeholder="Event Date"
          suffixIcon={<img src={calendar} />}
        />
      </div>
      <Table
        // @ts-ignore
        dataSource={notifications?.Data?.Items}
        // @ts-ignore
        columns={columns}
        rowKey="Id"
        scroll={{ y: 110 * 5 }}
        loading={isLoading}
      />
    </Flex>
  );
};
