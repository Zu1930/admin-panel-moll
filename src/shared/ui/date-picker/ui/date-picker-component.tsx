import { FC } from 'react';
import { DatePicker as DatePickerAntd } from 'antd';
import type { DatePickerProps, GetProps } from 'antd';
import calendar from '@public/svg/calendar.svg';
import { FORMATEDDATE } from '@shared/config/formated';

type RangePickerProps = GetProps<typeof DatePickerAntd.RangePicker>;

interface DatePickerComponentProps extends RangePickerProps {
  onChange?: (value: DatePickerProps['value'] | RangePickerProps['value']) => void;
}

const { RangePicker } = DatePickerAntd;

export const DatePicker: FC<DatePickerComponentProps> = ({ onChange }) => {
  return (
    <RangePicker
      format={FORMATEDDATE.PICKER_DATE}
      onChange={onChange}
      suffixIcon={<img src={calendar} />}
      size="large"
      style={{ borderRadius: '8px' }}
    />
  );
};
