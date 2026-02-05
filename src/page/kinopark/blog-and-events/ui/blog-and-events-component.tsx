import { Badge, Flex, Table, Tag, Tooltip } from 'antd';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Routes } from '@app/providers/router/route.config';
import api from '@shared/services/axios';

import { DeleteEventButton } from '@features/delete-event-button/ui/delete-event-button';
import { EditEventButton } from '@features/edit-event-button/ui/edit-event-button';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import pencil from '../../../../../public/svg/pencil-create.svg';

import { Button } from '@shared/ui/button';
import { FilterPanel } from '@widgets/filter-panel/ui/filter-panel-component';
import type { FieldConfig } from '@widgets/filter-panel/ui/filter-panel-types';
import { FilterButton } from '@shared/ui/filter-button';
import { SearchInput } from '@shared/ui/search-input';

type EventFilterKeys = 'Type' | 'IsTop';

export const BlogAndEvents = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const navigate = useNavigate();
  const [filter, setFilter] = useState({
    Type: null as string | null,
    IsTop: null as boolean | null,
    Paging: {
      PageNumber: 0,
      ItemCount: 1000,
    },
  });
  const [isFiltersOpen, setFiltersOpen] = useState(false);
  const tableWrapRef = useRef<HTMLDivElement>(null);

  const apiFilter = useMemo(() => {
    const cleaned: Record<string, any> = { ...filter };
    Object.keys(cleaned).forEach((key) => {
      if (key !== 'Paging' && cleaned[key] == null) {
        delete cleaned[key];
      }
    });
    return cleaned;
  }, [filter]);

  const { data, isLoading } = useQuery({
    queryKey: ['kinoparkEvents', apiFilter],
    queryFn: async () => {
      const { data } = await api.post('/kinoparkevent/Get', apiFilter);

      return data.Data.Items;
    },
  });

  const typeOptions = useMemo(() => {
    const items = Array.isArray(data) ? data : [];
    const uniq = new Set<string>();
    items.forEach((item: any) => {
      if (item?.Type) {
        uniq.add(item.Type);
      }
    });
    if (filter.Type) {
      uniq.add(filter.Type);
    }
    return Array.from(uniq).map((value) => ({ label: value, value }));
  }, [data, filter.Type]);

  const filterFields: FieldConfig<EventFilterKeys>[] = useMemo(
    () => [
      {
        type: 'select' as const,
        name: 'Type' as const,
        label: 'Type',
        options: typeOptions,
      },
      {
        type: 'switch' as const,
        name: 'IsTop' as const,
        label: 'Is Top',
      },
    ],
    [typeOptions],
  );

  const activeFiltersCount = useMemo(() => {
    const { Type, IsTop } = filter;
    return [Type, IsTop].filter((v) => v !== null && v !== undefined && v !== '').length;
  }, [filter]);

  const columns = [
    {
      title: 'ID',
      dataIndex: 'Id',
      key: 'Id',
    },
    {
      title: 'Title',
      dataIndex: 'Title',
      key: 'Title',
      render: (titlte: { en: string }) => titlte.en,
    },
    {
      title: 'Event Date',
      dataIndex: 'EventDate',
      key: 'Event Date',
      render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
      // @ts-ignore
      sorter: (a, b) => dayjs(a.EventDate).valueOf() - dayjs(b.EventDate).valueOf(),
      sortDirections: ['descend', 'ascend'],
    },
    {
      title: 'Type',
      dataIndex: 'Type',
      key: 'Type',
      // @ts-ignore
      sorter: (a, b) => (a.Type ?? '').localeCompare(b.Type ?? ''),
      sortDirections: ['ascend', 'descend'],
    },
    {
      title: 'Description',
      dataIndex: 'Description',
      key: 'Description',
      // @ts-ignore
      render: (description: { en: string }) =>
        description.en ? (
          <Tooltip title={description.en}>
            {description.en.length > 12 ? `${description.en.slice(0, 8)}...` : description.en}
          </Tooltip>
        ) : null,
    },
    {
      title: 'Is Top',
      dataIndex: 'IsTop',
      key: 'IsTop',
      render: (isTop: boolean) => (
        <Tag color={isTop ? 'success' : 'processing'}>{isTop ? ' Top' : 'Down'}</Tag>
      ),
      // @ts-ignore
      sorter: (a, b) => (a.IsTop ? 1 : 0) - (b.IsTop ? 1 : 0),
      sortDirections: ['descend', 'ascend'],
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
  const handleCreateClick = () => {
    navigate(Routes.CREATE_EVENT);
  };

  useEffect(() => {
    setTitle('Create Product');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const handleSearch = useCallback((val: string) => {
    setFilter((prev) => ({
      ...prev,
      SearchPhrase: val,
      Paging: prev.Paging ? { ...prev.Paging, PageNumber: 0 } : prev.Paging,
    }));
  }, []);

  return (
    <Flex vertical gap="small">
      <Flex justify="space-between" align="center" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <Flex gap="small" align="center">
          <SearchInput onSearch={handleSearch} placeholder="Search by Title" />
          <Badge count={activeFiltersCount} offset={[8, -2]}>
            <FilterButton onClick={() => setFiltersOpen(true)} />
          </Badge>
        </Flex>
        <Button icon={<img src={pencil} />} title="Create" onClick={handleCreateClick} />
      </Flex>
      <div ref={tableWrapRef} style={{ position: 'relative' }}>
        <Table
          // @ts-ignore
          columns={columns}
          dataSource={data}
          loading={isLoading}
          rowKey="Id"
          scroll={{ y: 110 * 5 }}
        />

        <FilterPanel<EventFilterKeys>
          open={isFiltersOpen}
          onClose={() => setFiltersOpen(false)}
          anchorRef={tableWrapRef as React.RefObject<HTMLElement>}
          values={{
            Type: filter.Type ?? null,
            IsTop: filter.IsTop ?? null,
          }}
          fields={filterFields}
          onApply={(next) => {
            setFilter((prev) => ({
              ...prev,
              ...next,
              Paging: prev.Paging ? { ...prev.Paging, PageNumber: 0 } : prev.Paging,
            }));
            setFiltersOpen(false);
          }}
          onReset={() => {
            setFilter((prev) => ({
              ...prev,
              Type: null,
              IsTop: null,
              Paging: prev.Paging ? { ...prev.Paging, PageNumber: 0 } : prev.Paging,
            }));
          }}
          zIndex={2000}
        />
      </div>
    </Flex>
  );
};
