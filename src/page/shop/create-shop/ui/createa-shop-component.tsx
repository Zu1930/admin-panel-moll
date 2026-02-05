import { FC, useEffect, useState } from 'react';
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

import { Button } from '@shared/ui/button';
import api from '@shared/services/axios';
import { mapShopFormToPayload } from './map-shop-payload';
import { CategoryShopDrawer } from '@widgets/category-shop-drawer';
import { FilterShopDrawer } from '@widgets/filter-shop-drawer';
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
  from?: string;
  to?: string;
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

// ==== Типы/хелперы для загрузки изображений ====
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
  fd.append('EntityType', args.entityType); // сервер ожидает строковое имя из енама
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

// =================================================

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

export const CreateShop: FC = () => {
  const [form] = Form.useForm<Values>();
  const { messageApi } = useHeader();

  // ===== uploads state (по слотам) =====
  const [logo, setLogo] = useState<UploadFile[]>([]);
  const [cover, setCover] = useState<UploadFile[]>([]);
  const [gallery, setGallery] = useState<UploadFile[]>([]);
  // @ts-ignore
  const [listFiles, setListFiles] = useState<UploadFile[]>([]);
  const [bottomSlim, setBottomSlim] = useState<UploadFile[]>([]);
  const [bottomBig, setBottomBig] = useState<UploadFile[]>([]);

  // dnd sensor + сортировка
  const sensor = useSensor(PointerSensor, { activationConstraint: { distance: 10 } });
  const { onDragEnd: onDragLogo } = useImageDrag(setLogo);
  const { onDragEnd: onDragCover } = useImageDrag(setCover);
  const { onDragEnd: onDragGallery } = useImageDrag(setGallery);
  // const { onDragEnd: onDragList } = useImageDrag(setListFiles);
  const { onDragEnd: onDragBottomSlim } = useImageDrag(setBottomSlim);
  const { onDragEnd: onDragBottomBig } = useImageDrag(setBottomBig);

  // onChange для каждого списка
  const onChangeLogo: UploadProps['onChange'] = ({ fileList }) => setLogo(fileList);
  const onChangeCover: UploadProps['onChange'] = ({ fileList }) => setCover(fileList);
  const onChangeGallery: UploadProps['onChange'] = ({ fileList }) => setGallery(fileList);
  // const onChangeList: UploadProps['onChange'] = ({ fileList }) => setListFiles(fileList);
  const onChangeBottomSlim: UploadProps['onChange'] = ({ fileList }) => setBottomSlim(fileList);
  const onChangeBottomBig: UploadProps['onChange'] = ({ fileList }) => setBottomBig(fileList);

  // ===== табы =====
  const [activeLangTop, setActiveLangTop] = useState<Lang>('en');
  const [activeLangBottom, setActiveLangBottom] = useState<Lang>('en');
  const [uploadTab, setUploadTab] = useState<'logo' | 'cover' | 'gallery'>('logo');
  const [viewTab, setViewTab] = useState<'slim' | 'big'>('slim');

  // ===== справочники =====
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
  }, []);

  const initialValues: Values = {
    translations: { en: {}, am: {} },
    hasSale: false,
    fromAmPm: 'AM',
    toAmPm: 'AM',
    view: 'slim',
    state: '1',
  };

  const onFinish = async (values: Values) => {
    const payload = mapShopFormToPayload(values);

    // 1) создаём магазин
    const { data } = await api.post('/Shop/CreateShop', payload);
    if (data?.HasError) {
      messageApi.error(data.Message || 'Create shop error');
      return;
    }

    // часто id лежит в Data/Id — подстройте при необходимости
    const shopId: string = data?.Data?.Id ?? data?.Data?.ShopId ?? data?.Data ?? '';
    if (!shopId) {
      messageApi.error('Не удалось получить Id магазина из ответа');
      return;
    }

    // 2) готовим группы файлов
    const groups: Array<{ type: ImageEntityType; files: File[] }> = [
      { type: 'ShopLogo', files: extractFiles(logo) }, // логотип
      { type: 'ShopImage', files: extractFiles(cover) }, // обложка
      { type: 'ShopImage', files: extractFiles(gallery) }, // галерея
      // @ts-ignore
      { type: 'ShopCategoryPreview', files: extractFiles(listFiles) }, // превью в списке/категории (если нужно)
      { type: 'ShopTop', files: extractFiles(bottomSlim) }, // нижний баннер Slim
      { type: 'ShopTop', files: extractFiles(bottomBig) }, // нижний баннер Big
      // при необходимости добавьте: { type: 'ShopLocationMap', files: ... }
      // и т.п.
    ];

    // 3) грузим изображения
    try {
      await Promise.all(groups.map(({ type, files }) => uploadMany(shopId, type, files)));
      messageApi.success(data.Message || 'Shop created & images uploaded');
    } catch {
      messageApi.error('Магазин создан, но загрузка изображений частично/полностью упала');
    }
  };

  return (
    <div style={{ paddingRight: 8 }}>
      {openCategory && (
        <CategoryShopDrawer open={openCategory} onClose={() => setOpenCategory(false)} />
      )}
      {openFilter && <FilterShopDrawer open={openFilter} onClose={() => setOpenFilter(false)} />}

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
          {/* Левый верхний блок */}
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
                    <Input placeholder="Type here" size="large" />
                  </Form.Item>
                  <Form.Item name={['translations', 'en', 'description']} label="Description">
                    <TextArea placeholder="Type here" autoSize={{ minRows: 6 }} />
                  </Form.Item>
                </>
              ) : (
                <>
                  <Form.Item name={['translations', 'am', 'fullName']} label="Full Name">
                    <Input placeholder="Type here" size="large" />
                  </Form.Item>
                  <Form.Item name={['translations', 'am', 'description']} label="Description">
                    <TextArea placeholder="Type here" autoSize={{ minRows: 6 }} />
                  </Form.Item>
                </>
              )}
            </Card>
          </Col>

          {/* Правый верхний блок — Uploads с табами */}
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

          {/* Левый средний блок */}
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
                    <Input placeholder="Type here" size="large" />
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
                <TextArea placeholder="Type here" autoSize={{ minRows: 4 }} />
              </Form.Item>
            </Card>
          </Col>

          {/* Правый средний блок */}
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
                      options={filterOptions}
                      placeholder="Select"
                      size="large"
                      mode="multiple"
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

          {/* Левый нижний блок */}
          <Col xs={24} lg={12}>
            <Card styles={{ body: { padding: 16 } }} style={{ marginTop: 16 }}>
              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item name="phone" label="Phone Number">
                    <Input placeholder="Phone Number" size="large" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="orderId" label="Order ID">
                    <Input placeholder="Order ID" size="large" />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item name="mapId" label="Map ID">
                    <Input placeholder="Map ID" size="large" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="url" label="URL">
                    <Input placeholder="URL" size="large" />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item name="facebook" label="Facebook URL">
                    <Input placeholder="Facebook URL" size="large" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="instagram" label="Instagram URL">
                    <Input placeholder="Instagram URL" size="large" />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item name="topStoreOrderId" label="Top Store Order ID">
                    <Input placeholder="Top Store Order ID" size="large" />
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

          {/* Правый нижний блок — View + нижние аплоады */}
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
                              <Input placeholder="Type here" size="large" />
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
