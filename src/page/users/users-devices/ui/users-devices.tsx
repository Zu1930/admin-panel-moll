import { getUserDevice } from '@entities/user/api/user-api';
import { UserDevice } from '@entities/user/api/user-type';
import { InfoUserButton } from '@features/users/info-user-button';
import { OpenMessageDrawerButton } from '@features/users/open-message-drawer-button';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import { Button } from '@shared/ui/button';
import { useQuery } from '@tanstack/react-query';
import { CreateUserDeviceDrawer } from '@widgets/user-device-replay-drawer';
import { FilterPanel } from '@widgets/filter-panel/ui/filter-panel-component';
import { Flex, Table, TableProps, Tooltip, Badge } from 'antd';
import dayjs from 'dayjs';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FilterButton } from '@shared/ui/filter-button';

const OsType = { 0: 'Android', 1: 'IOS' } as const;
const LanguageType = { 0: 'Armenia', 1: 'Russian', 2: 'English' } as const;

/** утилиты для аккуратного применения */
const isFilled = (v: any) =>
  Array.isArray(v) ? v.length > 0 : v !== '' && v !== null && v !== undefined && v !== false;
const compactObject = <T extends Record<string, any>>(obj: T): T =>
  Object.keys(obj).reduce((acc, k) => {
    const v = obj[k as keyof T];
    if (isFilled(v)) (acc as any)[k] = v;
    return acc;
  }, {} as T);

type DeviceFilterKeys =
  | 'Language'
  | 'MobileOSType'
  | 'CreationDateFrom'
  | 'CreationDateTo'
  | 'LastUpdateDateFrom'
  | 'LastUpdateDateTo';

const filterFields = [
  {
    type: 'select',
    name: 'Language' as const,
    label: 'Language',
    options: [
      { label: 'Armenia', value: 0 },
      { label: 'Russian', value: 1 },
      { label: 'English', value: 2 },
    ],
  },
  {
    type: 'select',
    name: 'MobileOSType' as const,
    label: 'Mobile OS',
    options: [
      { label: 'Android', value: 0 },
      { label: 'iOS', value: 1 },
    ],
  },
];

