import { FC, useEffect, useMemo, useState } from 'react';
import {
  Form,
  Row,
  Col,
  Card,
  Tabs,
  Input,
  Select,
  Checkbox,
  TimePicker,
  Divider,
  Button as AntButton,
  type UploadFile,
  type UploadProps,
} from 'antd';
import { PointerSensor, useSensor } from '@dnd-kit/core';
import dayjs from 'dayjs';
import { useNavigate, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';

import { Button } from '@shared/ui/button';
import api from '@shared/services/axios';
import { mapShopFormToPayload } from '@page/shop/create-shop/ui/map-shop-payload';
import { CategoryShopDrawer } from '@widgets/category-shop-drawer';
import { FilterShopDrawer } from '@widgets/filter-shop-drawer';
import { Routes } from '@app/providers/router/route.config';
import { useHeader } from '@shared/hooks/use-header';
import { useImageDrag } from '@features/upload/lib';
import { UploadList } from '@widgets/upload-list';

const { TextArea } = Input;

type Lang = 'en' | 'am';

type Values = {
  translations: {
    en: { fullName?: string; description?: string; saleSize?: string; saleDescription?: string };
    am: { fullName?: string; description?: string; saleSize?: string; saleDescription?: string };
  };
  hasSale?: boolean;
  category?: string;
  filters?: string[];
  from?: any;
  to?: any;
  fromAmPm?: 'AM' | 'PM';
  toAmPm?: 'AM' | 'PM';
  startWeekday?: number;
  endWeekday?: number;
  floor?: number;
  phone?: string;
  orderId?: string;
  mapId?: string;
  url?: string;
  facebook?: string;
  instagram?: string;
  topStoreOrderId?: string;
  topShop?: boolean;
  view?: 'slim' | 'big';
  state?: '1' | '0';
  bigViewUrl?: string;
};

// ==== изображения ====
type ImageEntityType =
  | 'ShopTop'
  | 'ShopLogo'
  | 'ShopImage'
  | 'ShopLocationMap'
  | 'ShopCategoryPreview'
  | 'ShopOffer'
  | 'ShopOfferImage';

const uploadImageFormData = (args: {
  entityId: string;
  entityType: ImageEntityType;
  order: number;
  file: File;
}) => {
  const fd = new FormData();
  fd.append('EntityId', args.entityId);
  fd.append('EntityType', args.entityType);
  fd.append('OrderPosition', String(args.order));
  fd.append('File', args.file);
  return api.post('/Images/UploadImage', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

const uploadMany = async (entityId: string, entityType: ImageEntityType, files: File[] = []) => {
  if (!files.length) return;
  await Promise.all(
    files.map((file, idx) => uploadImageFormData({ entityId, entityType, order: idx, file })),
  );
};

const extractFiles = (list: UploadFile[] = []): File[] =>
  list.map((f) => f.originFileObj as File).filter(Boolean);

const toUploadFile = (url: string, name = 'image'): UploadFile => ({
  uid: `${name}_${Math.random().toString(36).slice(2)}`,
  name,
  status: 'done',
  url,
  thumbUrl: url,
});

// универсальный парсер ответов /Images/**
const takeUrls = (resp: any): string[] => {
  const src = resp?.data?.Data ?? resp?.data ?? resp;
  // @ts-ignore
  return URL.createObjectURL(src);

  if (!src) return [];
  if (typeof src === 'string') return [src];
  if (Array.isArray(src)) {
    if (!src.length) return [];
    if (typeof src[0] === 'string') return src as string[];
    return (src as any[]).map((x) => x?.Url ?? x?.url ?? x?.Path).filter(Boolean);
  }
  return [src?.Url ?? src?.url ?? src?.Path].filter(Boolean);
};

// безопасный GET по одному imageId → всегда [] при ошибке
const safeGetOne = async (url?: string) => {
  if (!url) return [] as string[];
  try {
    const resp = await api.get(url, { responseType: 'blob' });
    return takeUrls(resp);
  } catch {
    // не падаем, просто возвращаем пусто
    return [];
  }
};

// грузим изображения ТОЛЬКО по imageId из shop
const fetchShopImagesByIds = async (shop: any) => {
  const {
    LogoImageId,
    BigViewImageId,
    ShopCategoryPreviewId,
    TopImageIds = [],
    ImageIds = [],
  } = shop ?? {};

  // logo
  const logoUrls = await safeGetOne(LogoImageId ? `/Images/ShopLogo/${LogoImageId}` : undefined);

  // cover + gallery
  const imgUrlsArr = await Promise.all(
    (ImageIds as string[]).map((id) => safeGetOne(`/Images/ShopImage/${id}`)),
  );
  const flatImages = imgUrlsArr.flat();
  const coverUrl = flatImages[0];
  const galleryUrls = flatImages.slice(1);

  // нижние баннеры
  const topUrlsArr = await Promise.all(
    (TopImageIds as string[]).map((id) => safeGetOne(`/Images/ShopTop/${id}`)),
  );
  const topFlat = topUrlsArr.flat();
  const bottomSlimUrl = topFlat[0];
  const bottomBigUrl = topFlat[1];

  // big view (может отсутствовать)
  const bigViewUrls = await safeGetOne(
    BigViewImageId ? `/Images/ShopBigViewImage/${BigViewImageId}` : undefined,
  );

  // превью категории/списка
  const categoryUrls = await safeGetOne(
    ShopCategoryPreviewId ? `/Images/ShopCategory/${ShopCategoryPreviewId}` : undefined,
  );

  return {
    logo: logoUrls.slice(0, 1).map((u, i) => toUploadFile(u, `logo_${i}`)),
    cover: coverUrl ? [toUploadFile(coverUrl, 'cover_0')] : [],
    gallery: galleryUrls?.map((u, i) => toUploadFile(u, `gallery_${i}`)),
    listFiles: categoryUrls?.map((u, i) => toUploadFile(u, `list_${i}`)),
    bottomSlim:
      bottomSlimUrl ?? bigViewUrls[0]
        ? [toUploadFile(bottomSlimUrl ?? bigViewUrls[0], 'bottomSlim_0')]
        : [],
    bottomBig: bottomBigUrl ? [toUploadFile(bottomBigUrl, 'bottomBig_0')] : [],
  };
};

// ==== справочники ====
const weekdays = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 7, label: 'Sun' },
];

const floors = [1, 2, 3, 4].map((v) => ({ value: v, label: v }));

export const EditShop: FC = () => {
  const { setTitle, setHandleBack, setTitleHandleBack, messageApi } = useHeader();
  const navigate = useNavigate();
  const { shopId } = useParams();
  const [form] = Form.useForm<Values>();

  // uploads state
  const [logo, setLogo] = useState<UploadFile[]>([]);
  const [cover, setCover] = useState<UploadFile[]>([]);
  const [gallery, setGallery] = useState<UploadFile[]>([]);
  const [listFiles, setListFiles] = useState<UploadFile[]>([]);
  const [bottomSlim, setBottomSlim] = useState<UploadFile[]>([]);
  const [bottomBig, setBottomBig] = useState<UploadFile[]>([]);

  // dnd
  const sensor = useSensor(PointerSensor, { activationConstraint: { distance: 10 } });
  const { onDragEnd: onDragLogo } = useImageDrag(setLogo);
  const { onDragEnd: onDragCover } = useImageDrag(setCover);
  const { onDragEnd: onDragGallery } = useImageDrag(setGallery);
  // const { onDragEnd: onDragList } = useImageDrag(setListFiles);
  const { onDragEnd: onDragBottomSlim } = useImageDrag(setBottomSlim);
  const { onDragEnd: onDragBottomBig } = useImageDrag(setBottomBig);

  // onChange
  const onChangeLogo: UploadProps['onChange'] = ({ fileList }) => setLogo(fileList);
  const onChangeCover: UploadProps['onChange'] = ({ fileList }) => setCover(fileList);
  const onChangeGallery: UploadProps['onChange'] = ({ fileList }) => setGallery(fileList);
  // const onChangeList: UploadProps['onChange'] = ({ fileList }) => setListFiles(fileList);
  const onChangeBottomSlim: UploadProps['onChange'] = ({ fileList }) => setBottomSlim(fileList);
  const onChangeBottomBig: UploadProps['onChange'] = ({ fileList }) => setBottomBig(fileList);

  // tabs
  const [activeLangTop, setActiveLangTop] = useState<Lang>('en');
  const [activeLangBottom, setActiveLangBottom] = useState<Lang>('en');
  const [uploadTab, setUploadTab] = useState<'logo' | 'cover' | 'gallery'>('logo');
  const [viewTab, setViewTab] = useState<'slim' | 'big'>('slim');

  // справочники
  const [categories, setCategories] = useState([]);
  const [filterOptions, setFilters] = useState([]);
  const [openFilter, setOpenFilter] = useState(false);
  const [openCategory, setOpenCategory] = useState(false);

  const getCategories = async () => {
    const { data } = await api.post('Shop/GetShopCategories');
    // @ts-ignore
    setCategories(data.Data.map(({ Id, Title }) => ({ value: Id, label: Title.en })));
  };
  const getFilters = async () => {
    const { data } = await api.post('Shop/GetShopFilters');
    // @ts-ignore
    setFilters(data.Data.map(({ Id, Name }) => ({ value: Id, label: Name.en })));
  };

  useEffect(() => {
    getCategories();
    getFilters();
    setTitle('Edit shop');
    setTitleHandleBack('Shop');
    setHandleBack(() => () => navigate(Routes.SHOPS));
  }, []);

  // данные магазина
  const { data: shop } = useQuery({
    queryKey: ['shop', shopId],
    queryFn: async () => {
      const { data } = await api.post('/Shop/GetShopById', {
        Id: shopId,
        PartnerId: '6855c7f4f9e48c5bb4306c31',
      });
      return data.Data;
    },
    enabled: !!shopId,
  });

  // картинки (по imageId, безопасно)
  useEffect(() => {
    if (!shop) return;
    (async () => {
      const imgs = await fetchShopImagesByIds(shop);
      setLogo(imgs.logo);
      setCover(imgs.cover);
      setGallery(imgs.gallery);
      setListFiles(imgs.listFiles);
      setBottomSlim(imgs.bottomSlim);
      setBottomBig(imgs.bottomBig);
    })();
  }, [shop]);

  // время
  const isTimeHHmm = (s?: unknown): s is string =>
    typeof s === 'string' && /^\d{1,2}:\d{2}$/.test(s);
  const parseTimeToForm = (s?: string) => {
    if (!isTimeHHmm(s)) return { time: undefined, ampm: undefined as 'AM' | 'PM' | undefined };
    const [hStr] = s.split(':');
    const h = Number(hStr);
    const ampm: 'AM' | 'PM' = h >= 12 ? 'PM' : 'AM';
    return { time: dayjs(s, 'HH:mm'), ampm };
  };

  // префилл формы
  useEffect(() => {
    if (!shop) return;

    const { time: fromTime, ampm: fromAmPm } = parseTimeToForm(shop.StartWorkTime ?? undefined);
    const { time: toTime, ampm: toAmPm } = parseTimeToForm(shop.EndWorkTime ?? undefined);

    form.setFieldsValue({
      translations: {
        en: {
          fullName: shop.FullName?.en ?? '',
          description: shop.Description?.en ?? '',
          saleSize: shop.SaleSize?.en ?? '',
          saleDescription: shop.SaleDescription?.en ?? '',
        },
        am: {
          fullName: shop.FullName?.am ?? '',
          description: shop.Description?.am ?? '',
          saleSize: shop.SaleSize?.am ?? '',
          saleDescription: shop.SaleDescription?.am ?? '',
        },
      },
      category: shop.ShopCategoryPreviewId ?? undefined,
      filters: Array.isArray(shop.Categories) ? shop.Categories : [],
      from: fromTime,
      fromAmPm,
      to: toTime,
      toAmPm,
      startWeekday: shop.StartWorkWeekday ?? undefined,
      endWeekday: shop.EndWorkWeekday ?? undefined,
      floor: shop.Floor ?? undefined,
      phone: shop.PhoneNumber ?? '',
      orderId: shop.OrderId ?? '',
      mapId: shop.MappedInId ?? '',
      url: shop.URL ?? '',
      facebook: shop.FacebookURL ?? '',
      instagram: shop.InstagramURL ?? '',
      topStoreOrderId: shop.TopStoreOrderId ?? '',
      topShop: !!shop.IsTop,
      state: (shop.State === 'Active' ? '1' : '0') as '1' | '0',
      view: shop.BigView ? 'big' : 'slim',
      bigViewUrl: shop.BigViewURL ?? '',
    });
  }, [shop, form]);

  // синк таба вида
  const formView = (Form.useWatch('view', form) as 'slim' | 'big') ?? 'slim';
  useEffect(() => setViewTab(formView), [formView]);

  const initialValues: Values = useMemo(
    () => ({
      translations: { en: {}, am: {} },
      hasSale: false,
      fromAmPm: 'AM',
      toAmPm: 'AM',
      view: 'slim',
      state: '1',
    }),
    [],
  );

  const onFinish = async (values: Values) => {
    // @ts-ignore
    const payload = mapShopFormToPayload({ ...values, id: shopId });

    const { data } = await api.post('/Shop/UpdateShop', payload);
    if (data?.HasError) {
      messageApi.error(data.Message || 'Update shop error');
      return;
    }
    const resultId: string = shopId || data?.Data?.Id || data?.Data?.ShopId || data?.Data || '';
    if (!resultId) {
      messageApi.error('Не удалось определить Id магазина для загрузки изображений');
      return;
    }

    const groups: Array<{ type: ImageEntityType; files: File[] }> = [
      { type: 'ShopLogo', files: extractFiles(logo) },
      { type: 'ShopImage', files: extractFiles(cover) },
      { type: 'ShopImage', files: extractFiles(gallery) },
      { type: 'ShopCategoryPreview', files: extractFiles(listFiles) },
      { type: 'ShopTop', files: extractFiles(bottomSlim) },
      { type: 'ShopTop', files: extractFiles(bottomBig) },
    ];

    try {
      await Promise.all(groups.map(({ type, files }) => uploadMany(resultId, type, files)));
      messageApi.success(data.Message || 'Shop updated & images synced');
    } catch {
      messageApi.error('Магазин обновлён, но загрузка изображений частично/полностью упала');
    }
  };

  return (
    <div style={{ paddingRight: 8 }}>
      <CategoryShopDrawer open={openCategory} onClose={() => setOpenCategory(false)} />
      <FilterShopDrawer open={openFilter} onClose={() => setOpenFilter(false)} />

      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onFinish={onFinish}
        style={{ minHeight: '100%' }}
      >
        <Row justify="end" style={{ marginBottom: 8, background: '#f7f7f8', paddingTop: 8 }}>
          <Col>
            <Button htmlType="submit" title="Save" />
          </Col>
        </Row>

        <Row gutter={16}>
          {/* Левый верхний */}
          <Col xs={24} lg={12}>
            <Card styles={{ body: { padding: 16 } }}>
              <Tabs
                activeKey={activeLangTop}
                onChange={(k) => setActiveLangTop(k as Lang)}
                items={[
                  { key: 'en', label: 'English' },
                  { key: 'am', label: 'Armenia' },
                ]}
              />
              {activeLangTop === 'en' ? (
                <>
                  <Form.Item name={['translations', 'en', 'fullName']} label="Full Name">
                    <Input size="large" placeholder="Type here" />
                  </Form.Item>
                  <Form.Item name={['translations', 'en', 'description']} label="Description">
                    <TextArea autoSize={{ minRows: 6 }} placeholder="Type here" />
                  </Form.Item>
                </>
              ) : (
                <>
                  <Form.Item name={['translations', 'am', 'fullName']} label="Full Name">
                    <Input size="large" placeholder="Type here" />
                  </Form.Item>
                  <Form.Item name={['translations', 'am', 'description']} label="Description">
                    <TextArea autoSize={{ minRows: 6 }} placeholder="Type here" />
                  </Form.Item>
                </>
              )}
            </Card>
          </Col>

          {/* Правый верхний — Uploads */}
          <Col xs={24} lg={12}>
            <Card styles={{ body: { padding: 16, position: 'relative', height: '346px' } }}>
              <Tabs
                activeKey={uploadTab}
                onChange={(k) => setUploadTab(k as any)}
                items={[
                  { key: 'logo', label: 'Logo' },
                  { key: 'cover', label: 'Cover Image' },
                  { key: 'gallery', label: 'Gallery' },
                ]}
              />
              {uploadTab === 'logo' && (
                <UploadList
                  fileList={logo}
                  sensor={sensor}
                  onDragEnd={onDragLogo}
                  onChange={onChangeLogo}
                  accept="image/*"
                />
              )}
              {uploadTab === 'cover' && (
                <UploadList
                  fileList={cover}
                  sensor={sensor}
                  onDragEnd={onDragCover}
                  onChange={onChangeCover}
                  accept="image/*"
                />
              )}
              {uploadTab === 'gallery' && (
                <UploadList
                  fileList={gallery}
                  sensor={sensor}
                  onDragEnd={onDragGallery}
                  onChange={onChangeGallery}
                  accept="image/*"
                  multiple
                />
              )}
            </Card>
          </Col>

          {/* Левый средний */}
          <Col xs={24} lg={12}>
            <Card styles={{ body: { padding: 16 } }} style={{ marginTop: 16 }}>
              <Tabs
                activeKey={activeLangBottom}
                onChange={(k) => setActiveLangBottom(k as Lang)}
                items={[
                  { key: 'en', label: 'English' },
                  { key: 'am', label: 'Armenia' },
                ]}
              />
              <Row gutter={12} align="middle">
                <Col flex="auto">
                  <Form.Item
                    name={['translations', activeLangBottom, 'saleSize']}
                    label="Sale Size"
                  >
                    <Input size="large" placeholder="Type here" />
                  </Form.Item>
                </Col>
                <Col>
                  <Form.Item name="hasSale" label=" " valuePropName="checked">
                    <Checkbox>Has Sale</Checkbox>
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item
                name={['translations', activeLangBottom, 'saleDescription']}
                label="Sale Description"
              >
                <TextArea autoSize={{ minRows: 4 }} placeholder="Type here" />
              </Form.Item>
            </Card>
          </Col>

          {/* Правый средний */}
          <Col xs={24} lg={12}>
            <Card styles={{ body: { padding: 16, height: '308px' } }} style={{ marginTop: 16 }}>
              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item name="category" label="Shop Category">
                    <Select
                      options={categories}
                      placeholder="Select"
                      size="large"
                      dropdownRender={(menu) => (
                        <>
                          {menu}
                          <Divider style={{ margin: '8px 0' }} />
                          <div style={{ padding: 8 }}>
                            <AntButton
                              type="text"
                              style={{ color: '#e65896', padding: 0 }}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => setOpenCategory(true)}
                            >
                              + Add Category
                            </AntButton>
                          </div>
                        </>
                      )}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="filters" label="Shop Filters">
                    <Select
                      mode="multiple"
                      options={filterOptions}
                      placeholder="Select"
                      size="large"
                      dropdownRender={(menu) => (
                        <>
                          {menu}
                          <Divider style={{ margin: '8px 0' }} />
                          <div style={{ padding: 8 }}>
                            <AntButton
                              type="text"
                              style={{ color: '#e65896', padding: 0 }}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => setOpenFilter(true)}
                            >
                              + Add Category
                            </AntButton>
                          </div>
                        </>
                      )}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={12} align="middle">
                <Col span={12}>
                  <div style={{ fontWeight: 600, marginBottom: 6 }}>From</div>
                  <Row gutter={8} align="middle">
                    <Col flex="auto">
                      <Form.Item name="from" style={{ marginBottom: 0 }}>
                        <TimePicker format="HH:mm" size="small" style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col>
                      <Form.Item name="fromAmPm" style={{ marginBottom: 0 }}>
                        <Select
                          size="small"
                          options={[{ value: 'AM' }, { value: 'PM' }]}
                          style={{ width: 80 }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>

                <Col span={12}>
                  <div style={{ fontWeight: 600, marginBottom: 6 }}>To</div>
                  <Row gutter={8} align="middle">
                    <Col flex="auto">
                      <Form.Item name="to" style={{ marginBottom: 0 }}>
                        <TimePicker format="HH:mm" size="small" style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col>
                      <Form.Item name="toAmPm" style={{ marginBottom: 0 }}>
                        <Select
                          size="small"
                          options={[{ value: 'AM' }, { value: 'PM' }]}
                          style={{ width: 80 }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>

              <Row gutter={12}>
                <Col span={8}>
                  <Form.Item name="startWeekday" label="Start Work Weekday">
                    <Select options={weekdays} placeholder="Select" size="large" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="endWeekday" label="End Work Weekday">
                    <Select options={weekdays} placeholder="Select" size="large" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="floor" label="Floor">
                    <Select options={floors} placeholder="Select" size="large" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* Левый нижний */}
          <Col xs={24} lg={12}>
            <Card styles={{ body: { padding: 16 } }} style={{ marginTop: 16 }}>
              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item name="phone" label="Phone Number">
                    <Input size="large" placeholder="Phone Number" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="orderId" label="Order ID">
                    <Input size="large" placeholder="Order ID" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="mapId" label="Map ID">
                    <Input size="large" placeholder="Map ID" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="url" label="URL">
                    <Input size="large" placeholder="URL" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="facebook" label="Facebook URL">
                    <Input size="large" placeholder="Facebook URL" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="instagram" label="Instagram URL">
                    <Input size="large" placeholder="Instagram URL" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="topStoreOrderId" label="Top Store Order ID">
                    <Input size="large" placeholder="Top Store Order ID" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="topShop" label=" " valuePropName="checked">
                    <Checkbox>Top Shop</Checkbox>
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* Правый нижний — View + нижние аплоады */}
          <Col xs={24} lg={12}>
            <Card styles={{ body: { padding: 16, height: '344px' } }} style={{ marginTop: 16 }}>
              <Tabs
                activeKey={viewTab}
                onChange={(k) => {
                  const v = k as 'slim' | 'big';
                  setViewTab(v);
                  form.setFieldValue('view', v);
                }}
                items={[
                  {
                    key: 'slim',
                    label: 'Slim View',
                    children: (
                      <>
                        <Row gutter={12}>
                          <Col span={24}>
                            <Form.Item name="state" label="State">
                              <Select
                                size="large"
                                options={[
                                  { value: '1', label: 'Active' },
                                  { value: '0', label: 'Inactive' },
                                ]}
                              />
                            </Form.Item>
                          </Col>
                        </Row>
                        <UploadList
                          draggerSize="small"
                          fileList={bottomSlim}
                          sensor={sensor}
                          onDragEnd={onDragBottomSlim}
                          onChange={onChangeBottomSlim}
                          accept="image/*"
                        />
                      </>
                    ),
                  },
                  {
                    key: 'big',
                    label: 'Big View',
                    children: (
                      <>
                        <Row gutter={12}>
                          <Col span={12}>
                            <Form.Item name="state" label="State">
                              <Select
                                size="large"
                                options={[
                                  { value: '1', label: 'Active' },
                                  { value: '0', label: 'Inactive' },
                                ]}
                              />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item name="bigViewUrl" label="URL">
                              <Input size="large" placeholder="Type here" />
                            </Form.Item>
                          </Col>
                        </Row>
                        <UploadList
                          draggerSize="small"
                          fileList={bottomBig}
                          sensor={sensor}
                          onDragEnd={onDragBottomBig}
                          onChange={onChangeBottomBig}
                          accept="image/*"
                        />
                      </>
                    ),
                  },
                ]}
              />
            </Card>
          </Col>
        </Row>
      </Form>
    </div>
  );
};
