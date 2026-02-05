import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { DatePickerProps, Flex, Table, TableColumnsType, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

import { Routes } from '@app/providers/router/route.config';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import { SearchInput } from '@shared/ui/search-input';
import api from '@shared/services/axios';
import { DatePicker } from '@shared/ui/date-picker';
import { RangePickerProps } from 'antd/es/date-picker';

const StateType = {
  Active: 'success',
  Expired: 'gold',
} as const;

const colums: TableColumnsType = [
  {
    title: 'Name',
    dataIndex: 'AdministratorFullName',
    key: 'AdministratorFullName',
  },
  {
    title: 'IP',
    dataIndex: 'Ip',
    key: 'Ip',
  },
  {
    title: 'State',
    dataIndex: 'State',
    key: 'State',
    render: (text: keyof typeof StateType) => <Tag color={StateType[text]}>{text}</Tag>,
  },
    {
      title: 'Date Created',
      dataIndex: 'CreatedDate',
      key: 'DataCreated',
      render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
      sorter: (a, b) => new Date(a.CreatedDate).getTime() - new Date(b.CreatedDate).getTime(),
      defaultSortOrder: 'ascend',
    },
  {
    title: 'Date Modified',
    dataIndex: 'ModifiedDate',
    key: 'DataModified',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    sorter: (a, b) => new Date(a.ModifiedDate).getTime() - new Date(b.ModifiedDate).getTime(),
  },
  {
    title: 'Date Expire',
    dataIndex: 'ExpireDate',
    key: 'ExpireDate',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    sorter: (a, b) => new Date(a.ExpireDate).getTime() - new Date(b.ExpireDate).getTime(),
  },
];

interface Filters {
  ModifiedDateFrom?: string | null;
  ModifiedDateTo?: string | null;
  Paging: {
    PageNumber: number;
    ItemCount: number;
  };
}

export const Sessions = () => {
  const [filters, setFilter] = useState<Filters>({
    ModifiedDateFrom: null,
    ModifiedDateTo: null,
    Paging: {
      PageNumber: 0,
      ItemCount: 200,
    },
  });

  const { setTitle, setHandleBack, setTitleHandleBack } = useHeader();
  const nvigate = useNavigate();

  const { data, status } = useQuery({
    queryKey: ['session-items', filters],
    queryFn: async () => {
      const { data } = await api.post('/Administrator/GetAdminSessions', {
        Filter: filters,
      });
      return data.Data;
    },
  });

  const onChange = (value: DatePickerProps['value'] | RangePickerProps['value']) => {
    const [dateFrom, dateTo] = Array.isArray(value) ? value : [];

    setFilter((filters) => ({
      ...filters,
      ModifiedDateFrom: dateFrom ? dayjs(dateFrom).toISOString() : null,
      ModifiedDateTo: dateTo ? dayjs(dateTo).toISOString() : null,
    }));
  };

  const handleSearch = useCallback((val: string) => {
    setFilter((prev) => ({
      ...prev,
      SearchPhrase: val,
    }));
  }, []);

  useEffect(() => {
    setTitle('Sessions');
    setTitleHandleBack('All Administrators');
    setHandleBack(() => () => nvigate(Routes.ADMINISTRATORS));
  }, []);

  return (
    <Flex gap="middle" vertical>
      <Flex justify="space-between" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <SearchInput onSearch={handleSearch} debounceDelay={800} />
        <DatePicker onChange={onChange} />
      </Flex>
      <Table
        rowKey="Id"
        columns={colums}
        dataSource={data?.Items}
        showSorterTooltip={{ target: 'sorter-icon' }}
        loading={status === 'pending' ? true : false}
        scroll={{ y: 110 * 5 }}
      />
    </Flex>
  );
};
