import { FC, useEffect, useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import dayjs, { Dayjs } from 'dayjs';

import api from '@shared/services/axios';
import { Drawer } from '@shared/ui/drawer';
import { Button } from '@shared/ui/button';

import { Flex, Typography, Row, Col, Input, DatePicker, Image, Spin, Select, Modal } from 'antd';

const { Text } = Typography;

interface LotteryDrawerRecipeProps {
  checkId: string;
  open: boolean;
  onClose: () => void;
}

interface LotteryRecipeDto {
  CheckId: string;
  State: number;
  FiscalNumber: string | null;
  Amount: number | null;
  Store: string | null;
  Location: string | null;
  CreationDate: string;
  RejectResponseMessage?: {
    am: string | null;
    en: string | null;
  };
}

interface LotteryRecipeForm {
  store: string;
  date: Dayjs | null;
  address: string;
  amount: number | null;
  fiscalNumber: string;
  rejectResponseMessage: string;
}

interface RejectMessages {
  Id: string;
  Message: {
    am: string;
    en: string;
  };
}

interface LotteryDrawerQueryData {
  loteryRecipe: LotteryRecipeDto;
  rejectMessages: RejectMessages[];
}

export const LotteryDrawerRecipe: FC<LotteryDrawerRecipeProps> = ({ checkId, open, onClose }) => {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectId, setSelectId] = useState<string | null>(null);

  // основной запрос: чек + причины отказа
  const { data, isLoading } = useQuery<LotteryDrawerQueryData>({
    queryKey: ['Lottery', checkId],
    queryFn: async () => {
      const [recipeRes, rejectRes] = await Promise.all([
        api.post<{ Data: LotteryRecipeDto }>('/MallEvent/LotteryRequest', { Id: checkId }),
        api.post<{ Data: RejectMessages[] }>('/MallEvent/RejectMessages'),
      ]);

      return {
        loteryRecipe: recipeRes.data.Data,
        rejectMessages: rejectRes.data.Data,
      };
    },
    enabled: open,
  });

  // запрос за картинкой
  const { data: imageObjectUrl, isLoading: isImageLoading } = useQuery<string>({
    queryKey: ['LotteryImage', data?.loteryRecipe.CheckId],
    queryFn: async () => {
      const res = await api.get(`/Images/LotteryCheckImage/${data!.loteryRecipe.CheckId}`, {
        responseType: 'blob',
      });

      // res.data — это Blob
      return URL.createObjectURL(res.data);
    },
    enabled: open && !!data?.loteryRecipe.CheckId,
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, isSubmitting },
  } = useForm<LotteryRecipeForm>({
    defaultValues: {
      store: '',
      date: null,
      address: '',
      amount: null,
      fiscalNumber: '',
    },
    mode: 'onChange',
  });

  // заполняем форму из ответа
  useEffect(() => {
    if (data) {
      reset({
        store: data.loteryRecipe.Store ?? '',
        date: data.loteryRecipe.CreationDate ? dayjs(data.loteryRecipe.CreationDate) : null,
        address: data.loteryRecipe.Location ?? '',
        amount: data.loteryRecipe.Amount ?? null,
        fiscalNumber: data.loteryRecipe.FiscalNumber ?? '',
        rejectResponseMessage: data.loteryRecipe.RejectResponseMessage?.am ?? '',
      });
    }
  }, [data, reset]);

  const selectOptions =
    data?.rejectMessages.map(({ Id, Message }) => ({
      value: Id,
      label: Message.am,
    })) ?? [];

  const { mutateAsync } = useMutation({
    mutationFn: async (values: LotteryRecipeForm) => {
      await api.post('/MallEvent/UpdateLotteryRequest', {
        Id: checkId,
        Store: values.store,
        CreationDate: values.date?.toISOString(),
        Address: values.address,
        Amount: values.amount,
        FiscalNumber: values.fiscalNumber,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Lottery', checkId] });
      queryClient.invalidateQueries({ queryKey: ['Lotteries'] });
    },
  });

  const { mutateAsync: rejectMutation } = useMutation({
    mutationFn: async () => {
      await api.post('/MallEvent/Reject', {
        Id: data?.loteryRecipe.CheckId,
        ResponseMessageId: selectId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Lotteries', checkId] });
      queryClient.invalidateQueries({ queryKey: ['Lotteries'] });
    },
  });

  const { mutateAsync: approveMutation } = useMutation({
    mutationFn: async () => {
      await api.post('/MallEvent/Approve', {
        Id: data?.loteryRecipe.CheckId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['Lotteries', checkId] });
      queryClient.invalidateQueries({ queryKey: ['Lotteries'] });
    },
  });

  const handleClose = useCallback(() => {
    setIsEditing(false);
    onClose();
  }, [onClose]);

  const onSubmit = async (values: LotteryRecipeForm) => {
    await mutateAsync(values);
    setIsEditing(false);
  };

  const onHanleModalOpen = () => {
    setIsModalOpen((prev) => !prev);
    setSelectId(null);
  };

  const onSelectChange = (value: string) => {
    setSelectId(value);
  };

  const onHandleModalReject = async () => {
    await rejectMutation();
    onHanleModalOpen();
    onClose();
  };

  const onHandleDrawerApprove = async () => {
    await approveMutation();
    onClose();
  };

  const title = (
    <Flex justify="space-between" align="center">
      <Text style={{ fontSize: 20 }}>Recipe</Text>
      {data?.loteryRecipe.State === 0 && (
        <Button
          title={isEditing ? 'Editing' : 'Edit'}
          onClick={() => setIsEditing(true)}
          disabled={isEditing || isLoading || !data}
        />
      )}
    </Flex>
  );

  const footer = (
    <Flex justify="flex-end" gap={12}>
      {isEditing ? (
        <>
          <Button
            title="Cancel"
            colorType="secondary"
            onClick={() => {
              if (data) {
                reset({
                  store: data.loteryRecipe.Store ?? '',
                  date: data.loteryRecipe.CreationDate
                    ? dayjs(data.loteryRecipe.CreationDate)
                    : null,
                  address: data.loteryRecipe.Location ?? '',
                  amount: data.loteryRecipe.Amount ?? null,
                  fiscalNumber: data.loteryRecipe.FiscalNumber ?? '',
                });
              }
              setIsEditing(false);
            }}
          />
          <Button
            title="Save"
            type="primary"
            htmlType="submit"
            form="lottery-recipe-form"
            disabled={!isEditing || !isDirty}
            loading={isSubmitting}
          />
        </>
      ) : (
        <>
          {data?.loteryRecipe.State === 0 ? (
            <>
              <Button colorType="secondary" title="Reject" onClick={onHanleModalOpen} />
              <Button title="Approve" onClick={onHandleDrawerApprove} />
            </>
          ) : (
            <>
              <Button title="Close" onClick={onClose} />
            </>
          )}
        </>
      )}
    </Flex>
  );

  const modalFooter = (
    <Flex gap="small" justify="flex-end">
      <Button colorType="secondary" title="Cancel" onClick={onHanleModalOpen} />
      <Button disabled={!selectId} title="Reject" onClick={onHandleModalReject} />
    </Flex>
  );

  useEffect(() => {
    return () => {
      if (imageObjectUrl) {
        URL.revokeObjectURL(imageObjectUrl);
      }
    };
  }, [imageObjectUrl]);

  return (
    <>
      <Drawer title={title} open={open} onClose={handleClose} footer={footer}>
        <Modal
          open={isModalOpen}
          onCancel={onHanleModalOpen}
          title="Reject recipe"
          footer={modalFooter}
        >
          <Flex vertical style={{ marginBottom: 16, marginTop: 16 }}>
            <Text style={{ fontSize: 16, marginBottom: 5 }}>Reason</Text>
            <Select
              onChange={onSelectChange}
              title="Reason"
              placeholder="Select reason"
              size="large"
              style={{ width: '100%' }}
              options={selectOptions}
              optionLabelProp="label"
              optionFilterProp="label"
            />
          </Flex>
        </Modal>

        {isLoading || !data ? (
          <Flex justify="center" align="center" style={{ minHeight: 200 }}>
            <Spin />
          </Flex>
        ) : (
          <form id="lottery-recipe-form" onSubmit={handleSubmit(onSubmit)}>
            <Flex vertical gap={24}>
              {/* картинка чека */}
              {open &&
                (isImageLoading ? (
                  <Flex justify="center">
                    <Spin />
                  </Flex>
                ) : (
                  imageObjectUrl && (
                    <Flex justify="center">
                      <Image
                        src={imageObjectUrl}
                        alt="Recipe"
                        style={{ maxHeight: 260, objectFit: 'contain' }}
                      />
                    </Flex>
                  )
                ))}

              <Flex vertical gap={16}>
                {/* Store */}
                <Controller
                  control={control}
                  name="store"
                  render={({ field }) => (
                    <div>
                      <Text>Store</Text>
                      <Input placeholder="Store name" disabled={!isEditing} {...field} />
                    </div>
                  )}
                />

                {/* Date + Address */}
                <Row gutter={16}>
                  <Col span={12}>
                    <Text>Date</Text>
                    <Controller
                      control={control}
                      name="date"
                      render={({ field }) => (
                        <DatePicker
                          showTime
                          format="DD.MM.YYYY / HH:mm"
                          style={{ width: '100%' }}
                          disabled={!isEditing}
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                  </Col>

                  <Col span={12}>
                    <Controller
                      control={control}
                      name="address"
                      render={({ field }) => (
                        <div>
                          <Text>Address</Text>
                          <Input placeholder="Address" disabled={!isEditing} {...field} />
                        </div>
                      )}
                    />
                  </Col>
                </Row>

                {/* Amount + Fiscal number */}
                <Row gutter={16}>
                  <Col span={12}>
                    <Controller
                      control={control}
                      name="amount"
                      render={({ field }) => (
                        <div>
                          <Text>Amount</Text>
                          <Input
                            placeholder="Amount"
                            disabled={!isEditing}
                            value={field.value ?? ''}
                            onChange={(e) =>
                              field.onChange(e.target.value === '' ? null : Number(e.target.value))
                            }
                          />
                        </div>
                      )}
                    />
                  </Col>

                  <Col span={12}>
                    <Controller
                      control={control}
                      name="fiscalNumber"
                      render={({ field }) => (
                        <div>
                          <Text>Fiscal number</Text>
                          <Input placeholder="Fiscal number" disabled={!isEditing} {...field} />
                        </div>
                      )}
                    />
                  </Col>
                </Row>
                {data.loteryRecipe.RejectResponseMessage?.am && (
                  <Controller
                    control={control}
                    name="rejectResponseMessage"
                    render={({ field }) => (
                      <div>
                        <Text>Reject Reason</Text>
                        <Input placeholder="Reject Reason" disabled={!isEditing} {...field} />
                      </div>
                    )}
                  />
                )}
              </Flex>
            </Flex>
          </form>
        )}
      </Drawer>
    </>
  );
};
