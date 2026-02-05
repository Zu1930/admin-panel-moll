import { arrayMove } from '@dnd-kit/sortable';
import type { DragEndEvent } from '@dnd-kit/core';
import { UploadFile } from 'antd';

export const useImageDrag = (
  setFileList: React.Dispatch<React.SetStateAction<UploadFile[]>>
) => {
  return {
    onDragEnd: ({ active, over }: DragEndEvent) => {
      if (active.id !== over?.id) {
        setFileList((prev) => {
          const activeIndex = prev.findIndex((i) => i.uid === active.id);
          const overIndex = prev.findIndex((i) => i.uid === over?.id);
          return arrayMove(prev, activeIndex, overIndex);
        });
      }
    },
  };
};
