import { Routes } from '@app/providers/router/route.config';
import { Button, Checkbox, DatePicker, Form, Input, Select, type SelectProps } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import calendar from '../../../../../public/svg/calendar.svg';
import styles from '../styles/create-event.module.css';
import { FormMultiLang } from './create-event-form';
import { LoadingImage } from './create-event-loading-image';
import { ModalCreateCategory } from './modal-create-category';
import { kinoparkApi } from '@entities/kinopark/api/kinopark-api';
import { useQuery } from '@tanstack/react-query';

const { Option } = Select;

export const EditBlogEvent = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const showModal = () => {
    form.setFieldValue('__openAddCategory', true);
    setIsModalVisible(true);
  };

  const {
    data: categories,
    isLoading,
    refetch: refetchCategories,
    isFetched,
  } = useQuery({
    queryKey: ['kinopark-categories'],
    queryFn: kinoparkApi.getCategories,
    enabled: false,
  });
  // const { data, isLoading, refetch } = useQuery({
  //   queryKey: ["kinopark-categories"],
  //   queryFn: kinoparkApi.createEvent,
  //   enabled: false,
  // });

  const selectedCategories: string[] = Form.useWatch('categories', form) || [];

  const handleDropdown: SelectProps['onDropdownVisibleChange'] = (open) => {
    if (open && !isFetched) refetchCategories();
  };

  const handleDiscard = () => {
    navigate(Routes.BLOG_AND_EVENTS);
  };

  const handleFinish = (values: any) => {
    console.log('Form values:', values);
    console.log('Selected Categories:', values?.categories || []);
    navigate(Routes.BLOG_AND_EVENTS);
  };

  useEffect(() => {
    form.setFieldsValue({
      types: [],
      categories: [],
      isTop: false,
      link: '',
      eventDate: null,
    });
  }, [form]);

  return (
    <>
      <div className={styles.actions}>
        <Button type="default" className={styles.button_discard} onClick={handleDiscard}>
          Discard
        </Button>
        <Button
          type="default"
          className={styles.button_save}
          htmlType="submit"
          onClick={() => form.submit()}
        >
          Save
        </Button>
      </div>

      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <div className={styles.content}>
          <div className={styles.content_left}>
            <div className={styles.create_event_contrainer}>
              <div className={styles.selects}>
                <div className={styles.type_select}>
                  <Form.Item label="Type" name="types">
                    <Select
                      mode="multiple"
                      size="large"
                      style={{ width: 255 }}
                      placeholder="Select"
                    />
                  </Form.Item>
                </div>

                <div className={styles.category_select}>
                  <Form.Item label="Category" name="categories">
                    <Select
                      mode="multiple"
                      size="large"
                      allowClear
                      style={{ width: 255 }}
                      className={styles.selectCategories}
                      maxTagCount={0}
                      maxTagPlaceholder={() => <span>Checked: {selectedCategories.length}</span>}
                      placeholder="Select"
                      loading={isLoading}
                      onDropdownVisibleChange={handleDropdown}
                      dropdownRender={(menu) => (
                        <>
                          <div style={{ padding: 8 }}>{menu}</div>
                          <div
                            style={{
                              padding: '8px 12px',
                              cursor: 'pointer',
                              color: '#E65896',
                              fontWeight: 500,
                            }}
                            onClick={showModal}
                          >
                            + Add Category
                          </div>
                        </>
                      )}
                    >
                      {categories?.Data.Items.map((category: any) => (
                        <Option key={category.Id} value={category.Id}>
                          <Checkbox
                            checked={selectedCategories.includes(category.Id)}
                            style={{ pointerEvents: 'none', marginRight: 8 }}
                          />
                          {category.Name.en}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </div>
              </div>

              <ModalCreateCategory
                isModalVisible={isModalVisible}
                handleOk={() => {
                  form.setFieldValue('__openAddCategory', false);
                  refetchCategories();
                  setIsModalVisible(false);
                }}
                handleCancel={() => {
                  form.setFieldValue('__openAddCategory', false);
                  setIsModalVisible(false);
                }}
                refetchCategories={refetchCategories}
              />

              <div className={styles.date_and_checkbox}>
                <Form.Item name="eventDate" style={{ marginBottom: 0 }}>
                  <DatePicker
                    style={{ width: 255, height: 40 }}
                    placeholder="Event Date"
                    suffixIcon={<img src={calendar} />}
                  />
                </Form.Item>

                <div className={styles.is_top_container}>
                  <Form.Item
                    name="isTop"
                    valuePropName="checked"
                    className={styles.check_is_top}
                    style={{ marginBottom: 0 }}
                  >
                    <Checkbox>
                      <span className={styles.label_is_top}>Is Top</span>
                    </Checkbox>
                  </Form.Item>
                </div>
              </div>

              <div className={styles.link_input_container}>
                <Form.Item label="Link" name="link">
                  <Input placeholder="Video Link" style={{ width: 518, height: 48 }} />
                </Form.Item>
              </div>
            </div>

            <div className={styles.form_eng}>
              <LoadingImage />
            </div>
          </div>
          <FormMultiLang />
        </div>
      </Form>
    </>
  );
};
