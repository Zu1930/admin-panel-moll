import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { useQuery } from '@tanstack/react-query';
import { Flex, Segmented, type SegmentedProps } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Cards } from './cards-components';
import DashboardRevenueCard from './dashboard-revenue-card-component';
import { RevenueByCategoryTrends } from './revenue-by-category-trends-component';

const periodOptions = ['24h', '7d', '30d', 'All'] as const;
type Period = (typeof periodOptions)[number];

const periodToApi: Record<Period, number> = {
  '24h': 1,
  '7d': 2,
  '30d': 3,
  All: 4,
} as const;

type ApiResponse<T> = { Data: T };

export const Dashbord = () => {
  const { setTitle } = useHeader();

  const [period, setPeriod] = useState<Period>('24h');

  const options = useMemo<NonNullable<SegmentedProps<Period>['options']>>(
    () => periodOptions.map((value) => ({ label: value, value })),
    [],
  );

  const filters = useMemo(() => ({ Filter: { Period: periodToApi[period] } }), [period]);

  useEffect(() => {
    setTitle('Dashboard');
  }, [setTitle]);

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', period],
    queryFn: async () => {
      const [overviewRes, distRes, revenueDynamics] = await Promise.all([
        api.post<ApiResponse<any>>('/Dashboard/Overview', filters),
        api.post<ApiResponse<any>>('/Dashboard/PaymentDistribution', filters),
        api.post<ApiResponse<any>>('/Dashboard/RevenueDynamics', filters),
      ]);
      return {
        overview: overviewRes.data.Data.OverviewPanels,
        paymentDistribution: distRes.data.Data,
        revenueDynamics: revenueDynamics.data.Data,
      };
    },
  });

  const onChangePeriod = useCallback((value: Period) => {
    setPeriod(value);
  }, []);

  return (
    <Flex vertical gap="small">
      <Flex justify="flex-end" style={{ marginTop: '16px' }}>
        <Segmented<Period>
          options={options}
          value={period}
          onChange={onChangePeriod}
          size="large"
        />
      </Flex>
      <Flex vertical gap="middle">
        <Cards cards={data?.overview} isLoading={isLoading} />
        {data?.paymentDistribution && (
          <DashboardRevenueCard
            categories={data?.paymentDistribution?.PaymentsByCategories}
            statuses={data?.paymentDistribution?.PaymentsByStatuses}
            cardTypes={data?.paymentDistribution?.PaymentByCardTypes}
          />
        )}
        {data?.revenueDynamics && (
          <RevenueByCategoryTrends
            revenueByCategory={data?.revenueDynamics.RevenueByCategory}
            revenueByTimePeriod={data?.revenueDynamics.RevenueByTimePeriod}
          />
        )}
      </Flex>
    </Flex>
  );
};
