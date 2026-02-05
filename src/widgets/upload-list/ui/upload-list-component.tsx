import { InboxOutlined } from '@ant-design/icons';
import { DndContext, DragEndEvent, SensorDescriptor } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { DraggableUploadListItem } from '@widgets/draggable-upload-list-item/ui/draggeble-upload-list-item-component';
import { Flex, Upload, UploadFile } from 'antd';
import type { UploadChangeParam } from 'antd/es/upload';
import { FC, useCallback, useMemo } from 'react';
import styles from './upload-list.module.css';

const { Dragger } = Upload;

interface UploadListProps {
  fileList: UploadFile[];
  sensor: SensorDescriptor<{ activationConstraint: { distance: number } }>;
  onDragEnd: ({ active, over }: DragEndEvent) => void;
  onChange: (info: UploadChangeParam<UploadFile<File>>) => void;
  accept?: string;
  multiple?: boolean;
  /** управляет размером драггера */
  draggerSize?: 'normal' | 'small';
}

const ensureThumb = (f: UploadFile) => {
  if (!f.thumbUrl && !f.url && f.originFileObj) {
    try {
      (f as any).thumbUrl = URL.createObjectURL(f.originFileObj as File);
    } catch {}
  }
  return f;
};

export const UploadList: FC<UploadListProps> = ({
  fileList,
  sensor,
  onDragEnd,
  onChange,
  accept = 'image/*',
  multiple,
  draggerSize = 'normal',
}) => {
  const handleRemove = (file: UploadFile) => {
    const next = fileList.filter((f) => f.uid !== file.uid);
    const info: UploadChangeParam<UploadFile<File>> = {
      file: { ...file, status: 'removed' },
      fileList: next,
      event: undefined,
    };
    onChange(info);
  };

  const handleChange = useCallback(
    (info: UploadChangeParam<UploadFile<File>>) => {
      const normalized = (info.fileList ?? []).map((f) =>
        ensureThumb({
          ...f,
          status: f.status === 'removed' ? 'removed' : 'done',
        }),
      );
      onChange({ ...info, fileList: normalized });
    },
    [onChange],
  );

  // выбираем класс и высоту по варианту и пустоте списка
  const compact = fileList.length > 0;
  const draggerClass = useMemo(() => {
    if (draggerSize === 'small') {
      return compact ? styles.upload_drag_small_compact : styles.upload_drag_small;
    }
    return compact ? styles.upload_drag_normal_compact : styles.upload_drag_normal;
  }, [draggerSize, compact]);

  return (
    <Flex vertical>
      <DndContext sensors={[sensor]} onDragEnd={onDragEnd}>
        <SortableContext items={fileList.map((i) => i.uid)} strategy={verticalListSortingStrategy}>
          <Flex
            vertical
            style={{
              flex: 1,
              overflowY: 'auto',
              maxHeight: 132,
              marginBottom: 8,
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
          >
            {fileList.map((file, index) => (
              <DraggableUploadListItem
                key={file.uid}
                file={ensureThumb(file)}
                index={index}
                onRemove={() => handleRemove(file)}
              />
            ))}
          </Flex>
        </SortableContext>
      </DndContext>

      <Dragger
        accept={accept}
        multiple={multiple}
        showUploadList={false}
        beforeUpload={() => false}
        onChange={handleChange}
        className={draggerClass}
      >
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p className="ant-upload-text">Click or drag file to this area to upload</p>
      </Dragger>
    </Flex>
  );
};
