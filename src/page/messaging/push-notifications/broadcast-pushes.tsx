import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { Drawer } from '@shared/ui/drawer/ui/drawer-componen';
import { useQuery } from '@tanstack/react-query';
import { Button, Flex, Input, Table, Typography } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';

const columns = [
  {
    title: 'Title',
    dataIndex: 'Title',
    key: 'Title',
    render: (title: { en: string }) => title.en,
  },
  {
    title: 'Message',
    dataIndex: 'Message',
    key: 'Message',
    render: (message: { en: string }) => message.en,
  },
  {
    title: 'State',
    dataIndex: 'State',
    key: 'State',
  },
  {
    title: 'Creation Date',
    dataIndex: 'CreatedDate',
    key: 'Creation Date',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    // @ts-ignore
    sorter: (a, b) => dayjs(a.CreatedDate).valueOf() - dayjs(b.CreatedDate).valueOf(),
    sortDirections: ['descend', 'ascend'],
  },
  {
    title: 'Last Update Date',
    dataIndex: 'LastUpdateDate',
    key: 'Last Update Date',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    // @ts-ignore
    sorter: (a, b) => dayjs(a.LastUpdateDate).valueOf() - dayjs(b.LastUpdateDate).valueOf(),
    sortDirections: ['descend', 'ascend'],
  },
  {
    title: 'Sent',
    dataIndex: 'Sent',
    key: 'Sent',
  },
  {
    title: 'Delivered',
    dataIndex: 'Delivered',
    key: 'Delivered',
  },
];

export const PushNotifications = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const [open, setOpen] = useState(false);
  const [formState, setFormState] = useState({
    amTitle: '',
    amDescription: '',
    enTitle: '',
    enDescription: '',
  });

  const handleClose = () => {
    setFormState({
      amTitle: '',
      amDescription: '',
      enTitle: '',
      enDescription: '',
    });
    setOpen(false);
  };

  useEffect(() => {
    setTitle('Broadcast Pushes');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const { data } = useQuery({
    queryKey: ['notification'],
    queryFn: async () => {
      const { data } = await api.post('/notification/get', {
        Paging: {
          PageNumber: 0,
          ItemCount: 10,
        },
      });
      return data.Data;
    },
  });

  return (
    <>
      <Flex justify="end" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <Button
          style={{
            height: '40px',
            border: 'solid 1px',
            borderRadius: '12px',
            color: 'white',
            backgroundColor: '#E65896',
            fontFamily: 'Poppins',
          }}
          onClick={() => setOpen(true)}
        >
          Reply All
        </Button>
      </Flex>
      {/* @ts-ignore */}
      <Table columns={columns} dataSource={data?.Items} rowKey="Id" />
      <Drawer
        title={
          <span
            style={{
              display: 'flex',
              justifyContent: 'center',
              fontSize: '20px',
            }}
          >
            Replay All
          </span>
        }
        onClose={handleClose}
        open={open}
      >
        <Typography.Title level={4}>Armenian</Typography.Title>
        <Input
          placeholder="Title"
          style={{ marginBottom: 8 }}
          value={formState.amTitle}
          onChange={(e) => setFormState((prev) => ({ ...prev, amTitle: e.target.value }))}
        />
        <TextArea
          placeholder="Description"
          rows={4}
          style={{ marginBottom: 24, height: '180px', resize: 'none' }}
          autoSize={false}
          value={formState.amDescription}
          onChange={(e) => setFormState((prev) => ({ ...prev, amDescription: e.target.value }))}
        />

        <Typography.Title level={4}>English</Typography.Title>
        <Input
          placeholder="Title"
          style={{ marginBottom: 8 }}
          value={formState.enTitle}
          onChange={(e) => setFormState((prev) => ({ ...prev, enTitle: e.target.value }))}
        />
        <TextArea
          placeholder="Description"
          rows={4}
          style={{ marginBottom: 24, height: '180px', resize: 'none' }}
          autoSize={false}
          value={formState.enDescription}
          onChange={(e) => setFormState((prev) => ({ ...prev, enDescription: e.target.value }))}
        />

        <Flex justify="end" style={{ marginTop: 24 }}>
          <Button
            onClick={handleClose}
            style={{
              marginRight: 8,
              color: '#E65896',
              fontFamily: 'Poppins',
              borderRadius: '12px',
              padding: '22px',
              fontSize: '16px',
            }}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            style={{
              backgroundColor: '#E65896',
              borderColor: '#E65896',
              border: 'solid 1px #E65896',
              fontFamily: 'Poppins',
              borderRadius: '12px',
              padding: '22px',
              fontSize: '16px',
            }}
          >
            Replay
          </Button>
        </Flex>
      </Drawer>
    </>
  );
};
