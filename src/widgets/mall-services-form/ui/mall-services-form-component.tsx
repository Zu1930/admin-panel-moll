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

// import { MallServices } from '@entities/mall-services/api/mall-services-types';
// import { useImageDrag } from '@features/upload/lib';
// import { UploadList } from '@widgets/upload-list';

// const { Item } = Form;
// const { Title } = Typography;

// interface MallServicesFromPorps {
//   form: FormInstance<MallServices>;
// }

// export const MallServicesForm: FC<MallServicesFromPorps> = () => {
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
//             <Item label='Button Redirect URL'>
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
import {
  Checkbox,
  Flex,
  Form,
  FormInstance,
  Input,
  Select,
  Typography,
  UploadProps,
  Button,
} from 'antd';
import Dragger from 'antd/es/upload/Dragger';
import { InboxOutlined } from '@ant-design/icons';

const { Item } = Form;
const { Title } = Typography;

type I18n = { am: string; en: string };

type MallServicesDTO = {
  Title: I18n;
  Description: I18n;
  OrderId: number;
  ButtonAvailability: boolean;
  ButtonText: I18n;
  ButtonRedirectURL: string;
  Status: number;
  ImageUrl?: string; // для edit
};

interface MallServicesFormProps {
  form: FormInstance<any>;
  initialData?: Partial<MallServicesDTO>;
}

export const MallServicesForm: FC<MallServicesFormProps> = ({ form, initialData }) => {
  // ---- single image ----
  const [setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null); // File | URL из initialData

  const uploadProps: UploadProps = {
    accept: 'image/*',
    showUploadList: false,
    beforeUpload: (f) => {
      // @ts-ignore
      setFile(f);
      setPreviewUrl(URL.createObjectURL(f));
      form.setFieldValue('Image', f); // кладём File в форму
      return false; // не загружать автоматически
    },
  };

  // ---- i18n локальные состояния + sync в Form ----
  const [title, setTitle] = useState<I18n>({ am: '', en: '' });
  const [description, setDescription] = useState<I18n>({ am: '', en: '' });
  const [buttonText, setButtonText] = useState<I18n>({ am: '', en: '' });

  useEffect(() => void form.setFieldValue('Title', title), [title]);
  useEffect(() => void form.setFieldValue('Description', description), [description]);
  useEffect(() => void form.setFieldValue('ButtonText', buttonText), [buttonText]);

  // ---- hydrate edit ----
  useEffect(() => {
    if (!initialData) return;

    form.setFieldsValue({
      OrderId: initialData.OrderId,
      ButtonAvailability: initialData.ButtonAvailability,
      ButtonRedirectURL: initialData.ButtonRedirectURL,
      Status: initialData.Status,
    });

    if (initialData.Title) setTitle(initialData.Title);
    if (initialData.Description) setDescription(initialData.Description);
    if (initialData.ButtonText) setButtonText(initialData.ButtonText);

    if (initialData.ImageUrl) {
      setPreviewUrl(initialData.ImageUrl);
      form.setFieldValue('Image', null); // пока файл не выбран — ничего не посылаем
    }
  }, [initialData]);

  const statusOptions = [
    { label: 'Inactive', value: 0 },
    { label: 'Active', value: 1 },
  ];

  const removeImage = () => {
    // @ts-ignore
    setFile(null);
    setPreviewUrl(null);
    form.setFieldValue('Image', null);
  };

  return (
    <Flex vertical style={{ width: '100%', height: '100vh' }}>
      <Form layout="vertical" style={{ width: '100%' }} form={form}>
        <Item name="Title" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="Description" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="ButtonText" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="Image" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        {/* скрытые — регистрируем ключи */}
        <Item name="Title" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="Description" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="ButtonText" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="Image" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>

        <Flex justify="space-between" gap="small">
          {/* Settings */}
          <Flex
            vertical
            style={{ width: '100%', background: '#fff', borderRadius: 8, padding: 16 }}
          >
            <Title level={5}>Settings</Title>

            <Item label="Order ID" name="OrderId" rules={[{ required: true }]}>
              <Input size="large" inputMode="numeric" />
            </Item>

            <Item label="Status" name="Status" rules={[{ required: true }]}>
              <Select size="large" options={statusOptions} placeholder="Select" />
            </Item>

            <Item label="Button Redirect URL" name="ButtonRedirectURL">
              <Input size="large" placeholder="https://example.com" />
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
              <Item name="ButtonAvailability" valuePropName="checked" noStyle>
                <Checkbox>Button availability</Checkbox>
              </Item>
            </Flex>
          </Flex>

          {/* Single image */}
          <Flex
            vertical
            style={{ width: '100%', background: '#fff', borderRadius: 8, padding: 16 }}
          >
            <Title level={5}>Mall services image</Title>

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

        {/* I18n */}
        <Flex justify="space-between" gap="small" style={{ marginTop: 8 }}>
          {/* Armenian */}
          <Flex
            vertical
            style={{ width: '100%', background: '#fff', borderRadius: 8, padding: 16 }}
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
                value={description.am}
                onChange={(e) => setDescription((s) => ({ ...s, am: e.target.value }))}
              />
            </Item>
            <Item label="Button Text">
              <Input.TextArea
                value={buttonText.am}
                onChange={(e) => setButtonText((s) => ({ ...s, am: e.target.value }))}
              />
            </Item>
          </Flex>

          {/* English */}
          <Flex
            vertical
            style={{ width: '100%', background: '#fff', borderRadius: 8, padding: 16 }}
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
                value={description.en}
                onChange={(e) => setDescription((s) => ({ ...s, en: e.target.value }))}
              />
            </Item>
            <Item label="Button Text">
              <Input.TextArea
                value={buttonText.en}
                onChange={(e) => setButtonText((s) => ({ ...s, en: e.target.value }))}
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
