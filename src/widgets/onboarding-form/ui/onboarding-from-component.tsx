// import { FC, useState } from 'react';
// import {
//   Checkbox,
//   Flex,
//   Form,
//   FormInstance,
//   Input,
//   Typography,
//   UploadFile,
//   UploadProps,
// } from 'antd';
// import { PointerSensor, useSensor } from '@dnd-kit/core';

// import { useImageDrag } from '@features/upload/lib';
// import { UploadList } from '@widgets/upload-list';
// import { Onboarding } from '@entities/onboarding/api/onboarding-types';

// const { Item } = Form;
// const { Title } = Typography;

// interface OnboardingFromPorps {
//   form: FormInstance<Onboarding>;
// }

// export const OnboardingForm: FC<OnboardingFromPorps> = () => {
//   const [fileList, setFileList] = useState<UploadFile[]>([]);

//   const sensor = useSensor(PointerSensor, {
//     activationConstraint: { distance: 10 },
//   });

//   const { onDragEnd } = useImageDrag(setFileList);

//   const onChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
//     setFileList(newFileList);
//   };

//   return (
//     <Flex vertical style={{ width: '100%', height: '100vh' }}>
//       <Form layout='vertical' style={{ width: '100%' }}>
//         <Flex justify='space-between' gap='small'>
//           <Flex
//             vertical
//             style={{
//               width: '100%',
//               backgroundColor: '#FFFF',
//               borderRadius: '8px',
//               padding: '16px',
//             }}
//           >
//             <Title level={5}>Settings</Title>
//             <Item label='Order ID'>
//               <Input size='large' />
//             </Item>
//             <Item label='Status'>
//               <Input size='large' />
//             </Item>
//             <Flex
//               style={{
//                 border: '1px solid #d9d9d9',
//                 borderRadius: '8px',
//                 padding: '5px',
//                 height: '40px',
//                 display: 'flex',
//                 alignItems: 'center',
//               }}
//             >
//               <Checkbox>Button availability</Checkbox>
//             </Flex>
//           </Flex>
//           <Flex
//             vertical
//             style={{
//               width: '100%',
//               backgroundColor: '#FFFF',
//               borderRadius: '8px',
//               padding: '16px',
//               overflow: 'hidden',
//             }}
//           >
//             <Title level={5}>Mall services image</Title>
//             <UploadList
//               fileList={fileList}
//               sensor={sensor}
//               onDragEnd={onDragEnd}
//               onChange={onChange}
//             />
//           </Flex>
//         </Flex>
//         <Flex justify='space-between' gap='small' style={{ marginTop: '8px' }}>
//           <Flex
//             vertical
//             style={{
//               width: '100%',
//               backgroundColor: '#FFFF',
//               borderRadius: '8px',
//               padding: '16px',
//             }}
//           >
//             <Title level={5}>Armenian</Title>
//             <Item label='Title'>
//               <Input placeholder='Type here' />
//             </Item>
//             <Item label='Description'>
//               <Input placeholder='Type here' />
//             </Item>
//             <Item label='Button Text'>
//               <Input.TextArea placeholder='Type here' />
//             </Item>
//           </Flex>
//           <Flex
//             vertical
//             style={{
//               width: '100%',
//               backgroundColor: '#FFFF',
//               borderRadius: '8px',
//               padding: '16px',
//             }}
//           >
//             <Title level={5}>English</Title>
//             <Item label='Title'>
//               <Input placeholder='Type here' />
//             </Item>
//             <Item label='Description'>
//               <Input placeholder='Type here' />
//             </Item>
//             <Item label='Button Text'>
//               <Input.TextArea placeholder='Type here' />
//             </Item>
//           </Flex>
//         </Flex>
//       </Form>
//     </Flex>
//   );
// };
import { FC, useEffect, useState } from 'react';
import { Checkbox, Flex, Form, FormInstance, Input, Typography, UploadProps, Button } from 'antd';
import Dragger from 'antd/es/upload/Dragger';
import { InboxOutlined } from '@ant-design/icons';

const { Item } = Form;
const { Title } = Typography;

interface OnboardingFromProps {
  form: FormInstance<any>;
}

