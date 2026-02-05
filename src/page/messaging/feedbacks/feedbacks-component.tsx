import { useHeader } from '@shared/hooks/use-header';
import { Button, Segmented, Table, Tag, Modal, Typography, Spin, type TableProps } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';

import { FORMATEDDATE } from '@shared/config/formated';
import { FeedbackDrawer } from '@widgets/feedback-drawer';
import eyeIcon from '../../../../public/svg/eye.svg';
import api from '@shared/services/axios';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

const { Paragraph } = Typography;

type TabKey = 'YerevanMall' | 'Kinopark';

const StateType = {
  Active: 'Active',
  Closed: 'Closed',
  Responded: 'Responded',
  Removed: 'Removed',
} as const;

type FeedbackState = keyof typeof StateType;

const TagColor: Record<FeedbackState, 'success' | 'processing' | 'gold' | 'error'> = {
  Active: 'success',
  Closed: 'processing',
  Responded: 'gold',
  Removed: 'error',
};

type YMRow = {
  Id: string;
  User: string;
  Title: string;
  Message: string; // в списке может быть укорочен
  CreatedDate: string;
  ResponseDate: string | null;
  State: FeedbackState;
};

type KPRow = {
  Id: string;
  Name: string;
  PhoneNumber: string;
  Subject: string;
  CreationDate: string;
  ResponseDate: string | null;
  Message?: string; // в списке может быть укорочен
  State: FeedbackState;
};

type ApiList<T> = { Data: { Items: T[]; TotalCount?: number } };

