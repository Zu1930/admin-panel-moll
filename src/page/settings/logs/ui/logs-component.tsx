import { ViewAdminButton } from '@features/admins/view-admin-logs';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { DatePicker } from '@shared/ui/date-picker';
import { useQuery } from '@tanstack/react-query';
import { DatePickerProps, Flex, Segmented, Table } from 'antd';
import { RangePickerProps } from 'antd/es/date-picker';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { useEffect, useMemo, useState } from 'react';
import { Drawer } from '@shared/ui/drawer';
import { LogDetails } from './log-details-component';

dayjs.extend(utc);
dayjs.extend(timezone);

const ApiTabs = {
  'Terminal Logs': '/Log/GetLogs',
  'All Logs': '/Log/GetLogs',
  'Payment Logs': '/Log/GetPaymentLogs',
  MailChimp: '/MailChimp/BatchStateLogs',
} as const;

type TabKey = keyof typeof ApiTabs;

interface Filter {
  Id?: string | null;
  Code?: string | null;
  StartDate?: string | null;
  EndDate?: string | null;
  Level?: string | null;
  Logger?: string | null;
  LogLevel?: string | null;
  SystemType?: string | null;
  AppType?: number | null;
  Paging: {
    PageNumber: number;
    ItemCount: number;
  };
}

type Row = {
  Id: string;
  Date?: string;
  Level?: string;
  Logger?: string;
  Source?: string;
};

export const Logs = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const [tab, setTab] = useState<TabKey>('All Logs');
  const [apiPath, setApiPath] = useState<(typeof ApiTabs)[TabKey]>(ApiTabs['All Logs']);

  const [filter, setFilter] = useState<Filter>({
    Paging: { PageNumber: 0, ItemCount: 50 },
  });

  // drawer state
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    setTitle('Logs');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  // список
  const { data, isLoading } = useQuery({
    queryKey: ['logs', apiPath, tab, filter],
    queryFn: async () => {
      const payload =
        tab === 'MailChimp'
          ? {
              Filter: {
                Id: filter.Id ?? null,
                Code: filter.Code ?? null,
                CreationDateFrom: filter.StartDate ?? null,
                CreationDateTo: filter.EndDate ?? null,
                Paging: {
                  PageNumber: filter.Paging.PageNumber ?? 0,
                  ItemCount: 20,
                },
              },
            }
          : filter;

      const { data } = await api.post(apiPath, payload);
      return data.Data;
    },
  });

  // details: POST /api/Log/GeLogDetails { Id, AppType?:3 }
  const detailsPayload = useMemo(() => {
    if (!selectedId) return null;
    const base: Record<string, any> = { Id: selectedId };
    if (tab === 'Terminal Logs') base.AppType = 3;
    return base;
  }, [selectedId, tab]);

  const { data: details } = useQuery({
    queryKey: ['log-details', selectedId, tab],
    enabled: !!selectedId, // запрос после выбора
    queryFn: async () => {
      const { data } = await api.post('/Log/GeLogDetails', detailsPayload);
      return data.Data;
    },
  });

  // открытие дровера
  const handleOpenDetails = (id: string) => {
    setSelectedId(id);
    setOpen(true);
  };

  const handleCloseDetails = () => {
    setOpen(false);
    setSelectedId(null);
  };

  const columns = [
    { title: 'ID', dataIndex: 'Id', key: 'Id', width: 86 },
    {
      title: 'Date',
      dataIndex: 'Date',
      key: 'Date',
      width: 140,
      render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
      sorter: (a: Row, b: Row) => {
        if (!a.Date && !b.Date) return 0;
        if (!a.Date) return 1;
        if (!b.Date) return -1;
        return dayjs(a.Date).valueOf() - dayjs(b.Date).valueOf();
      },
    },
    {
      title: 'Level',
      dataIndex: 'Level',
      key: 'Level',
      width: 110,
      filters: [
        { text: 'Info', value: 'Info' },
        { text: 'Error', value: 'Error' },
      ],
      // @ts-ignore
      onFilter: (value, record) => record.Level?.indexOf(value as string) === 0,
    },
    { title: 'Logger', dataIndex: 'Logger', key: 'Logger', width: 400, ellipsis: true },
    {
      title: 'Source',
      dataIndex: 'Source',
      key: 'Source',
      width: 140,
      ellipsis: true,
      sorter: (a: Row, b: Row) => {
        if (!a.Source && !b.Source) return 0;
        if (!a.Source) return 1;
        if (!b.Source) return -1;
        return a.Source.localeCompare(b.Source);
      },
    },
    {
      title: 'Actions',
      key: 'Actions',
      fixed: 'right' as const,
      width: 120,
      render: (_: any, record: Row) => (
        // @ts-ignore
        <ViewAdminButton onClick={() => handleOpenDetails(record.Id)} />
      ),
    },
  ];

  const onChange = (value: DatePickerProps['value'] | RangePickerProps['value']) => {
    const [dateFrom, dateTo] = Array.isArray(value) ? value : [];
    setFilter((prev) => ({
      ...prev,
      StartDate: dateFrom ? dayjs(dateFrom).tz('Asia/Yerevan').toISOString() : null,
      EndDate: dateTo ? dayjs(dateTo).tz('Asia/Yerevan').toISOString() : null,
      Paging: { ...prev.Paging, PageNumber: 0 },
    }));
  };

  const handleSegmentedChange = (value: TabKey) => {
    setTab(value);
    setApiPath(ApiTabs[value]);
    setFilter((prev) => {
      const base: Filter = {
        ...prev,
        Paging: { PageNumber: 0, ItemCount: value === 'MailChimp' ? 20 : 50 },
      };
      if (value === 'Terminal Logs') return { ...base, AppType: 3 };
      return { ...base, AppType: null };
    });
  };

  return (
    <Flex style={{ width: '100%', marginBottom: 16, marginTop: 16 }} vertical>
      <Flex gap="small" justify="space-between" style={{ marginBottom: 16 }}>
        <Flex gap="small">
          <Segmented
            size="large"
            options={['All Logs', 'Terminal Logs', 'Payment Logs', 'MailChimp']}
            value={tab}
            onChange={(v) => handleSegmentedChange(v as TabKey)}
          />
        </Flex>
        <Flex gap="small">
          <DatePicker onChange={onChange} />
        </Flex>
      </Flex>

      <Drawer
        title="Log Details"
        open={open}
        onClose={handleCloseDetails}
        // @ts-ignore
        width={720}
        destroyOnClose
      >
        <LogDetails data={details} />
      </Drawer>

      <Table<Row>
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        rowKey="Id"
        columns={columns}
        loading={isLoading}
        dataSource={data?.Items}
        scroll={{ y: 110 * 5 }}
        onRow={(record) => ({
          onDoubleClick: () => handleOpenDetails(record.Id), // доп. способ открыть
        })}
      />
    </Flex>
  );
};
