import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, Card, Form } from 'antd';
import { FieldConfig, FilterValues } from './filter-panel-types';
import { FieldRender } from '../lib/filter-render';

type Props<T extends string = string> = {
  open: boolean;
  onClose: () => void;
  values: FilterValues<T>;
  onApply: (next: FilterValues<T>) => void;
  onReset?: () => void;
  fields: FieldConfig<T>[];
  anchorRef: React.RefObject<HTMLElement>;
  zIndex?: number;
};

export const FilterPanel = <T extends string>({
  open,
  onClose,
  values,
  onApply,
  onReset,
  fields,
  anchorRef,
  // @ts-ignore
  zIndex = 100,
}: Props<T>) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [resetToken, setResetToken] = useState(0);

  // draft хранит null как «пусто»
  const [draft, setDraft] = useState<FilterValues<T>>(values);

  useEffect(() => {
    if (open) {
      setDraft(values);
      setResetToken((x) => x + 1);
    }
  }, [open, values]);

  useLayoutEffect(() => {
    const update = () => {
      if (anchorRef.current) setRect(anchorRef.current.getBoundingClientRect());
    };
    if (open) {
      update();
      window.addEventListener('resize', update);
      window.addEventListener('scroll', update, true);
    }
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open, anchorRef]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!panelRef.current) return;
      const inside = panelRef.current.contains(target);
      const antOverlay =
        !!target.closest('.ant-select-dropdown') ||
        !!target.closest('.ant-picker-dropdown') ||
        !!target.closest('.ant-cascader-dropdown') ||
        !!target.closest('.ant-dropdown');
      if (!inside && !antOverlay) onClose();
    };
    if (open) document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open, onClose]);

  // === адаптеры «наружу null ↔ внутрь AntD» ===
  const toAntValue = (field: FieldConfig<T>, outer: any) => {
    // Для select-multiple и checkbox-group пустое значение должно быть []
    // @ts-ignore
    if (field.type === 'select-multiple' || field.type === 'checkbox-group') {
      if (outer == null) return []; // null -> []
      return Array.isArray(outer) ? outer : []; // безопасно
    }
    // Для одиночных контролов — null -> undefined
    return outer == null ? undefined : outer;
  };

  const fromAntValue = (field: FieldConfig<T>, inner: any) => {
    // Очистка у AntD даёт undefined / [] → наружу всегда null
    // @ts-ignore
    if (field.type === 'select-multiple' || field.type === 'checkbox-group') {
      return Array.isArray(inner) && inner.length > 0 ? inner : null;
    }
    return inner === undefined ? null : inner;
  };

  const activeCount = useMemo(() => {
    const keys = fields.map((f) => String(f.name));
    return keys
      .map((k) => (draft as any)[k])
      .filter((v) =>
        Array.isArray(v) ? v.length > 0 : v !== '' && v !== undefined && v !== null && v !== false,
      ).length;
  }, [draft, fields]);

  if (!open || !rect) return null;

  const style: React.CSSProperties = {
    position: 'fixed',
    left: Math.round(rect.left),
    top: Math.round(rect.top),
    width: Math.round(rect.width),
    zIndex: 1050,
  };

  const handleClear = () => {
    const empty = fields.reduce((acc, f) => {
      (acc as any)[f.name] = null; // наружу храним null
      return acc;
    }, {} as FilterValues<T>);
    setDraft(empty);
    setResetToken((x) => x + 1);
    onApply(empty);
    onReset?.();
  };

  const getPopupContainer = () => panelRef.current ?? document.body;

  return createPortal(
    <div ref={panelRef} style={{ ...style, overflow: 'visible' }}>
      <Card
        style={{ borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,.12)', overflow: 'visible' }}
        bodyStyle={{ padding: 16, overflow: 'visible' }}
      >
        <Form layout="vertical">
          <div
            style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
          >
            {fields.map((f) => {
              const nameKey = String(f.name);
              const outerVal = (draft as any)[f.name];
              const antVal = toAntValue(f, outerVal); // null→undefined / [] для multiple
              return (
                <div
                  key={`${nameKey}-${resetToken}`}
                  style={{ gridColumn: `span ${f.colSpan ?? 1} / span ${f.colSpan ?? 1}` }}
                >
                  <FieldRender
                    field={f}
                    value={antVal}
                    onChange={(v: any) =>
                      setDraft((prev) => ({
                        ...prev,
                        [f.name]: fromAntValue(f, v), // undefined/[] → null
                      }))
                    }
                    // @ts-ignore
                    getPopupContainer={getPopupContainer}
                    allowClear // на случай если FieldRender прокидывает пропсы в Select/Input
                  />
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <Button onClick={handleClear}>Clear</Button>
            <Button
              type="primary"
              onClick={() => {
                onApply(draft); // здесь draft уже с null’ами
                onClose();
              }}
            >
              Apply{activeCount ? ` (${activeCount})` : ''}
            </Button>
          </div>
        </Form>
      </Card>
    </div>,
    document.body,
  );
};
