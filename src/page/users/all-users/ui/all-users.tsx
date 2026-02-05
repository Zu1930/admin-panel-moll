import { useEffect, useMemo, useRef, useState, useLayoutEffect, useCallback } from 'react';
import { Badge, Flex, Table, Tag } from 'antd';

import { useQuery } from '@tanstack/react-query';

import { getUsers } from '@entities/user/api/user-api';
import { User } from '@entities/user/api/user-type';
import { InfoUserButton } from '@features/users/info-user-button';
import { OpenMessageDrawerButton } from '@features/users/open-message-drawer-button';
import { CreateMessageDrawer } from '@widgets/create-message-drawer';

import { useHeader } from '@shared/hooks/use-header';
import { FilterPanel } from '@widgets/filter-panel/ui/filter-panel-component';
import type { FieldConfig } from '@widgets/filter-panel/ui/filter-panel-types';
import { FilterButton } from '@shared/ui/filter-button';
import { SearchInput } from '@shared/ui/search-input';

const StateType = {
  Delete: 'processing',
  Active: 'success',
  New: 'warning',
} as const;

/* utils */
const isFilled = (v: any) =>
  Array.isArray(v) ? v.length > 0 : v !== '' && v !== null && v !== undefined && v !== false;

const compactObject = <T extends Record<string, any>>(obj: T): T =>
  Object.keys(obj).reduce((acc, k) => {
    const v = obj[k as keyof T];
    if (isFilled(v)) (acc as any)[k] = v;
    return acc;
  }, {} as T);

/* === динамическая высота таблицы, чтобы занять экран === */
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

// поля фильтров панели
type UserFilterKeys = 'State' | 'IsUserVerified' | 'IsNotify' | 'IsPhoneVerified';

const filterFields: FieldConfig<UserFilterKeys>[] = [
  {
    type: 'select' as const,
    name: 'State' as const,
    label: 'State',
    options: [
      { label: 'Active', value: 'Active' },
      { label: 'New', value: 'New' },
      { label: 'Delete', value: 'Delete' },
    ],
  },
  {
    type: 'switch' as const,
    name: 'IsUserVerified' as const,
    label: 'Is User Verified',
  },
  {
    type: 'switch' as const,
    name: 'IsNotify' as const,
    label: 'Is Notify',
  },
  {
    type: 'switch' as const,
    name: 'IsPhoneVerified' as const,
    label: 'Is Phone Verified',
  },
];

const byStr = (a?: string, b?: string) =>
  (a ?? '').localeCompare(b ?? '', undefined, { sensitivity: 'base' });
// @ts-ignore
const fullName = (u: Row) => `${u.FirstName ?? ''} ${u.LastName ?? ''}`.trim();

const byPhone = (a?: string, b?: string) => {
  const na = (a ?? '').replace(/\D/g, '');
  const nb = (b ?? '').replace(/\D/g, '');
  if (na === nb) return byStr(a, b);
  return na.localeCompare(nb);
};

const stateWeight: Record<string, number> = { Active: 1, New: 2, Delete: 3 };
const byState = (a?: string, b?: string) =>
  (stateWeight[a ?? ''] ?? 99) - (stateWeight[b ?? ''] ?? 99);

