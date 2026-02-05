// FilterOverlay.tsx
import { Card, Row, Col, Input, Select, Checkbox, Button, Flex, Typography } from 'antd';
import { FilterFilled } from '@ant-design/icons';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type YesNo = 'yes' | 'no' | null;

export type FilterState = {
  // верхняя панель
  transactionStatus?: string | null;
  status?: string | null;
  deliver?: string | null;
  amountFrom?: string;
  buyerPassport?: string;
  recipientName?: string;
  recipientAddress?: string;
  recipientPhone?: string;

  // нижние карточки (чекбоксы)
  transactionStatusList: string[];
  statusList: string[];
  deliverList: YesNo[];
};

type Props = {
  value: FilterState;
  onChange: (next: FilterState) => void;
  onApply?: (v: FilterState) => void;
  onClear?: () => void;
  /** опционально: z-index панели (если нужно перекрыть всё) */
  zIndex?: number;
};

export const FilterCard: React.FC<Props> = ({
  value,
  onChange,
  onApply,
  onClear,
  zIndex = 1001,
}) => {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const measure = () => {
    if (!anchorRef.current) return;
    setRect(anchorRef.current.getBoundingClientRect());
  };

  useLayoutEffect(() => {
    measure();
  }, []);
  useEffect(() => {
    if (!open) return;
    const onWin = () => measure();
    const onEsc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('resize', onWin);
    window.addEventListener('scroll', onWin, true);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('resize', onWin);
      window.removeEventListener('scroll', onWin, true);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const patch = <K extends keyof FilterState>(key: K, val: FilterState[K]) =>
    onChange({ ...value, [key]: val });

  const toggleIn = <T,>(list: T[], item: T): T[] =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  return (
    <>
      {/* Кнопка-иконка, по которой открывается панель */}
      <div ref={anchorRef}>
        <Button
          size="large"
          icon={<FilterFilled />}
          onClick={() => {
            setOpen((s) => !s);
            measure();
          }}
          style={{ borderRadius: 10 }}
        />
      </div>

      {/* Портал с панелью поверх таблицы */}
      {open &&
        rect &&
        createPortal(
          <>
            {/* клик вне — закрыть */}
            <div
              onClick={() => setOpen(false)}
              style={{ position: 'fixed', inset: 0, zIndex: zIndex - 1, background: 'transparent' }}
            />
            <div
              style={{
                position: 'fixed',
                left: rect.left,
                top: rect.bottom + 8,
                width: rect.width,
                zIndex,
              }}
            >
              <Card
                bodyStyle={{ padding: 16, background: '#f6f7f9' }}
                style={{ borderRadius: 12, boxShadow: '0 6px 20px rgba(0,0,0,.12)' }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Верхняя сетка полей */}
                <Row gutter={[12, 12]}>
                  <Col xs={24} md={6}>
                    <Typography.Text>Transaction Status</Typography.Text>
                    <Select
                      placeholder="Select"
                      value={value.transactionStatus ?? null}
                      onChange={(v) => patch('transactionStatus', v)}
                      allowClear
                      style={{ width: '100%' }}
                      options={[
                        { label: 'Confirmed', value: 'confirmed' },
                        { label: 'Refunded', value: 'refunded' },
                        { label: 'Pending', value: 'pending' },
                      ]}
                    />
                  </Col>

                  <Col xs={24} md={6}>
                    <Typography.Text>Status</Typography.Text>
                    <Select
                      placeholder="Select"
                      value={value.status ?? null}
                      onChange={(v) => patch('status', v)}
                      allowClear
                      style={{ width: '100%' }}
                      options={[
                        { label: 'Order Needed', value: 'order_needed' },
                        { label: 'Ready to Ship', value: 'ready_to_ship' },
                        { label: 'Ready to Pick', value: 'ready_to_pick' },
                        { label: 'Courier in Route', value: 'courier' },
                        { label: 'Delivered', value: 'delivered' },
                        { label: 'Picked', value: 'picked' },
                      ]}
                    />
                  </Col>

                  <Col xs={24} md={6}>
                    <Typography.Text>Deliver</Typography.Text>
                    <Select
                      placeholder="Select"
                      value={value.deliver ?? null}
                      onChange={(v) => patch('deliver', v)}
                      allowClear
                      style={{ width: '100%' }}
                      options={[
                        { label: 'Yes', value: 'yes' },
                        { label: 'No', value: 'no' },
                      ]}
                    />
                  </Col>

                  <Col xs={24} md={6}>
                    <Typography.Text>Amount From</Typography.Text>
                    <Input
                      placeholder="Type Here"
                      value={value.amountFrom}
                      onChange={(e) => patch('amountFrom', e.target.value)}
                    />
                  </Col>

                  <Col xs={24} md={6}>
                    <Typography.Text>Buyer Passport</Typography.Text>
                    <Input
                      placeholder="Type Here"
                      value={value.buyerPassport}
                      onChange={(e) => patch('buyerPassport', e.target.value)}
                    />
                  </Col>

                  <Col xs={24} md={6}>
                    <Typography.Text>Recipient Name</Typography.Text>
                    <Input
                      placeholder="recipient Name"
                      value={value.recipientName}
                      onChange={(e) => patch('recipientName', e.target.value)}
                    />
                  </Col>

                  <Col xs={24} md={6}>
                    <Typography.Text>Recipient Address</Typography.Text>
                    <Input
                      placeholder="Type Here"
                      value={value.recipientAddress}
                      onChange={(e) => patch('recipientAddress', e.target.value)}
                    />
                  </Col>

                  <Col xs={24} md={6}>
                    <Typography.Text>Recipient Phone Ny</Typography.Text>
                    <Input
                      placeholder="Type Here"
                      value={value.recipientPhone}
                      onChange={(e) => patch('recipientPhone', e.target.value)}
                    />
                  </Col>
                </Row>

                <Flex justify="flex-end" gap={8} style={{ marginTop: 12 }}>
                  <Button onClick={() => onClear?.()}>Clear</Button>
                  <Button
                    type="primary"
                    onClick={() => {
                      onApply?.(value);
                      setOpen(false);
                    }}
                  >
                    Apply
                  </Button>
                </Flex>

                {/* Нижние карточки с чекбоксами */}
                <Row gutter={[16, 16]} style={{ marginTop: 12 }}>
                  <Col xs={24} md={8}>
                    <Card style={{ borderRadius: 12 }}>
                      <Checkbox
                        checked={value.transactionStatusList.includes('confirmed')}
                        onChange={() =>
                          patch(
                            'transactionStatusList',
                            toggleIn(value.transactionStatusList, 'confirmed'),
                          )
                        }
                      >
                        Confirmed
                      </Checkbox>
                      <br />
                      <Checkbox
                        checked={value.transactionStatusList.includes('refunded')}
                        onChange={() =>
                          patch(
                            'transactionStatusList',
                            toggleIn(value.transactionStatusList, 'refunded'),
                          )
                        }
                      >
                        Refunded
                      </Checkbox>
                      <br />
                      <Checkbox
                        checked={value.transactionStatusList.includes('pending')}
                        onChange={() =>
                          patch(
                            'transactionStatusList',
                            toggleIn(value.transactionStatusList, 'pending'),
                          )
                        }
                      >
                        Pending
                      </Checkbox>
                    </Card>
                  </Col>

                  <Col xs={24} md={8}>
                    <Card style={{ borderRadius: 12 }}>
                      {[
                        ['order_needed', 'Order Needed'],
                        ['ready_to_ship', 'Ready to Ship'],
                        ['ready_to_pick', 'Ready to Pick'],
                        ['courier', 'Courier in Rout'],
                        ['delivered', 'Delivered'],
                        ['picked', 'Picked'],
                      ].map(([val, label]) => (
                        <div key={val}>
                          <Checkbox
                            checked={value.statusList.includes(val)}
                            onChange={() => patch('statusList', toggleIn(value.statusList, val))}
                          >
                            {label}
                          </Checkbox>
                        </div>
                      ))}
                    </Card>
                  </Col>

                  <Col xs={24} md={8}>
                    <Card style={{ borderRadius: 12 }}>
                      {(['yes', 'no'] as YesNo[]).map((opt) => (
                        <div key={opt ?? 'null'}>
                          <Checkbox
                            checked={value.deliverList.includes(opt)}
                            onChange={() => patch('deliverList', toggleIn(value.deliverList, opt))}
                          >
                            {opt === 'yes' ? 'Yes' : 'No'}
                          </Checkbox>
                        </div>
                      ))}
                    </Card>
                  </Col>
                </Row>
              </Card>
            </div>
          </>,
          document.body,
        )}
    </>
  );
};
