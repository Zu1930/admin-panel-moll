import { Form, Input, Segmented } from 'antd';
import { useState } from 'react';
import styles from '../styles/create-event-form.module.css';

const { TextArea } = Input;

const LANGUAGES = ['English', 'Armenian'] as const;
type Lang = (typeof LANGUAGES)[number];
type FieldName = 'title' | 'description' | 'author' | 'MetaTitle' | 'MetaDescription';

export const FormMultiLang = () => {
  // const form = Form.useFormInstance();
  const [activeLang, setActiveLang] = useState<Lang>('English');
  type NamePath = (string | number)[];

  // useEffect(() => {
  //    const v = form.getFieldValue("multiLang");
  //   if (!v) {
  //     form.setFieldsValue({
  //       multiLang: {
  //         English: { title: "", description: "", author: "" },
  //         Armenian: { title: "", description: "", author: "" },
  //       },
  //     });
  //   }
  // }, [form]);

  const nameOf = (field: FieldName): NamePath => ['multiLang', activeLang as string, field];

  return (
    <div className={styles.container}>
      <div className={styles.tabHeader}>
        <Segmented
          options={[...LANGUAGES]}
          value={activeLang}
          onChange={(value) => setActiveLang(value as Lang)}
          className={styles.segmented}
        />
      </div>

      <div className={styles.formBlock}>
        <Form.Item layout="vertical" label="Title" name={nameOf('title')}>
          <TextArea placeholder="Type here" autoSize className={styles.titleTextContainer} />
        </Form.Item>

        <Form.Item layout="vertical" label="Description" name={nameOf('description')}>
          <TextArea placeholder="Type here" autoSize className={styles.descriptionTextContainer} />
        </Form.Item>
        <Form.Item layout="vertical" label="Meta title" name={nameOf('MetaTitle')}>
          <TextArea placeholder="Type here" autoSize className={styles.descriptionTextContainer} />
        </Form.Item>
        <Form.Item layout="vertical" label="Meta Description" name={nameOf('MetaDescription')}>
          <TextArea placeholder="Type here" autoSize className={styles.descriptionTextContainer} />
        </Form.Item>

        <Form.Item layout="vertical" label="Author" name={nameOf('author')}>
          <Input placeholder="Type here" className={styles.authorTextContainer} />
        </Form.Item>
      </div>
    </div>
  );
};
