import { useEffect, useState, useRef, useLayoutEffect } from 'react';
import { DatePickerProps, Flex, Table, TableProps, Tag } from 'antd';
import type { RangePickerProps } from 'antd/es/date-picker';
import dayjs from 'dayjs';

import { getUserSessions } from '@entities/user/api/user-api';
import { InfoUserButton } from '@features/users/info-user-button';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import { DatePicker } from '@shared/ui/date-picker';
import { useQuery } from '@tanstack/react-query';

const StateType = {
  Active: 'success',
  Expired: 'purple',
} as const;

/** === динамическая высота на весь экран === */
const useAutoTableY = (ref: React.RefObject<HTMLElement>, bottomGap = 80) => {
  const [y, setY] = useState(400);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const calc = () => {
      const { top } = el.getBoundingClientRect();
      setY(Math.max(240, window.innerHeight - top - bottomGap));
    };
    calc();
    const onResize = () => calc();
    window.addEventListener('resize', onResize);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(calc);
      ro.observe(document.body);
    }
    return () => {
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
    };
  }, [ref, bottomGap]);
  return y;
};

type Row = {
  Id: string;
  UserId: string;
  Ip: string;
  State: keyof typeof StateType;
  CreatedDate: string;
  ModifiedDate: string;
  ExpireDate: string;
};

const columns: TableProps<Row>['columns'] = [
  { title: 'Id', dataIndex: 'Id', key: 'Id' },
  { title: 'User Id', dataIndex: 'UserId', key: 'UserId' },
  { title: 'IP', dataIndex: 'Ip', key: 'Ip' },
  {
    title: 'State',
    dataIndex: 'State',
    key: 'State',
    render: (state: keyof typeof StateType) => <Tag color={StateType[state]}>{state}</Tag>,
  },
  {
    title: 'Created date',
    dataIndex: 'CreatedDate',
    key: 'CreatedDate',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    sorter: (a, b) => dayjs(a.CreatedDate).valueOf() - dayjs(b.CreatedDate).valueOf(),
    sortDirections: ['ascend', 'descend'],
    defaultSortOrder: 'ascend',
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
    title: 'Expire Date',
    dataIndex: 'ExpireDate',
    key: 'ExpireDate',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    sorter: (a, b) => dayjs(a.ExpireDate).valueOf() - dayjs(b.ExpireDate).valueOf(),
    sortDirections: ['descend', 'ascend'],
  },
  {
    title: 'Actions',
    dataIndex: 'Actions',
    key: 'Actions',
    render: (_: unknown, obj: { UserId: string }) => <InfoUserButton userId={obj.UserId || ''} />,
  },
];

export const UserSessions = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const [filters, setFilters] = useState({
    Paging: { PageNumber: 0, ItemCount: 100 },
    CreationDateFrom: null as string | null,
    CreationDateTo: null as string | null,
  });

  const tableWrapRef = useRef<HTMLDivElement>(null);
  // @ts-ignore
  const tableY = useAutoTableY(tableWrapRef, 80);

  const { data, isLoading } = useQuery({
    queryKey: ['user-session', filters],
    queryFn: () => getUserSessions({ filters }),
  });

  useEffect(() => {
    setTitle('User Sessions');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, [setTitle, setTitleHandleBack, setHandleBack]);

  const onChange = (value: DatePickerProps['value'] | RangePickerProps['value']) => {
    const [dateFrom, dateTo] = Array.isArray(value) ? value : [];
    setFilters((prev) => ({
      ...prev,
      CreationDateFrom: dateFrom ? dayjs(dateFrom).toISOString() : null,
      CreationDateTo: dateTo ? dayjs(dateTo).toISOString() : null,
      Paging: { ...prev.Paging, PageNumber: 0 },
    }));
  };

  return (
    <Flex
      vertical
      style={{
        height: '100%',
        minHeight: '100vh',
        width: '100%', // во всю ширину
      }}
    >
      <Flex style={{ width: '100%', marginBottom: '16px', marginTop: '16px' }} justify="flex-end">
        <DatePicker onChange={onChange} />
      </Flex>

      {/* обёртка: занимает всё оставшееся место по высоте и ширине */}
      <div
        ref={tableWrapRef}
        style={{ position: 'relative', flex: 1, minHeight: 0, minWidth: 0, width: '100%' }}
      >
        <Table<Row>
          rowKey="Id"
          loading={isLoading}
          columns={columns}
          // @ts-ignore
          dataSource={data?.Items}
          style={{ width: '100%' }}
          tableLayout="auto"
          scroll={{ x: 'max-content', y: tableY }} // ширина + высота до низа экрана
          sticky
        />
      </div>
    </Flex>
  );
};
