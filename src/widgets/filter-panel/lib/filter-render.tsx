import React from 'react';
import { DatePicker, Form, Input, InputNumber, Select, Switch } from 'antd';
import type { FieldConfig } from '../ui/filter-panel-types';

type Props = {
  field: FieldConfig;
  value: any;
  onChange: (val: any) => void;
  /** контейнер, внутрь которого монтируются выпадашки */
  popupContainer?: React.RefObject<HTMLElement>;
};

export const FieldRender: React.FC<Props> = ({ field, value, onChange, popupContainer }) => {
  if (field.hidden) return null;

  const getPopupContainer = () => popupContainer?.current ?? document.body;
  const common = { disabled: field.disabled, placeholder: field.placeholder };

  switch (field.type) {
    case 'text':
      return (
        <Form.Item label={field.label}>
          <Input
            {...common}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value || null)}
            allowClear
          />
        </Form.Item>
      );

    case 'number':
      return (
        <Form.Item label={field.label}>
          <InputNumber
            {...common}
            className="w-full"
            value={value ?? undefined}
            onChange={(v) => onChange(v ?? null)}
            controls={false}
          />
        </Form.Item>
      );

    case 'select':
    case 'multiselect':
      return (
        <Form.Item label={field.label}>
          <Select
            {...common}
            allowClear
            mode={field.type === 'multiselect' ? 'multiple' : undefined}
            options={field.options}
            showSearch={field.showSearch}
            optionFilterProp="label"
            dropdownMatchSelectWidth
            getPopupContainer={getPopupContainer}
            // ⬇️ ключевая часть — преобразуем null → undefined, undefined → null
            value={
              field.type === 'multiselect'
                ? Array.isArray(value)
                  ? value
                  : []
                : value === null
                ? undefined
                : value
            }
            onChange={(v) => {
              if (field.type === 'multiselect') {
                onChange(Array.isArray(v) && v.length ? v : null);
              } else {
                onChange(v === undefined ? null : v);
              }
            }}
          />
        </Form.Item>
      );

    case 'switch':
      return (
        <Form.Item label={field.label} valuePropName="checked">
          <Switch
            checked={!!value}
            onChange={(v) => onChange(v ? true : null)}
            disabled={field.disabled}
          />
        </Form.Item>
      );

    case 'date':
      return (
        <Form.Item label={field.label}>
          <DatePicker
            {...common}
            allowClear
            value={value ?? undefined}
            onChange={(v) => onChange(v ?? null)}
            getPopupContainer={getPopupContainer}
            style={{ width: '100%' }}
          />
        </Form.Item>
      );

    default:
      return null;
  }
};
