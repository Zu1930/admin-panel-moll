import { FC, useMemo, useState } from 'react';
import { Form, Upload, Segmented, Button, Flex, Image, Typography } from 'antd';
import type { FormInstance, UploadFile, UploadProps } from 'antd';
import { InboxOutlined, DeleteOutlined } from '@ant-design/icons';

type SegmentKey = 'logo' | 'cover' | 'list';
type Segment = {
  key: SegmentKey;
  label: string;
  name: (string | number)[];
  hint?: string;
  height?: number;
};

const defaultSegments: Segment[] = [
  { key: 'logo', label: 'Logo', name: ['media', 'logo'], hint: 'Recommended 1:1', height: 320 },
  {
    key: 'cover',
    label: 'Cover Image',
    name: ['media', 'cover'],
    hint: 'Recommended 16:9',
    height: 320,
  },
  { key: 'list', label: 'List????', name: ['media', 'list'], hint: 'Recommended 4:3', height: 320 },
];

const fileUrl = (f: UploadFile) =>
  f.url || f.thumbUrl || (f.originFileObj ? URL.createObjectURL(f.originFileObj) : '');
// @ts-ignore
const norm: NonNullable<UploadProps['getValueFromEvent']> = (e) =>
  Array.isArray(e) ? e : e?.fileList?.slice(0);

export const SegmentedImageUpload: FC<{
  form: FormInstance;
  segments?: Segment[];
  initial?: SegmentKey;
}> = ({ form, segments = defaultSegments, initial = 'logo' }) => {
  const [seg, setSeg] = useState<SegmentKey>(initial);
  const current = useMemo(() => segments.find((s) => s.key === seg)!, [segments, seg]);
  // @ts-ignore
  const setList = (name: (string | number)[], list: UploadFile[]) => {
    // form.setFieldsValue({ [name[0] as string]: { [name[1] as string]: list } });
  };

  return (
    <Flex vertical style={{ background: '#fff', borderRadius: 12, padding: 16, width: '100%' }}>
      <Segmented
        value={seg}
        onChange={(v) => setSeg(v as SegmentKey)}
        options={segments.map((s) => ({ label: s.label, value: s.key }))}
        size="large"
        style={{ marginBottom: 12, background: '#f3f4f6', padding: 4, borderRadius: 12 }}
      />

      {/* watcher */}
      <Form.Item noStyle shouldUpdate>
        {() => {
          const files: UploadFile[] = form.getFieldValue(current.name) || [];
          const file = files[0];
          const height = current.height ?? 320;

          return (
            <Form.Item
              name={current.name}
              valuePropName="fileList"
              getValueFromEvent={norm}
              style={{ marginBottom: 0 }}
            >
              <Upload
                accept="image/*"
                beforeUpload={() => false}
                multiple={false}
                showUploadList={false}
                maxCount={1}
                fileList={files}
                onChange={({ fileList }) => setList(current.name, fileList)}
                style={{ width: '100%' }}
              >
                {file ? (
                  // PREVIEW
                  <div
                    style={{
                      height,
                      border: '1px solid var(--ant-color-border)',
                      borderRadius: 8,
                      background: '#f7f8fa',
                      position: 'relative',
                      overflow: 'hidden',
                      width: '100%',
                    }}
                  >
                    <Image
                      src={fileUrl(file)}
                      alt="preview"
                      preview={false}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                    <Button
                      danger
                      icon={<DeleteOutlined />}
                      onClick={(e) => {
                        e.preventDefault();
                        setList(current.name, []);
                      }}
                      style={{ position: 'absolute', right: 12, bottom: 12 }}
                    >
                      Remove
                    </Button>
                    {/* клик по блоку = Replace */}
                  </div>
                ) : (
                  // DROPZONE
                  <div
                    style={{
                      height,
                      border: '1px dashed var(--ant-color-border)',
                      borderRadius: 8,
                      background: '#f7f8fa',
                      display: 'grid',
                      placeItems: 'center',
                      width: '100%',
                    }}
                  >
                    <div style={{ textAlign: 'center' }}>
                      <InboxOutlined style={{ fontSize: 28 }} />
                      <Typography.Paragraph style={{ marginTop: 8 }}>
                        Click or drag file to this area to upload
                      </Typography.Paragraph>
                      {current.hint && (
                        <Typography.Text type="secondary">{current.hint}</Typography.Text>
                      )}
                    </div>
                  </div>
                )}
              </Upload>
            </Form.Item>
          );
        }}
      </Form.Item>
    </Flex>
  );
};
