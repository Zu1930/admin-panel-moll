import { DeleteOutlined, FileImageOutlined } from '@ant-design/icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Progress, UploadFile } from 'antd';

interface DraggableUploadListItemProps {
  file: UploadFile<File>;
  index: number;
  onRemove?: () => void;
}

export const DraggableUploadListItem = ({
  file,
  index,
  onRemove,
}: DraggableUploadListItemProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: file.uid,
  });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    cursor: 'move',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    margin: 2,
    border: '1px solid #eee',
    borderRadius: 6,
    background: '#fff',
    opacity: isDragging ? 0.8 : 1,
  };

  const src = (file.thumbUrl as string) ?? (file.url as string) ?? '';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={isDragging ? 'is-dragging' : ''}
      {...attributes}
      {...listeners}
      title={file.name}
    >
      {/* Превью / заглушка */}
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 6,
          overflow: 'hidden',
          flex: '0 0 56px',
          background: '#f5f5f5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {src ? (
          <img
            src={src}
            alt={file.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            draggable={false}
          />
        ) : (
          <FileImageOutlined style={{ fontSize: 20, color: '#999' }} />
        )}
      </div>

      {/* Текстовая часть */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 28, color: '#999' }}>#{index + 1}</span>
          <span
            style={{
              flex: 1,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              fontSize: 13,
            }}
          >
            {file.name}
          </span>
        </div>

        {file.status === 'uploading' && typeof file.percent === 'number' && (
          <Progress percent={Math.round(file.percent)} size="small" style={{ margin: 0 }} />
        )}
      </div>

      <DeleteOutlined style={{ cursor: 'pointer', color: '#999' }} onClick={onRemove} />
    </div>
  );
};