export const AllUsers = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const [openDrawer, setOpenDrawer] = useState(false);
  const [userId, setUserId] = useState('');

  // основной объект фильтров для API
  const [filters, setFilters] = useState<User>({
    UserId: null,
    FirstName: null,
    LastName: null,
    IsNotify: null,
    State: null,
    PhoneNumber: null,
    RegistrationStartDate: null,
    RegistrationEndDate: null,
    IsUserVerified: null,
    IsPhoneVerified: null,
    UserActivityType: null,
    Paging: { PageNumber: 0, ItemCount: 1000 },
  });

  // UI состояние панели
  const [isFiltersOpen, setFiltersOpen] = useState(false);
  const tableWrapRef = useRef<HTMLDivElement>(null);
  // @ts-ignore
  const tableY = useAutoTableY(tableWrapRef, 80); // +учёт панели пагинации/подвала

  useEffect(() => {
    setTitle('All Users');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, [setTitle]);

  const { data, isLoading } = useQuery({
    queryKey: ['all-users', compactObject(filters)],
    queryFn: () => getUsers({ filters: compactObject(filters) }),
  });

  const onClose = () => setOpenDrawer(false);
  const onOpen = (id: string) => {
    setOpenDrawer(true);
    setUserId(id);
  };

  const columns = [
    {
      title: 'User',
      dataIndex: 'User',
      key: 'User',
      width: 220,
      // @ts-ignore
      render: (text: string, obj: User) => `${obj.FirstName} ${obj.LastName}`,
      // @ts-ignore
      sorter: (a: Row, b: Row) => byStr(fullName(a), fullName(b)),
      sortDirections: ['ascend', 'descend'],
    },
    { title: 'User Id', dataIndex: 'UserId', key: 'UserId' },
    {
      title: 'Phone number',
      dataIndex: 'PhoneNumber',
      key: 'PhoneNumber',
      width: 120,
      // @ts-ignore
      sorter: (a: Row, b: Row) => byPhone(a.PhoneNumber, b.PhoneNumber),
      sortDirections: ['ascend', 'descend'],
    },
    {
      title: 'E Mail',
      dataIndex: 'Email',
      key: 'Email',
      width: 80,
    },
    {
      title: 'State',
      dataIndex: 'State',
      key: 'State',
      width: 80,
      render: (state: keyof typeof StateType) => <Tag color={StateType[state]}>{state}</Tag>,
      // @ts-ignore
      sorter: (a: Row, b: Row) => byState(a.State, b.State),
      sortDirections: ['ascend', 'descend'],
    },
    {
      title: 'Is Notify',
      dataIndex: 'IsNotify',
      key: 'IsNotify',
      render: (v: boolean) => v?.toString(),
    },
    {
      title: 'Actions',
      dataIndex: 'Actions',
      key: 'Actions',
      // @ts-ignore
      render: (text: string, obj: User) => (
        <>
          {/* @ts-ignore */}
          <OpenMessageDrawerButton onClick={() => onOpen(obj.UserId)} />
          <InfoUserButton userId={obj.UserId || ''} />
        </>
      ),
    },
  ];

  // счётчик активных именно панельных фильтров
  const activeFiltersCount = useMemo(() => {
    const { State, IsNotify, IsUserVerified, IsPhoneVerified } = filters as any;
    return [State, IsNotify, IsUserVerified, IsPhoneVerified].filter(isFilled).length;
  }, [filters]);

  const handleSearch = useCallback((val: string) => {
    setFilters((prev) => ({
      ...prev,
      SearchPhrase: val,
    }));
  }, []);

  return (
    <Flex
      vertical
      style={{
        height: '100%',
        minHeight: '100vh',
        width: '100%', // контейнер растягивается на всю ширину
      }}
    >
      <CreateMessageDrawer open={openDrawer} onClose={onClose} userId={userId} />

      <Flex align="center" gap="small" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <SearchInput placeholder="Search by Phone, Name, Mail" onSearch={handleSearch} />
        <Badge count={activeFiltersCount} offset={[8, -2]}>
          <FilterButton onClick={() => setFiltersOpen(true)} />
        </Badge>
      </Flex>

      {/* обёртка таблицы занимает всё оставшееся место и не ограничивает ширину */}
      <div
        ref={tableWrapRef}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          minWidth: 0, // ВАЖНО: позволяет занять всю доступную ширину внутри flex
          width: '100%',
        }}
      >
        <Table
          rowKey="Id"
          loading={isLoading}
          // @ts-ignore
          columns={columns}
          dataSource={data?.Items}
          style={{ width: '100%' }} // тянем таблицу по ширине контейнера
          tableLayout="auto"
          scroll={{
            x: 'max-content', // если колонок больше — появится горизонтальный скролл
            y: tableY, // высота до низа экрана
          }}
          sticky
        />

        <FilterPanel<UserFilterKeys>
          open={isFiltersOpen}
          onClose={() => setFiltersOpen(false)}
          anchorRef={tableWrapRef as React.RefObject<HTMLElement>}
          values={{
            State: filters.State ?? null,
            IsUserVerified: filters.IsUserVerified ?? null,
            IsNotify: filters.IsNotify ?? null,
            IsPhoneVerified: filters.IsPhoneVerified ?? null,
          }}
          fields={filterFields}
          onApply={(next) => {
            setFilters((prev) => ({
              ...prev,
              ...next,
              Paging: prev.Paging ? { ...prev.Paging, PageNumber: 0 } : prev.Paging,
            }));
          }}
          onReset={() => {
            setFilters((prev) => {
              const clone = { ...prev } as any;
              clone.State = null;
              clone.IsNotify = null;
              clone.IsUserVerified = null;
              clone.IsPhoneVerified = null;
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