export const OnboardingForm: FC<OnboardingFromProps> = ({ form }) => {
  // i18n локально + синк в форму
  const [title, setTitle] = useState({ am: '', en: '' });
  const [desc, setDesc] = useState({ am: '', en: '' });
  const [btnTitle, setBtnTitle] = useState({ am: '', en: '' });

  useEffect(() => void form.setFieldValue('Title', title), [title]);
  useEffect(() => void form.setFieldValue('Description', desc), [desc]);
  useEffect(() => void form.setFieldValue('ButtonTitle', btnTitle), [btnTitle]);

  // ---- single image (manual) ----
  // @ts-ignore
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const uploadProps: UploadProps = {
    accept: 'image/*',
    showUploadList: false,
    beforeUpload: (f) => {
      // превью фиксированного размера
      const url = URL.createObjectURL(f);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(url);

      setFile(f);
      form.setFieldValue('ImageFile', f); // кладём файл в форму
      return false; // не загружать автоматически
    },
  };

  const removeImage = () => {
    if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFile(null);
    form.setFieldValue('ImageFile', null);
  };

  return (
    <Flex vertical style={{ width: '100%', height: '100vh' }}>
      <Form layout="vertical" style={{ width: '100%' }} form={form}>
        {/* регистрируем ключи, чтобы попали в validateFields */}
        <Item name="Title" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="Description" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="ButtonTitle" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="ImageFile" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>

        <Flex justify="space-between" gap="small">
          {/* Settings */}
          <Flex
            vertical
            style={{ width: '100%', backgroundColor: '#FFFF', borderRadius: 8, padding: 16 }}
          >
            <Title level={5}>Settings</Title>
            <Item label="Order ID" name="OrderId" rules={[{ required: true }]}>
              <Input size="large" inputMode="numeric" />
            </Item>
            <Flex
              style={{
                border: '1px solid #d9d9d9',
                borderRadius: 8,
                padding: 5,
                height: 40,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Item name="ButtonVisible" valuePropName="checked" noStyle>
                <Checkbox>Button availability</Checkbox>
              </Item>
            </Flex>
          </Flex>

          {/* Single image */}
          <Flex
            vertical
            style={{ width: '100%', backgroundColor: '#FFFF', borderRadius: 8, padding: 16 }}
          >
            <Title level={5}>Onboarding image</Title>
            <Item label={false}>
              {previewUrl ? (
                <div style={imgWrapper}>
                  <img src={previewUrl} alt="preview" style={imgStyle} />
                  <Button
                    type="text"
                    danger
                    style={{ position: 'absolute', top: 8, right: 8 }}
                    onClick={removeImage}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <Dragger {...uploadProps} style={dragStyle}>
                  <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                  </p>
                  <p className="ant-upload-text">Click or drag file to this area to upload</p>
                </Dragger>
              )}
            </Item>
          </Flex>
        </Flex>

        {/* Armenian / English */}
        <Flex justify="space-between" gap="small" style={{ marginTop: 8 }}>
          <Flex
            vertical
            style={{ width: '100%', backgroundColor: '#FFFF', borderRadius: 8, padding: 16 }}
          >
            <Title level={5}>Armenian</Title>
            <Item label="Title">
              <Input
                value={title.am}
                onChange={(e) => setTitle((s) => ({ ...s, am: e.target.value }))}
              />
            </Item>
            <Item label="Description">
              <Input
                value={desc.am}
                onChange={(e) => setDesc((s) => ({ ...s, am: e.target.value }))}
              />
            </Item>
            <Item label="Button Text">
              <Input.TextArea
                value={btnTitle.am}
                onChange={(e) => setBtnTitle((s) => ({ ...s, am: e.target.value }))}
              />
            </Item>
          </Flex>

          <Flex
            vertical
            style={{ width: '100%', backgroundColor: '#FFFF', borderRadius: 8, padding: 16 }}
          >
            <Title level={5}>English</Title>
            <Item label="Title">
              <Input
                value={title.en}
                onChange={(e) => setTitle((s) => ({ ...s, en: e.target.value }))}
              />
            </Item>
            <Item label="Description">
              <Input
                value={desc.en}
                onChange={(e) => setDesc((s) => ({ ...s, en: e.target.value }))}
              />
            </Item>
            <Item label="Button Text">
              <Input.TextArea
                value={btnTitle.en}
                onChange={(e) => setBtnTitle((s) => ({ ...s, en: e.target.value }))}
              />
            </Item>
          </Flex>
        </Flex>
      </Form>
    </Flex>
  );
};

// фиксированный контейнер, чтобы не «прыгало»
const dragStyle: React.CSSProperties = {
  width: '100%',
  height: 360,
  background: '#f6f7fb',
  borderRadius: 12,
  border: '1px dashed #e6e8ef',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
const imgWrapper: React.CSSProperties = {
  position: 'relative',
  width: '100%',
  height: 360,
  background: '#f6f7fb',
  borderRadius: 12,
  border: '1px dashed #e6e8ef',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
};
const imgStyle: React.CSSProperties = {
  maxWidth: '100%',
  maxHeight: '100%',
  objectFit: 'contain',
};
