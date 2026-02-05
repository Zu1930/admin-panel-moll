import { InboxOutlined } from '@ant-design/icons';
import { uploadImage } from '@shared/services/upload-image';
import { Button } from '@shared/ui/button';
import { Drawer } from '@shared/ui/drawer';
import { Button as AntButton, Flex, UploadProps } from 'antd';
import Dragger from 'antd/es/upload/Dragger';
import { FC, useState } from 'react';

interface CreateMessageDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const ApplicationPosterDrawer: FC<CreateMessageDrawerProps> = ({ open, onClose }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const uploadProps: UploadProps = {
    accept: 'image/*',
    multiple: false,
    showUploadList: false,
    beforeUpload: (file) => {
      if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setFile(file);
    },
  };

  const removeImage = () => {
    if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFile(null);
  };

  const onSubmit = () => {
    uploadImage({
      file: file as File,
      entityId: '000000000000000000000000',
      entityType: 34,
      orderPosition: 0,
    });
    onClose();
  };

  return (
    <Drawer
      title="Application Poster"
      open={open}
      onClose={onClose}
      // @ts-ignor
    >
      {previewUrl ? (
        <div>
          <img src={previewUrl} alt="preview" style={{ height: '450px', width: '100%' }} />
          <AntButton
            type="text"
            danger
            style={{ position: 'absolute', top: 8, right: 8 }}
            onClick={removeImage}
          >
            Remove
          </AntButton>
        </div>
      ) : (
        <Flex style={{ height: '250px', width: '700px' }}>
          <Dragger {...uploadProps} style={{ height: '250px', width: '680px' }}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">Click or drag file to this area to upload</p>
          </Dragger>
        </Flex>
      )}
      <Flex justify="flex-end" style={{ marginTop: '24px' }}>
        <Button title="Upload file" disabled={!file} onClick={onSubmit} />
      </Flex>
    </Drawer>
  );
};
