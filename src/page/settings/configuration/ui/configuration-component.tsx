// Configuration.tsx
import React, { useEffect, useState } from 'react';
import { Flex, message } from 'antd';
import { useMutation } from '@tanstack/react-query';

import { useHeader } from '@shared/hooks/use-header';
import { Button } from '@shared/ui/button';
import { SwitchSection } from '@widgets/switch-section';
import { WorkTimeSection } from '@widgets/work-time-section';
import api from '@shared/services/axios';

// ===== Типы, которые ожидаем от WorkTimeSection =====
export type WorkTimeValues = {
  startDay: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  endDay: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  // любое из трёх: "HH:mm", Date или объект часов
  startTime: string | Date | { hour: number; minute?: number };
  endTime: string | Date | { hour: number; minute?: number };
};

const weekdayToNumber: Record<WorkTimeValues['startDay'], number> = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
  Sunday: 7,
};

function toHHMM(v: WorkTimeValues['startTime']): string {
  if (typeof v === 'string') {
    const [h, m = '00'] = v.split(':');
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  if (v instanceof Date) {
    return `${String(v.getHours()).padStart(2, '0')}:${String(v.getMinutes()).padStart(2, '0')}`;
  }
  return `${String(v.hour ?? 0).padStart(2, '0')}:${String(v.minute ?? 0).padStart(2, '0')}`;
}

// Если дата важна — подставь нужную. Если нет — можно оставить фикс.
function toBackendIso(hhmm: string): string {
  return `2020-05-01T${hhmm}`;
}

// Подставь настоящий ID конфигурации
const CONFIG_ID = '5eac7bdc2bbd294744f19ce7';

// Эндпоинт подставь свой. Метод — по бэку.
async function updateWorkTime(values: WorkTimeValues) {
  const payload = {
    Id: CONFIG_ID,
    StartWorkTime: toBackendIso(toHHMM(values.startTime)),
    EndWorkTime: toBackendIso(toHHMM(values.endTime)),
    StartWorkWeekday: weekdayToNumber[values.startDay],
    EndWorkWeekday: weekdayToNumber[values.endDay],
  };

  // Для отладки:
  // eslint-disable-next-line no-console
  console.log('[updateWorkTime] payload:', payload);

  const { data } = await api.post('/Configuration/WorkTime', payload);
  return data;
}

const columnsYMApp = [
  { key: 'home', title: 'Home' },
  { key: 'stores', title: 'Stores' },
  { key: 'kinopark', title: 'Kinopark' },
  { key: 'capitanKids', title: 'Capitan Kids' },
  { key: 'account', title: 'Account' },
];
const columnsKinopark = [
  { key: 'giftCard', title: 'Gift card' },
  { key: 'blogs', title: 'Blogs' },
  { key: 'rentAHall', title: 'Rent a Hall' },
  { key: 'corporateTicket', title: 'Corporate Ticket' },
  { key: 'home', title: 'Home' },
];
const columnsKinoparkTerminal = [{ key: 'home', title: 'Home' }];
const columnsPayment = [
  { key: 'itemName', title: 'item Name' },
  { key: 'terminal', title: 'Terminal' },
  { key: 'ios', title: 'IOS' },
  { key: 'android', title: 'Android' },
  { key: 'web', title: 'Web' },
];

export const Configuration: React.FC = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();

  useEffect(() => {
    setTitle('Configuration');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, [setHandleBack, setTitle, setTitleHandleBack]);

  const [lastWorkTime, setLastWorkTime] = useState<WorkTimeValues | null>(null);

  //@ts-ignore
  const { mutate: saveWorkTime, isLoading: isSavingWorkTime } = useMutation({
    mutationFn: updateWorkTime,
    onSuccess: () => message.success('Work time saved'),
    onError: (e: any) => message.error(e?.message ?? 'Failed to save work time'),
  });

  const canSave = !!lastWorkTime && !isSavingWorkTime;

  return (
    <Flex
      vertical
      gap="small"
      style={{ minHeight: 0, marginTop: '16px', position: 'relative', zIndex: 1 }}
    >
      <Flex style={{ marginBottom: 16 }} justify="end">
        <Button
          title={isSavingWorkTime ? 'Saving...' : 'Save'}
          disabled={!canSave}
          onClick={() => lastWorkTime && saveWorkTime(lastWorkTime)}
        />
      </Flex>

      {/* -------- Секция рабочего времени -------- */}
      <WorkTimeSection
        initial={{
          startDay: 'Monday',
          endDay: 'Friday',
          // если секция оперирует AM/PM — внутри она сама соберёт startTime/endTime
          // здесь можно не указывать startTime/endTime
          startHalf: 'AM',
          endHalf: 'PM',
        }}
        loading={isSavingWorkTime}
        onChange={(v: WorkTimeValues) => setLastWorkTime(v)}
        // @ts-ignore
        onSave={(v: WorkTimeValues) => {
          setLastWorkTime(v);
          saveWorkTime(v);
        }}
      />

      {/* -------- Остальные секции (как были) -------- */}
      <SwitchSection
        title="Payment Types Visibility"
        columns={columnsPayment}
        rows={[
          {
            rowKey: 'IDREM',
            label: 'IDREM',
            initial: { itemName: true, terminal: true, ios: true, android: true, web: true },
          },
          {
            rowKey: 'TELLCELL',
            label: 'TELLCELL',
            initial: { itemName: true, terminal: true, ios: true, android: true, web: true },
          },
        ]}
        onSave={(v) => console.log('save', v)}
      />

      <SwitchSection
        title="Yerevan Mall App"
        columns={columnsYMApp}
        initialValues={{
          home: true,
          stores: false,
          kinopark: false,
          capitanKids: true,
          account: false,
        }}
        onSave={(v) => console.log('save', v)}
      />

      <SwitchSection
        title="KinoPark Web"
        columns={columnsKinopark}
        initialValues={{
          giftCard: true,
          blogs: false,
          rentAHall: false,
          corporateTicket: true,
          home: false,
        }}
        onSave={(v) => console.log('save', v)}
      />

      <SwitchSection
        title="KinoPark Terminal"
        columns={columnsKinoparkTerminal}
        initialValues={{ home: false }}
        onSave={(v) => console.log('save', v)}
      />
    </Flex>
  );
};
