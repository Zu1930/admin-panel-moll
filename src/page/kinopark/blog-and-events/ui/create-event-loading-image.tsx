import { UploadOutlined } from '@ant-design/icons';
import { Button, message, Segmented, Upload } from 'antd';
import Dragger from 'antd/es/upload/Dragger';
import { useState } from 'react';
import { useUploadImage } from '../hooks/useUploadImage';
import styles from '../styles/create-event-loading-image.module.css';

type event = 'Event Top' | 'Event Image';

export const LoadingImage = () => {
  const [activeEvent, setActiveEvent] = useState<event>('Event Top');
  const { mutate } = useUploadImage();

  const handleUpload = (file: File) => {
    mutate(
      {
        file,
      },
      {
        onSuccess: () => {
          message.success('Фото успешно загружено');
        },
        onError: () => {
          message.error('Ошибка при загрузке');
        },
      },
    );
  };

  return (
    <div className={styles.loading_image_container}>
      <Segmented
        options={['Event Top', 'Event Image']}
        value={activeEvent}
        onChange={(value) => setActiveEvent(value as event)}
        style={{ marginBottom: '8px' }}
      />
      <div>
        {activeEvent === 'Event Top' && (
          <Dragger>
            <Upload listType="picture" customRequest={() => handleUpload}>
              <Button type="primary" icon={<UploadOutlined />}>
                Upload
              </Button>
            </Upload>
          </Dragger>
        )}
      </div>
    </div>
  );
};
