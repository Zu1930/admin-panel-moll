import { useEffect, useState } from 'react';
import { Flex, Segmented, Table, TableColumnsType, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { DatePicker } from '@shared/ui/date-picker';

import pencil from '../../../../../public/svg/pencil-create.svg';
import { useNavigate } from 'react-router';
import { Routes } from '@app/providers/router/route.config';
import { EditApplicationBannersButton } from '@features/banners/edit-appliaction-banners-button';
import { DeleteApplicationBannersButton } from '@features/banners/delete-application-banners-button';
import { EditTerminalBannersButton } from '@features/banners/edit-terminal-banner-button';
import { EditEventtimelieBannerButton } from '@features/banners/edit-event-timeline-button';
import { DeleteEventTimelineButton } from '@features/banners/delete-event-timeline-button';

const ApiTabs = {
  Application: '/HomePage/GetBanners',
  Terminal: '/TerminalBanners/Get',
  'Events Timeline': '/MallEvent/Events',
} as const;

const ApplicationTypes = {
  1: 'Home Page',
  2: 'Information',
  3: 'KinoPark WebSite',
  4: 'Shop Banner',
  5: 'Store Landing',
} as const;

const colums = (tabs: string): TableColumnsType => {
  if (tabs === ApiTabs.Terminal) {
    return [
      {
        title: 'Description',
        dataIndex: 'Description',
        key: 'Description',
        // @ts-ignore
        render: (str: string, obj: { Description: { en: string } }) => obj.Description.en,
      },
      {
        title: 'Modified date',
        dataIndex: 'ModifiedDate',
        key: 'ModifiedDate',
        render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
        sorter: (a, b) => dayjs(a.ModifiedDate).valueOf() - dayjs(b.ModifiedDate).valueOf(),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'Actions',
        dataIndex: 'Actions',
        key: 'Actions',
        width: 90,
        // @ts-ignore
        render: (string, obj) => (
          <>
            <EditTerminalBannersButton bannerId={obj.Id} />
          </>
        ),
      },
    ];
  }

  if (tabs === ApiTabs['Events Timeline']) {
    return [
      {
        title: 'Title',
        dataIndex: 'Title',
        key: 'Title',
        // @ts-ignore
        render: (str: string, obj: { Title: { en: string } }) => obj.Title.en,
      },
      {
        title: 'Location',
        dataIndex: 'Location',
        key: 'Location',
        // @ts-ignore
        render: (str: string, obj: { Location: { en: string } }) => obj.Location.en,
      },
      {
        title: 'Start date',
        dataIndex: 'StartDate',
        key: 'StartDate',
        render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
        sorter: (a, b) => dayjs(a.StartDate).valueOf() - dayjs(b.StartDate).valueOf(),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'End date',
        dataIndex: 'EndDate',
        key: 'EndDate',
        render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
        sorter: (a, b) => dayjs(a.EndDate).valueOf() - dayjs(b.EndDate).valueOf(),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'Created date',
        dataIndex: 'CreatedDate',
        key: 'CreatedDate',
        render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
        sorter: (a, b) => dayjs(a.CreatedDate).valueOf() - dayjs(b.CreatedDate).valueOf(),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'Top event',
        dataIndex: 'IsTopEvent',
        key: 'IsTopEvent',
        width: 90,
        render: (text: boolean) => (
          <Tag color={text ? 'blue' : 'error'}>{text ? 'Top' : 'Down'}</Tag>
        ),
      },
      {
        title: 'State',
        dataIndex: 'State',
        key: 'State',
        width: 90,
        render: (text: number) => (
          <Tag color={text === 1 ? 'success' : 'error'}>{text === 1 ? 'Active' : 'Inactive'}</Tag>
        ),
        // @ts-ignore
        sorter: (a: Row, b: Row) => (a.State ?? 0) - (b.State ?? 0),
        sortDirections: ['ascend', 'descend'],
      },
      {
        title: 'Actions',
        dataIndex: 'Actions',
        key: 'Actions',
        width: 140,
        // @ts-ignore
        render: (string, obj) => (
          <>
            <EditEventtimelieBannerButton bannerId={obj.Id} />
            <DeleteEventTimelineButton bannerId={obj.Id} />
          </>
        ),
      },
    ];
  }
  return [
    {
      title: 'Name',
      dataIndex: 'Name',
      key: 'Name',
      // @ts-ignore
      render: (str: string, obj: { Name: { en: string } }) => obj.Name.en,
    },
    {
      title: 'Title',
      dataIndex: 'Title',
      key: 'Title',
      // @ts-ignore
      render: (str: string, obj: { Title: { en: string } }) => obj.Title.en,
    },
    {
      title: 'Type',
      dataIndex: 'Type',
      key: 'Type',
      render: (type: keyof typeof ApplicationTypes) => ApplicationTypes[type],
    },
    {
      title: 'Order Id',
      dataIndex: 'OrderId',
      key: 'OrderId',
      width: 90,
    },
    {
      title: 'Created date',
      dataIndex: 'CreatedDate',
      key: 'CreatedDate',
      render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
      sorter: (a, b) => dayjs(a.CreatedDate).valueOf() - dayjs(b.CreatedDate).valueOf(),
      sortDirections: ['descend', 'ascend'],
    },
    {
      title: 'State',
      dataIndex: 'State',
      key: 'State',
      width: 90,
      render: (text: number) => (
        <Tag color={text === 1 ? 'success' : 'error'}>{text === 1 ? 'Active' : 'Inactive'}</Tag>
      ),
      // @ts-ignore
      sorter: (a: Row, b: Row) => (a.State ?? 0) - (b.State ?? 0),
      sortDirections: ['ascend', 'descend'],
    },
    {
      title: 'Actions',
      dataIndex: 'Actions',
      key: 'Actions',
      width: 140,
      // @ts-ignore
      render: (string, obj) => (
        <>
          <EditApplicationBannersButton bannerId={obj.Id} />
          <DeleteApplicationBannersButton bannerId={obj.Id} />
        </>
      ),
    },
  ];
};

export const Banners = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const [filter] = useState({ Paging: { PageNumber: 0, ItemCount: 1000 } });
  const navigate = useNavigate();

  const [apiPath, setApiPath] = useState<(typeof ApiTabs)[keyof typeof ApiTabs]>(
    ApiTabs['Application'],
  );

  useEffect(() => {
    setTitle('Application Banners');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['banners', apiPath],
    queryFn: async () => {
      const { data } = await api.post(apiPath, filter);
      return data.Data;
    },
  });

  const handleSegmentedChange = (value: keyof typeof ApiTabs) => {
    setApiPath(ApiTabs[value]);
  };

  return (
    <Flex style={{ width: '100%' }} vertical>
      <Flex gap="small" justify="space-between" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <Flex gap="small">
          <Segmented
            size="large"
            options={['Application', 'Terminal', 'Events Timeline']}
            onChange={handleSegmentedChange}
          />
        </Flex>
        <Flex gap="small">
          {apiPath !== ApiTabs.Terminal && (
            <>
              <DatePicker />
              {apiPath === ApiTabs.Application ? (
                <Button
                  icon={<img src={pencil} />}
                  title="Create"
                  onClick={() => navigate(Routes.CREATE_BANNERS)}
                />
              ) : (
                <Button
                  icon={<img src={pencil} />}
                  title="Create"
                  onClick={() => navigate(Routes.CREATE_EVENT_TIMELINE_BANNERS)}
                />
              )}
            </>
          )}
        </Flex>
      </Flex>
      <Table
        rowKey="Id"
        style={{ width: '100%' }}
        columns={colums(apiPath)}
        loading={isLoading}
        dataSource={data?.Items}
        scroll={{ y: 110 * 5 }}
      />
    </Flex>
  );
};
