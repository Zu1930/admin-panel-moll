import { useEffect, useMemo } from 'react';
import {
  App,
  Button,
  Card,
  Col,
  DatePicker,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Spin,
} from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useMutation, useQuery, useQueries } from '@tanstack/react-query';
import { useParams } from 'react-router';
import api from '@shared/services/axios';
import { useHeader } from '@shared/hooks/use-header';

/* ================= Types ================= */
type GiftSettingDTO = {
  Id: string | null;
  GiftType: number;
  GiftTemplateId: string;
  GiftCount: number;
  GiftMinimalAmount: number;
  GiftName?: string;
};

type PayloadDTO = {
  Id?: string;
  PromotionsName: string;
  State: number;
  StartDate?: string;
  DueDate?: string;
  GiftSettings: GiftSettingDTO[];
  DrawingSettings: {
    Frequency: number;
    MinimalTransactionAmount: number;
    TransactionTypes: number[];
    PlatformTypes: number[];
    MovieIds: string[];
    PaymentTypes: number[];
  };
};

type MovieItem = { Id: string; MovieName: string };

type PromotionDTO = {
  Id: string;
  PromotionsName: string;
  State: number;
  StartDate: string; // ISO
  DueDate: string; // ISO
  // из GetGiftPromotionConfigurationById прилетает массив Id-шников
  GiftSettings: string[];
  DrawingSettings: {
    Frequency: number;
    MinimalTransactionAmount: number;
    TransactionTypes: number[];
    PlatformTypes: number[];
    MovieIds: string[];
    PaymentTypes: number[];
  };
};

type GiftConfigurationsApiResponse = {
  Data: {
    GiftSettings: GiftSettingDTO[];
  };
};

interface GiftTemplateShortPreview {
  Id: string;
  GiftName: string;
}

/* ================= Dicts ================= */
const STATE_OPTIONS = [
  { value: 0, label: 'Inactive' },
  { value: 1, label: 'Active' },
];

const PLATFORM_OPTIONS = [
  { value: 1, label: 'Web' },
  { value: 2, label: 'Mobile' },
];

const TRANSACTION_OPTIONS = [
  { value: 1, label: 'KinoPark' },
  { value: 2, label: 'KidDeposit' },
  { value: 3, label: 'GiftCard' },
  { value: 4, label: 'ClubCardService' },
  { value: 5, label: 'KinoParkGiftCard' },
];

const PAYMENT_OPTIONS = [
  { value: 1, label: 'Visa' },
  { value: 2, label: 'MasterCard' },
  { value: 3, label: 'TelCell' },
  { value: 4, label: 'IDram' },
  { value: 5, label: 'KinoParkGiftCard' },
];

const GIFT_TYPE_OPTIONS = [
  { value: 0, label: 'Gift' },
  { value: 1, label: 'Promocode' },
];

/* ================= API ================= */
const fetchMovies = async () => {
  const { data } = await api.post<{ HasError: boolean; Data: MovieItem[] }>(
    '/GiftPromotion/GetMovieShortPreview',
  );
  return data.Data;
};

const getPromotionById = async (id: string) => {
  const { data } = await api.post<{ HasError: boolean; Data: PromotionDTO }>(
    '/GiftPromotion/GetGiftPromotionConfigurationById',
    { Id: id },
  );
  return data.Data;
};

const getGiftTemplatesShortPreviewByType = async (type: number) => {
  const { data } = await api.post<{ Data: GiftTemplateShortPreview[] }>(
    '/GiftPromotion/GetGiftTemplatesShortPreviewByType',
    { Type: type },
  );

  return data.Data;
};

const toAPIDate = (d: dayjs.Dayjs | null) => (d ? d.format('YYYY/MM/DD') : '');