export const UserDevices: React.FC = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();

  // выделение/дровер
  const [selectedDeviceIds, setSelectedDeviceIds] = useState<string[]>([]);
  const [drawerDeviceIds, setDrawerDeviceIds] = useState<string[]>([]);
  const [openDrawer, setOpenDrawer] = useState(false);

  // фильтры для API
  const [filters, setFilters] = useState<UserDevice>({
    Id: null,
    UserId: null,
    DeviceId: null,
    Language: null,
    MobileOSType: null,
    CreationDateFrom: null,
    CreationDateTo: null,
    LastUpdateDateFrom: null,
    LastUpdateDateTo: null,
    Paging: { PageNumber: 0, ItemCount: 300 },
  });

  // панель фильтров
  const [isFiltersOpen, setFiltersOpen] = useState(false);
  const tableWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTitle('User Devices');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, [setTitle]);

  const { data, isLoading } = useQuery({
    queryKey: ['user-device', compactObject(filters)],
    queryFn: () => getUserDevice({ filters }),
  });

  useEffect(() => {
    if (!data?.Items?.length) return;
    const present = new Set<string>(data.Items.map((i: any) => i.DeviceId));
    setSelectedDeviceIds((prev) => prev.filter((id) => present.has(id)));
  }, [data?.Items]);

  const toArray = (ids: string | string[]) => (Array.isArray(ids) ? ids : [ids]);
  const onCloseDrawer = () => setOpenDrawer(false);
  const openDrawerWith = (ids: string | string[]) => {
    setDrawerDeviceIds(toArray(ids));
    setOpenDrawer(true);
  };
  const handleOpenSingle = (id: string) => {
    setDrawerDeviceIds([id]);
    setOpenDrawer(true);
  };

  const columns = useMemo(
    () => [
      {
        title: 'Id',
        dataIndex: 'Id',
        key: 'Id',
        render: (text: string) =>
          text ? (
            <Tooltip title={text}>{text.length > 8 ? `${text.slice(0, 8)}...` : text}</Tooltip>
          ) : null,
      },
      {
        title: 'User Id',
        dataIndex: 'UserId',
        key: 'UserId',
        render: (text: string) =>
          text ? (
            <Tooltip title={text}>{text.length > 8 ? `${text.slice(0, 8)}...` : text}</Tooltip>
          ) : null,
      },
      {
        title: 'Device Id',
        dataIndex: 'DeviceId',
        key: 'DeviceId',
        render: (text: string) =>
          text ? (
            <Tooltip title={text}>{text.length > 8 ? `${text.slice(0, 8)}...` : text}</Tooltip>
          ) : null,
      },
      {
        title: 'Notify Id',
        dataIndex: 'NotifyId',
        key: 'NotifyId',
        render: (text: string) =>
          text ? (
            <Tooltip title={text}>{text.length > 8 ? `${text.slice(0, 8)}...` : text}</Tooltip>
          ) : null,
      },
      {
        title: 'Language',
        dataIndex: 'Language',
        key: 'Language',
        render: (v: keyof typeof LanguageType) => LanguageType[v],
      },
      {
        title: 'Mobile OS Type',
        dataIndex: 'MobileOSType',
        key: 'MobileOSType',
        render: (v: keyof typeof OsType) => OsType[v],
      },
      {
        title: 'Creating Date',
        dataIndex: 'CreatingDate',
        key: 'CreatingDate',
        render: (t: string) => dayjs(t).format(FORMATEDDATE.DATE),
        // @ts-ignore
        sorter: (a, b) => dayjs(a.CreatingDate).valueOf() - dayjs(b.CreatingDate).valueOf(),
        sortDirections: ['descend', 'ascend'],
        defaultSortOrder: 'descend',
      },
      {
        title: 'Last update date',
        dataIndex: 'LastUpdateDate',
        key: 'LastUpdateDate',
        render: (t: string) => dayjs(t).format(FORMATEDDATE.DATE),
      },
      {
        title: 'Actions',
        dataIndex: 'Actions',
        key: 'Actions',
        render: (_: any, obj: UserDevice) => (
          <>
            <InfoUserButton userId={obj.UserId || ''} />
            <OpenMessageDrawerButton
              //@ts-ignore
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                //@ts-ignore
                handleOpenSingle(obj.DeviceId);
              }}
            />
          </>
        ),
      },
    ],
    [],
  );

  const rowSelection: TableProps<UserDevice>['rowSelection'] = {
    selectedRowKeys: selectedDeviceIds,
    onChange: (keys) => setSelectedDeviceIds(keys as string[]),
  };

  // активные фильтры (только панельные)
  const activeFiltersCount = useMemo(() => {
    const {
      Language,
      MobileOSType,
      CreationDateFrom,
      CreationDateTo,
      LastUpdateDateFrom,
      LastUpdateDateTo,
    } = filters as any;
    return [
      Language,
      MobileOSType,
      CreationDateFrom,
      CreationDateTo,
      LastUpdateDateFrom,
      LastUpdateDateTo,
    ].filter(isFilled).length;
  }, [filters]);

  return (
    <Flex vertical>
      <CreateUserDeviceDrawer
        open={openDrawer}
        onClose={onCloseDrawer}
        deviceId={drawerDeviceIds}
      />

      <Flex
        gap="middle"
        justify="space-between"
        align="center"
        style={{ marginBottom: '16px', marginTop: '16px' }}
      >
        <Badge count={activeFiltersCount} offset={[8, -2]}>
          <FilterButton onClick={() => setFiltersOpen(true)} />
        </Badge>

        <Button
          title="Reply Selected"
          disabled={!selectedDeviceIds.length}
          onClick={() => openDrawerWith(selectedDeviceIds)}
        />
      </Flex>

      <div ref={tableWrapRef} style={{ position: 'relative' }}>
        <Table<UserDevice>
          rowSelection={{ type: 'checkbox', ...rowSelection }}
          rowKey="DeviceId"
          loading={isLoading}
          // @ts-ignore
          columns={columns}
          dataSource={data?.Items}
          scroll={{ y: 110 * 5 }}
        />

        <FilterPanel<DeviceFilterKeys>
          open={isFiltersOpen}
          onClose={() => setFiltersOpen(false)}
          // @ts-ignore
          anchorRef={tableWrapRef}
          values={{
            Language: filters.Language as any,
            MobileOSType: filters.MobileOSType as any,
            CreationDateFrom: filters.CreationDateFrom as any,
            CreationDateTo: filters.CreationDateTo as any,
            LastUpdateDateFrom: filters.LastUpdateDateFrom as any,
            LastUpdateDateTo: filters.LastUpdateDateTo as any,
          }}
          // @ts-ignore
          fields={filterFields}
          onApply={(next) => {
            setFilters((prev) => ({
              ...prev,
              ...compactObject(next),
              Paging: prev.Paging ? { ...prev.Paging, PageNumber: 0 } : prev.Paging,
            }));
            setFiltersOpen(false);
          }}
          onReset={() => {
            setFilters((prev) => {
              const clone = { ...prev } as any;
              delete clone.Language;
              delete clone.MobileOSType;
              delete clone.CreationDateFrom;
              delete clone.CreationDateTo;
              delete clone.LastUpdateDateFrom;
              delete clone.LastUpdateDateTo;
              if (clone.Paging) clone.Paging = { ...clone.Paging, PageNumber: 0 };
              return clone;
            });
          }}
          zIndex={2000}
        />
      </div>
    </Flex>
  );
};
