import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Badge,
  Button as AntdBtn,
  DatePicker,
  Dropdown,
  Flex,
  Form,
  Input,
  Modal,
  Radio,
  Space,
  Table,
  Tag,
  Upload,
  type MenuProps,
} from 'antd';
import dayjs from 'dayjs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { DeleteEventButton } from '@features/delete-event-button/ui/delete-event-button';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';

import calendar from '../../../../../public/svg/calendar.svg';
import trush from '../../../../../public/svg/trash.svg';
import styles from '../styles/promotion-cods.module.css';
import { FilterPanel } from '@widgets/filter-panel/ui/filter-panel-component';
import { FilterButton } from '@shared/ui/filter-button';

/* ===== helpers ===== */
const isFilled = (v: any) => v !== null && v !== undefined && v !== '';
const compactObject = <T extends Record<string, any>>(obj: T): T =>
  Object.keys(obj).reduce((acc, k) => {
    const v = obj[k as keyof T];
    if (isFilled(v)) (acc as any)[k] = v;
    return acc;
  }, {} as T);

/* ===== типы ===== */
type PromoFilterKeys =
  | 'Code'
  | 'State'
  | 'CreatedDateFrom'
  | 'CreatedDateTo'
  | 'ExpiredDateFrom'
  | 'ExpiredDateTo';

type PromoState = 'Active' | 'Expired' | 'Removed' | 'Used';

type Row = {
  Id: string;
  Code: string;
  State: PromoState;
  CreatedDate: string;
  ModifiedDate: string;
  ExpiredDate: string;
};

/* ===== константы ===== */
const STATE_OPTIONS: PromoState[] = ['Active', 'Expired', 'Removed', 'Used'];

const stateColor = (s: PromoState) =>
  s === 'Active'
    ? 'success'
    : s === 'Expired'
    ? 'error'
    : s === 'Removed'
    ? 'default'
    : 'processing';

/* ===== схема полей панели ===== */
const filterFields = [
  { type: 'text', name: 'Code' as const, label: 'Code', placeholder: 'e.g. SPRING25' },
  {
    type: 'select',
    name: 'State' as const,
    label: 'State',
    options: STATE_OPTIONS.map((x) => ({ label: x, value: x })),
  },
];