/* ================= Component ================= */
export const PromotionCreatePage = () => {
  const { promotionId } = useParams();
  const isEdit = Boolean(promotionId);
  const { messageApi } = useHeader();

  const { message } = App.useApp();
  const [form] = Form.useForm();

  const { data: movies, isLoading: moviesLoading } = useQuery({
    queryKey: ['movies-short'],
    queryFn: fetchMovies,
  });

  const { data: editData, isLoading: editLoading } = useQuery({
    queryKey: ['promotion-by-id', promotionId],
    queryFn: () => getPromotionById(promotionId as string),
    enabled: isEdit,
  });

  const giftSettingIds = editData?.GiftSettings ?? [];

  const { data: giftConfigs, isLoading: giftConfigsLoading } = useQuery({
    queryKey: ['gift-configurations', giftSettingIds],
    enabled: isEdit && giftSettingIds.length > 0,
    queryFn: async () => {
      if (!giftSettingIds.length) return [] as GiftSettingDTO[];

      const responses = await Promise.all(
        giftSettingIds.map((id) =>
          api.post<GiftConfigurationsApiResponse>(
            '/GiftPromotion/getGiftConfigurationsForPromotion',
            {
              Id: id,
            },
          ),
        ),
      );

      return responses.flatMap((r) => r.data.Data.GiftSettings);
    },
  });

  const movieOptions = movies?.map((m) => ({ value: m.Id, label: m.MovieName })) ?? [];

  const initialValues = useMemo(
    () => ({
      PromotionsName: '',
      State: 0,
      StartDate: null as any,
      DueDate: null as any,
      DrawingSettings: {
        Frequency: undefined as number | undefined,
        MinimalTransactionAmount: undefined as number | undefined,
        TransactionTypes: [] as number[],
        PlatformTypes: [] as number[],
        MovieIds: [] as string[],
        PaymentTypes: [] as number[],
      },
      GiftSettings: [
        {
          Id: null,
          GiftType: undefined as number | undefined,
          GiftTemplateId: '',
          GiftCount: undefined as number | undefined,
          GiftMinimalAmount: undefined as number | undefined,
          GiftName: '',
        },
      ] as GiftSettingDTO[],
    }),
    [],
  );

  const giftSettings: GiftSettingDTO[] = Form.useWatch('GiftSettings', form) || [];

  const giftTemplatesQueries = useQueries({
    queries: GIFT_TYPE_OPTIONS.map(({ value }) => ({
      queryKey: ['GiftTemplatesByType', value],
      queryFn: () => getGiftTemplatesShortPreviewByType(value),
    })),
  });

  const giftTemplatesByType = useMemo(() => {
    const result: Record<number, GiftTemplateShortPreview[] | undefined> = {};
    GIFT_TYPE_OPTIONS.forEach((opt, idx) => {
      result[opt.value] = giftTemplatesQueries[idx]?.data;
    });
    return result;
  }, [giftTemplatesQueries]);

  const giftTemplatesLoadingByType = useMemo(() => {
    const result: Record<number, boolean> = {};
    GIFT_TYPE_OPTIONS.forEach((opt, idx) => {
      result[opt.value] = Boolean(giftTemplatesQueries[idx]?.isLoading);
    });
    return result;
  }, [giftTemplatesQueries]);

  const { mutateAsync: submitAsync, isPending } = useMutation({
    mutationFn: (p: PayloadDTO) =>
      api.post(
        isEdit
          ? '/GiftPromotion/EditGiftPromotionConfiguration'
          : '/GiftPromotion/CreateGiftPromotionConfiguration',
        p,
      ),
    onSuccess: () => messageApi.success(isEdit ? 'Promotion updated' : 'Promotion created'),
    onError: (e: any) => message.error(e?.message ?? 'Request failed'),
  });

  useEffect(() => {
    if (!editData) return;

    const mappedGiftSettings: GiftSettingDTO[] =
      giftConfigs && giftConfigs.length
        ? giftConfigs.map((g) => ({
            Id: g.Id ?? null,
            GiftType: g.GiftType,
            GiftTemplateId: g.GiftTemplateId,
            GiftCount: g.GiftCount,
            GiftMinimalAmount: g.GiftMinimalAmount,
            GiftName: g.GiftName,
          }))
        : initialValues.GiftSettings;

    form.setFieldsValue({
      PromotionsName: editData.PromotionsName,
      State: editData.State,
      StartDate: editData.StartDate ? dayjs(editData.StartDate) : null,
      DueDate: editData.DueDate ? dayjs(editData.DueDate) : null,
      DrawingSettings: {
        Frequency: editData.DrawingSettings.Frequency,
        MinimalTransactionAmount: editData.DrawingSettings.MinimalTransactionAmount,
        TransactionTypes: editData.DrawingSettings.TransactionTypes ?? [],
        PlatformTypes: editData.DrawingSettings.PlatformTypes ?? [],
        MovieIds: editData.DrawingSettings.MovieIds ?? [],
        PaymentTypes: editData.DrawingSettings.PaymentTypes ?? [],
      },
      GiftSettings: mappedGiftSettings,
    });
  }, [editData, giftConfigs, form, initialValues.GiftSettings]);

  const resolveGiftName = (giftType: number, templateId: string): string => {
    const templates = giftTemplatesByType[giftType] ?? [];
    const found = templates.find((t) => t.Id === templateId);
    return found?.GiftName ?? '';
  };

  const onFinish = async (values: any) => {
    const payload: PayloadDTO = {
      ...(isEdit ? { Id: promotionId as string } : {}),
      PromotionsName: values.PromotionsName,
      State: Number(values.State),
      StartDate: toAPIDate(values.StartDate),
      DueDate: toAPIDate(values.DueDate),
      GiftSettings: (values.GiftSettings ?? []).map((g: any) => ({
        Id: g.Id ?? null,
        GiftType: Number(g.GiftType),
        GiftTemplateId: g.GiftTemplateId,
        GiftCount: Number(g.GiftCount),
        GiftMinimalAmount: Number(g.GiftMinimalAmount),
        GiftName: g.GiftName || resolveGiftName(Number(g.GiftType), g.GiftTemplateId),
      })),
      DrawingSettings: {
        Frequency: Number(values.DrawingSettings?.Frequency ?? 0),
        MinimalTransactionAmount: Number(values.DrawingSettings?.MinimalTransactionAmount ?? 0),
        TransactionTypes: (values.DrawingSettings?.TransactionTypes ?? []).map(Number),
        PlatformTypes: (values.DrawingSettings?.PlatformTypes ?? []).map(Number),
        MovieIds: (values.DrawingSettings?.MovieIds ?? []) as string[],
        PaymentTypes: (values.DrawingSettings?.PaymentTypes ?? []).map(Number),
      },
    };

    await submitAsync(payload);
    if (!isEdit) form.resetFields();
  };

  const commonFull = { size: 'large' as const, style: { width: '100%' } };

  return (
    <Flex vertical gap="small">
      <Flex justify="end" style={{ marginTop: '16px', marginBottom: '16px' }}>
        <Space>
          <Button
            {...commonFull}
            onClick={() =>
              isEdit ? form.setFieldsValue(form.getFieldsValue()) : form.resetFields()
            }
          >
            {isEdit ? 'Reset changes' : 'Cancel'}
          </Button>
          <Button {...commonFull} type="primary" loading={isPending} onClick={() => form.submit()}>
            {isEdit ? 'Update promotion' : 'Save promotion'}
          </Button>
        </Space>
      </Flex>

      <Spin spinning={!!(isEdit && (editLoading || giftConfigsLoading))}>
        <Form
          form={form}
          layout="vertical"
          initialValues={initialValues}
          onFinish={onFinish}
          requiredMark={false}
        >
          {/* Main Settings */}
          <Card size="small" bordered style={{ marginBottom: 12 }}>
            <Row gutter={12}>
              <Col span={24}>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>Main Settings</div>
              </Col>

              <Col xs={24} md={8}>
                <Form.Item
                  name="PromotionsName"
                  label="Promotion name"
                  rules={[{ required: true }]}
                >
                  <Input {...commonFull} placeholder="Write here" />
                </Form.Item>
              </Col>

              <Col xs={24} md={8}>
                <Form.Item name="State" label="State" rules={[{ required: true }]}>
                  <Select {...commonFull} placeholder="Choose state" options={STATE_OPTIONS} />
                </Form.Item>
              </Col>

              <Col xs={24} md={4}>
                <Form.Item name="StartDate" label="Start Date" rules={[{ required: true }]}>
                  <DatePicker {...commonFull} format="DD.MM.YYYY" />
                </Form.Item>
              </Col>

              <Col xs={24} md={4}>
                <Form.Item name="DueDate" label="Due Date" rules={[{ required: true }]}>
                  <DatePicker {...commonFull} format="DD.MM.YYYY" />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* Drawing Settings */}
          <Card size="small" bordered style={{ marginBottom: 12 }}>
            <Row gutter={12}>
              <Col span={24}>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>Drawing Settings</div>
              </Col>

              <Col xs={24} md={8}>
                <Form.Item
                  name={['DrawingSettings', 'PlatformTypes']}
                  label="Platform"
                  rules={[{ required: true }]}
                >
                  <Select
                    {...commonFull}
                    mode="multiple"
                    allowClear
                    placeholder="Choose platform"
                    options={PLATFORM_OPTIONS}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={8}>
                <Form.Item
                  name={['DrawingSettings', 'Frequency']}
                  label="Frequency"
                  rules={[{ required: true }]}
                >
                  <InputNumber {...commonFull} min={0} placeholder="Write here" />
                </Form.Item>
              </Col>

              <Col xs={24} md={8}>
                <Form.Item
                  name={['DrawingSettings', 'MinimalTransactionAmount']}
                  label="Minimal transaction amount"
                  rules={[{ required: true }]}
                >
                  <InputNumber {...commonFull} min={0} placeholder="Write here" />
                </Form.Item>
              </Col>

              <Col xs={24} md={8}>
                <Form.Item name={['DrawingSettings', 'TransactionTypes']} label="Transaction type">
                  <Select
                    {...commonFull}
                    mode="multiple"
                    allowClear
                    placeholder="Choose transaction type"
                    options={TRANSACTION_OPTIONS}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={8}>
                <Form.Item name={['DrawingSettings', 'PaymentTypes']} label="Payment types">
                  <Select
                    {...commonFull}
                    mode="multiple"
                    allowClear
                    placeholder="Choose payment type"
                    options={PAYMENT_OPTIONS}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={8}>
                <Form.Item name={['DrawingSettings', 'MovieIds']} label="Movie">
                  <Select
                    {...commonFull}
                    mode="multiple"
                    allowClear
                    placeholder="Choose movie"
                    loading={moviesLoading}
                    options={movieOptions}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* Gift Settings */}
          <Card size="small" bordered>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Gift Settings</div>

            <Form.List name="GiftSettings">
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => {
                    const currentGiftType = giftSettings?.[field.name]?.GiftType;

                    const templates =
                      (currentGiftType != null ? giftTemplatesByType[currentGiftType] ?? [] : []) ||
                      [];

                    const giftOptions = templates.map((gift) => ({
                      value: gift.Id,
                      label: gift.GiftName,
                    }));

                    const isGiftLoading =
                      currentGiftType != null
                        ? giftTemplatesLoadingByType[currentGiftType] ?? false
                        : false;

                    return (
                      <Card
                        key={field.key}
                        size="small"
                        style={{ marginBottom: 8 }}
                        bodyStyle={{ padding: 12 }}
                      >
                        <Row gutter={12} align="middle">
                          {/* TYPE */}
                          <Col xs={24} md={6}>
                            <Form.Item
                              {...field}
                              name={[field.name, 'GiftType']}
                              label="Type"
                              rules={[{ required: true }]}
                            >
                              <Select
                                {...commonFull}
                                placeholder="Choose Gift Type"
                                options={GIFT_TYPE_OPTIONS}
                                onChange={(value) => {
                                  form.setFieldValue(
                                    ['GiftSettings', field.name, 'GiftType'],
                                    value,
                                  );
                                  form.setFieldValue(
                                    ['GiftSettings', field.name, 'GiftTemplateId'],
                                    undefined,
                                  );
                                  form.setFieldValue(
                                    ['GiftSettings', field.name, 'GiftName'],
                                    undefined,
                                  );
                                }}
                              />
                            </Form.Item>
                          </Col>

                          {/* GIFT */}
                          <Col xs={24} md={8}>
                            <Form.Item
                              {...field}
                              name={[field.name, 'GiftTemplateId']}
                              label="Gift"
                              rules={[{ required: true }]}
                            >
                              <Select
                                {...commonFull}
                                placeholder={
                                  currentGiftType == null ? 'Choose gift type first' : 'Choose Gift'
                                }
                                disabled={currentGiftType == null}
                                loading={isGiftLoading}
                                options={giftOptions}
                                showSearch
                                optionFilterProp="label"
                                onChange={(_, option) => {
                                  const label =
                                    typeof option === 'object' && 'label' in option
                                      ? (option as any).label
                                      : '';
                                  form.setFieldValue(
                                    ['GiftSettings', field.name, 'GiftName'],
                                    label,
                                  );
                                }}
                              />
                            </Form.Item>
                          </Col>

                          {/* COUNT */}
                          <Col xs={24} md={5}>
                            <Form.Item
                              {...field}
                              name={[field.name, 'GiftCount']}
                              label="Count"
                              rules={[{ required: true }]}
                            >
                              <InputNumber
                                {...commonFull}
                                min={0}
                                placeholder="Set count for this gift"
                              />
                            </Form.Item>
                          </Col>

                          {/* MIN AMOUNT */}
                          <Col xs={24} md={5}>
                            <Form.Item
                              {...field}
                              name={[field.name, 'GiftMinimalAmount']}
                              label="Minimal Amount"
                              rules={[{ required: true }]}
                            >
                              <InputNumber
                                {...commonFull}
                                min={0}
                                placeholder="Set min amount for this gift"
                              />
                            </Form.Item>
                          </Col>

                          <Col span={24}>
                            <Button
                              danger
                              onClick={() => remove(field.name)}
                              icon={<DeleteOutlined />}
                            >
                              Remove
                            </Button>
                          </Col>
                        </Row>
                      </Card>
                    );
                  })}

                  <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>
                    Add gift
                  </Button>
                </>
              )}
            </Form.List>
          </Card>
        </Form>
      </Spin>
    </Flex>
  );
};
