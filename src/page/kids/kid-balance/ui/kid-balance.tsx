import { useEffect, useState } from 'react';
import { Flex, Table } from 'antd';
import { useQuery } from '@tanstack/react-query';

import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import dayjs from 'dayjs';
import { FORMATEDDATE } from '@shared/config/formated';
import { ViewCardButton } from '@features/cards/ViewCardButton';
import { KidBonuceRawer } from '@widgets/kid-bonuce-drawer/ui/kid-bonuce-rawer-component';

export const KidBalance = () => {
  const { setTitle, messageApi, setTitleHandleBack, setHandleBack } = useHeader();
  const [openDrawer, setOpenDrawer] = useState(false);
  const [openId, setOpenId] = useState('');

  const onOpen = (id: string) => {
    setOpenId(id);
    setOpenDrawer(true);
  };

  const columns = [
    {
      title: 'User',
      dataIndex: 'User',
      render: (_: string, obj: { LastName: string; FirstName: string }) =>
        `${obj.FirstName} ${obj.LastName}`,
    },
    {
      title: 'InterCard Account ',
      dataIndex: 'Account',
    },

    {
      title: 'Request Date',
      dataIndex: 'RequestDate',
      render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
      // @ts-ignore
      sorter: (a, b) => dayjs(a.RequestDate).valueOf() - dayjs(b.RequestDate).valueOf(),
      sortDirections: ['descend', 'ascend'],
    },

    {
      title: 'Actions',
      dataIndex: 'Actions',
      // @ts-ignore
      render: (_: string, obj: { Id: string }) => <ViewCardButton onClick={() => onOpen(obj.Id)} />,
    },
  ];

  const onClose = () => {
    setOpenDrawer(false);
  };

  useEffect(() => {
    setTitle('Kid balance');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['kid-balance'],
    queryFn: async () => {
      const { data } = await api.post('/Kid/GetKidBalanceRequests', {
        Filter: {
          Paging: {
            PageNumber: 0,
            ItemCount: 2500,
          },
        },
      });

      if (data.HasError) {
        messageApi.error(data.Message);
      }

      return data.Data;
    },
  });

  return (
    <Flex vertical gap="small" style={{ marginTop: '16px' }}>
      <KidBonuceRawer onClose={onClose} open={openDrawer} balanceId={openId} />
      <Table
        rowKey={'Id'}
        // @ts-ignore
        columns={columns}
        dataSource={data?.Items}
        loading={isLoading}
        scroll={{ y: 110 * 5 }}
      />
    </Flex>
  );
};