export const Feedbacks = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();

  const [activeTab, setActiveTab] = useState<TabKey>('YerevanMall');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedFeedbackId, setFeedbackId] = useState('');

  // pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const navigate = useNavigate();

  // message modal (с загрузкой полного текста)
  const [msgModal, setMsgModal] = useState<{
    open: boolean;
    id?: string;
    title?: string; // Title (YM) | Subject (KP)
    preview: string; // что пришло в списке
    full?: string; // что подтянем дополнительно
    loading: boolean;
  }>({ open: false, preview: '', loading: false });

  const openMsg = useCallback(async (row: YMRow | KPRow, tab: TabKey) => {
    // сначала откроем модалку с превью
    setMsgModal({
      open: true,
      id: row.Id,
      title: (tab === 'YerevanMall' ? (row as YMRow).Title : (row as KPRow).Subject) || 'Message',
      preview: (row as any).Message ?? '',
      full: undefined,
      loading: true,
    });

    try {
      // общий безопасный парсер: кладём, что найдём
      const pickMessage = (payload: any): string | undefined => {
        const d = payload?.data ?? payload;
        const maybe = d?.Data ?? d;
        return maybe?.Message ?? maybe?.Text ?? maybe?.message ?? maybe?.text ?? undefined;
      };

      // эндпоинты-предположения (замени на свои, если отличаются)
      const url =
        tab === 'YerevanMall' ? '/Feedback/GetFeedbackById' : '/KinoPark/GetSendedMessageById';

      const body = tab === 'YerevanMall' ? { Id: row.Id } : { Id: row.Id };

      const resp = await api.post(url, body);
      const fullText = pickMessage(resp) ?? (row as any).Message ?? '';

      setMsgModal((s) => ({ ...s, full: fullText, loading: false }));
    } catch {
      // если упало — оставим превью
      setMsgModal((s) => ({ ...s, loading: false }));
    }
  }, []);

  const closeMsg = useCallback(() => {
    setMsgModal({ open: false, preview: '', loading: false });
  }, []);

  // ===== API списков =====
  const fetchYerevanMall = async (): Promise<ApiList<YMRow>> => {
    const { data } = await api.post('/Feedback/GetFeedbacks', {
      Filter: { Paging: { PageNumber: page - 1, ItemCount: pageSize } },
    });
    return data;
  };

  const fetchKinopark = async (): Promise<ApiList<KPRow>> => {
    const { data } = await api.post('/KinoPark/GetSendedMessages', {
      CreationEndDate: null,
      CreationStartDate: null,
      EmailFilter: null,
      Paging: { PageNumber: page - 1, ItemCount: pageSize },
    });
    return data;
  };

  // @ts-ignore
  const { data, isFetching } = useQuery({
    queryKey: ['feedbacks', activeTab, page, pageSize],
    queryFn: () => (activeTab === 'YerevanMall' ? fetchYerevanMall() : fetchKinopark()),
    keepPreviousData: true,
  });

  const items = useMemo<YMRow[] | KPRow[]>(
    // @ts-ignore
    () => (data?.Data?.Items ?? []) as YMRow[] | KPRow[],
    [data],
  );

  const total = useMemo(() => {
    // @ts-ignore
    const srv = data?.Data?.TotalCount;
    return typeof srv === 'number' ? srv : items.length;
  }, [data, items.length]);

  const openDrawerWith = (id: string) => {
    setFeedbackId(id);
    setOpenDrawer(true);
  };

  // ===== columns =====
  const ymColumns: TableProps<YMRow>['columns'] = useMemo(
    () => [
      { title: 'User', dataIndex: 'SenderFullName', width: 200 },
      { title: 'Title', dataIndex: 'Title', key: 'Title', width: 240, ellipsis: true },
      {
        title: 'Message',
        dataIndex: 'Message',
        key: 'Message',
        ellipsis: true,
      },
      {
        title: 'Creation Date',
        dataIndex: 'CreatedDate',
        key: 'CreatedDate',
        width: 160,
        render: (v: string) => dayjs(v).format(FORMATEDDATE.DATE),
        // @ts-ignore
        sorter: (a, b) => dayjs(a.CreatedDate).valueOf() - dayjs(b.CreatedDate).valueOf(),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'Response Date',
        dataIndex: 'ResponseDate',
        key: 'ResponseDate',
        width: 160,
        render: (v: string | null) => (v ? dayjs(v).format(FORMATEDDATE.DATE) : '-'),
        sorter: (a, b) => dayjs(a.ResponseDate).valueOf() - dayjs(b.ResponseDate).valueOf(),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'State',
        dataIndex: 'State',
        key: 'State',
        width: 140,
        render: (state: FeedbackState) => <Tag color={TagColor[state]}>{state}</Tag>,
      },
      {
        title: 'Actions',
        key: 'Actions',
        fixed: 'right',
        width: 100,
        render: (_: unknown, row: YMRow) => (
          <Button
            style={{ border: 'none', backgroundColor: 'transparent', boxShadow: 'none' }}
            onClick={() => navigate(`/create-feedbacks/${row?.Id}`)}
          >
            <img src={eyeIcon} />
          </Button>
        ),
      },
    ],
    [openMsg],
  );

  // @ts-ignore
  const kpColumns: TableProps<KPRow>['columns'] = useMemo(
    () => [
      { title: 'Name', dataIndex: 'Name', key: 'Name', width: 220 },
      { title: 'Subject', dataIndex: 'Subject', key: 'Subject', width: 240, ellipsis: true },
      {
        title: 'Creation Date',
        dataIndex: 'CreationDate',
        key: 'CreationDate',
        width: 160,
        render: (v: string) => dayjs(v).format(FORMATEDDATE.DATE),
      },
      {
        title: 'Response Date',
        dataIndex: 'ResponseDate',
        key: 'ResponseDate',
        width: 160,
        render: (v: string | null) => (v ? dayjs(v).format(FORMATEDDATE.DATE) : '-'),
      },
      {
        title: 'Message',
        dataIndex: 'Message',
        ellipsis: true,
      },
      {
        title: 'State',
        dataIndex: 'State',
        key: 'State',
        width: 140,
        render: (state: FeedbackState) => <Tag color={TagColor[state]}>{state}</Tag>,
      },
      {
        title: 'Actions',
        key: 'Actions',
        fixed: 'right',
        width: 100,
        render: (_: unknown, row: YMRow) => (
          <Button
            style={{ border: 'none', backgroundColor: 'transparent', boxShadow: 'none' }}
            onClick={() => openDrawerWith(row.Id)}
          >
            <img src={eyeIcon} />
          </Button>
        ),
      },
    ],
    [openMsg],
  );

  useEffect(() => {
    setTitle('Feedbacks');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, [setTitle, setTitleHandleBack, setHandleBack]);

  useEffect(() => {
    setPage(1);
  }, [activeTab]);

  const onClose = () => setOpenDrawer(false);

  const pageStyle: React.CSSProperties = {
    height: '100dvh',
    display: 'flex',
    flexDirection: 'column',
  };

  const columns = (activeTab === 'YerevanMall' ? ymColumns : kpColumns) as
    | TableProps<YMRow>['columns']
    | TableProps<KPRow>['columns'];

  return (
    <div data-scope="feedbacks" style={pageStyle}>
      <Segmented
        options={[
          { label: 'YerevanMall APP', value: 'YerevanMall' },
          { label: 'Kinopark Web', value: 'Kinopark' },
        ]}
        size="large"
        value={activeTab}
        onChange={(v) => setActiveTab(v as TabKey)}
        style={{ width: '300px', padding: '5px', marginBottom: '16px', marginTop: '16px' }}
      />

      <FeedbackDrawer open={openDrawer} feedbackId={selectedFeedbackId} onClose={onClose} />

      {/* Модалка сообщения: без обрезания и с подгрузкой полного текста */}
      <Modal
        open={msgModal.open}
        onCancel={closeMsg}
        footer={null}
        title={msgModal.title || 'Message'}
        width={720}
        destroyOnClose
      >
        {msgModal.loading ? (
          <Spin />
        ) : (
          <Paragraph
            // важно: отключаем любые обрезания
            ellipsis={false as any}
            style={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              overflowWrap: 'anywhere',
              marginBottom: 0,
            }}
          >
            {msgModal.full ?? msgModal.preview}
          </Paragraph>
        )}
      </Modal>

      <Table
        rowKey="Id"
        loading={isFetching}
        // @ts-ignore
        dataSource={items}
        // @ts-expect-error
        columns={columns}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
          position: ['bottomRight'],
          style: { margin: 0, paddingBlock: 12 },
          showTotal: (t) => `Всего: ${t}`,
        }}
      />
      <style>
        {`
          .feedbacks-message-modal .ant-typography {
            white-space: pre-wrap !important;
            overflow: visible !important;
            text-overflow: clip !important;
          }
          .feedbacks-message-modal .ant-modal-body {
            overflow: auto;
          }
        `}
      </style>
    </div>
  );
};