export const PromotionCods = () => {
  const { setTitle, setTitleHandleBack, setHandleBack, messageApi } = useHeader();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpenUplaud, setIsModalOpenUpload] = useState(false);
  const [useCustomExpire, setUseCustomExpire] = useState<boolean>(false);
  const [uploadList, setUploadList] = useState<any[]>([]);
  const [filters, setFilters] = useState<Partial<Record<PromoFilterKeys, any>>>({});
  const [isFiltersOpen, setFiltersOpen] = useState(false);
  const tableWrapRef = useRef<HTMLDivElement>(null);

  const showModal = () => setIsModalOpen(true);
  const handleCancel = () => setIsModalOpen(false);
  const handleOk = () => setIsModalOpen(false);
  const showModalUploud = () => setIsModalOpenUpload(true);
  const handleCancelUploud = () => setIsModalOpenUpload(false);
  const handleOkUploud = () => setIsModalOpen(false);

  const queryClient = useQueryClient();

  const stateWeight: Record<string, number> = { Active: 0, Expired: 1, Removed: 2 };
  const byState = (a?: string, b?: string) =>
    (stateWeight[a ?? ''] ?? 99) - (stateWeight[b ?? ''] ?? 99);

  // === мутация смены state ===
  const updateState = useMutation({
    mutationFn: async ({ id, state }: { id: string; state: PromoState }) => {
      // из скрина: /api/kinoparkpromo/updatepromocodeapplicationstate

      const { data } = await api.post('/kinoparkpromo/updatepromocodestate', {
        Id: id,

        State: state,
      });
      return data;
    },
    onSuccess: (data) => {
      messageApi.success(data.Message);
      queryClient.invalidateQueries({ queryKey: ['promotionBanners'] });
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ['promotionBanners', compactObject(filters)],
    queryFn: async () => {
      const body = {
        Filter: {
          ...compactObject({ ...filters }),
          Paging: { PageNumber: 0, ItemCount: 1000 },
        },
      };

      const { data } = await api.post('/kinoparkpromo/GetPromoCodes', body);
      return data.Data as { Items: Row[] };
    },
  });

  const buildMenu = (row: Row): MenuProps['items'] =>
    STATE_OPTIONS.map((st) => ({
      key: st,
      disabled: row.State === st,
      label: st,
      onClick: () => updateState.mutate({ id: row.Id, state: st }),
    }));

  const StatePill = ({ state, row }: { state: PromoState; row: Row }) => (
    <Dropdown trigger={['click']} menu={{ items: buildMenu(row) }}>
      <AntdBtn
        type="default"
        style={{
          height: 32,
          borderRadius: 999,
          borderColor: '#6DD6A0',
          color: state === 'Active' ? '#34A853' : '#262626',
          background: 'transparent',
        }}
      >
        <Space>
          {state}
          <span style={{ transform: 'translateY(1px)' }}>▾</span>
        </Space>
      </AntdBtn>
    </Dropdown>
  );

  const columns = [
    { title: 'Code', dataIndex: 'Code', key: 'Code' },
    {
      title: 'State',
      dataIndex: 'State',
      key: 'State',
      width: '10%',
      render: (s: PromoState) => <Tag color={stateColor(s)}>{s}</Tag>,
      // @ts-ignore
      sorter: (a: Row, b: Row) => byState(a.State, b.State),
    },
    {
      title: 'Created Date',
      dataIndex: 'CreatedDate',
      key: 'CreatedDate',
      render: (t: string) => dayjs(t).format(FORMATEDDATE.DATE),
      // @ts-ignore
      sorter: (a, b) => dayjs(a.CreatedDate).valueOf() - dayjs(b.CreatedDate).valueOf(),
      sortDirections: ['descend', 'ascend'],
    },
    {
      title: 'Modified Date',
      dataIndex: 'ModifiedDate',
      key: 'Modified Date',
      width: '15%',
      render: (t: string) => dayjs(t).format(FORMATEDDATE.DATE),
      // @ts-ignore
      sorter: (a, b) => dayjs(a.ModifiedDate).valueOf() - dayjs(b.ModifiedDate).valueOf(),
      sortDirections: ['descend', 'ascend'],
    },
    {
      title: 'Expired  Date',
      dataIndex: 'ExpiredDate',
      key: 'Expired  Date',
      render: (t: string) => dayjs(t).format(FORMATEDDATE.DATE),
      // @ts-ignore
      sorter: (a, b) => dayjs(a.ExpiredDate).valueOf() - dayjs(b.ExpiredDate).valueOf(),
      sortDirections: ['descend', 'ascend'],
    },
    {
      title: 'Actions',
      key: 'Actions',
      render: (_: unknown, row: Row) => (
        <Flex align="center" gap={12}>
          <StatePill state={row.State} row={row} />
          <DeleteEventButton />
        </Flex>
      ),
    },
  ];

  useEffect(() => {
    setTitle('Promocodes');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const activeFiltersCount = useMemo(
    () => Object.values(filters).filter(isFilled).length,
    [filters],
  );

  const handleExpireAll = async () => {
    const { data } = await api.post('/kinoparkpromo/expireallactivepromocodes');
    if (!data.HasError) {
      messageApi.success(data.Message);
      return;
    }
    messageApi.error(data.Message);
  };

  return (
    <Flex vertical>
      {/* панель управления */}
      <Flex
        gap={8}
        justify="space-between"
        align="center"
        style={{ marginBottom: '16px', marginTop: '16px' }}
      >
        <Badge count={activeFiltersCount} offset={[8, -2]}>
          <FilterButton open={isFiltersOpen} onClick={() => setFiltersOpen((v) => !v)} />
        </Badge>

        <Flex gap={8}>
          <AntdBtn onClick={showModal} className={styles.button_add_promo_code}>
            Add Promo Code
          </AntdBtn>
          <AntdBtn onClick={handleExpireAll} className={styles.button_add_promo_code}>
            Expire All
          </AntdBtn>
          <AntdBtn className={styles.button_upload} onClick={showModalUploud}>
            Upload
          </AntdBtn>
        </Flex>
      </Flex>

      {/* таблица */}
      <div ref={tableWrapRef} style={{ position: 'relative' }}>
        <Table<Row>
          rowKey="Id"
          style={{ width: '100%' }}
          loading={isLoading || updateState.isPending}
          columns={columns as any}
          dataSource={data?.Items}
          scroll={{ y: 110 * 5 }}
        />

        {/* фильтры поверх таблицы */}
        <FilterPanel<PromoFilterKeys>
          open={isFiltersOpen}
          onClose={() => setFiltersOpen(false)}
          // @ts-ignore
          anchorRef={tableWrapRef}
          values={filters}
          // @ts-ignore
          fields={filterFields}
          onApply={(next) => {
            setFilters((prev) => ({ ...prev, ...compactObject(next) }));
            setFiltersOpen(false);
          }}
          onReset={() => setFilters({})}
          zIndex={2000}
        />
      </div>

      {/* модалки (без изменений ниже) */}
      {/* ... оставил как у тебя */}
      <Modal
        title={<span className={styles.modal_title}>Add Promo Code</span>}
        open={isModalOpen}
        className={styles.modal_add_promo_code}
        width={343}
        height={240}
        footer={null}
        onCancel={handleCancel}
      >
        <Form layout="vertical">
          <Form.Item label="Promo Code" name="code">
            <Input
              placeholder="Enter promo code"
              suffix={
                <AntdBtn className={styles.trush_input}>
                  <img src={trush} alt="" />
                </AntdBtn>
              }
            />
          </Form.Item>
        </Form>
        <Flex gap={8}>
          <AntdBtn
            onClick={handleCancel}
            style={{
              width: '100%',
              border: 'solid 1px #E65896',
              height: 40,
              borderRadius: 12,
              color: '#E65896',
            }}
          >
            Cancel
          </AntdBtn>
          <AntdBtn
            onClick={handleOk}
            style={{
              width: '100%',
              height: 40,
              border: 'solid 1px',
              borderRadius: 12,
              color: 'white',
              backgroundColor: '#E65896',
            }}
          >
            Save
          </AntdBtn>
        </Flex>
      </Modal>

      <Modal
        open={isModalOpenUplaud}
        onCancel={handleCancelUploud}
        footer={null}
        width={343}
        title={<span className={styles.modal_title_upload}>Upload Promotion Codes Excel</span>}
      >
        <Flex vertical gap={12}>
          <div style={{ fontWeight: 600 }}>Use custom expire date</div>
          <Radio.Group
            value={useCustomExpire ? 'yes' : 'no'}
            onChange={(e) => setUseCustomExpire(e.target.value === 'yes')}
            style={{ display: 'flex', gap: 24, alignItems: 'center' }}
          >
            <Radio value="yes">Yes</Radio>
            <Radio value="no">No</Radio>
          </Radio.Group>

          <DatePicker
            style={{ width: '100%', height: 48, borderRadius: 12 }}
            disabled={!useCustomExpire}
            placeholder="Choose a date"
            suffixIcon={<img src={calendar} />}
          />

          <Upload.Dragger
            multiple={false}
            maxCount={1}
            beforeUpload={() => false}
            showUploadList={false}
            fileList={uploadList}
            onChange={({ fileList }) => setUploadList(fileList)}
            style={{ width: '100%', height: 180, borderRadius: 12, background: '#F5F7FB' }}
          >
            <Flex vertical align="center" justify="center" style={{ height: '100%' }}>
              <div style={{ color: '#8c8c8c' }}>Click or drag file to this area for choose</div>
            </Flex>
          </Upload.Dragger>

          <Flex gap={8} style={{ marginTop: 4 }}>
            <AntdBtn
              onClick={handleCancelUploud}
              style={{
                width: '100%',
                border: '1px solid #E65896',
                height: 40,
                borderRadius: 12,
                color: '#E65896',
              }}
            >
              Cancel
            </AntdBtn>
            <AntdBtn
              onClick={handleOkUploud}
              style={{
                width: '100%',
                height: 40,
                border: '1px solid',
                borderRadius: 12,
                color: 'white',
                backgroundColor: '#E65896',
              }}
            >
              Upload
            </AntdBtn>
          </Flex>
        </Flex>
      </Modal>
    </Flex>
  );
};
