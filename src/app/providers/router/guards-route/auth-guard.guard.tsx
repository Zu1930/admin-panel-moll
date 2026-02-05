import { FC, useEffect, useState } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router';
import { Flex, Spin } from 'antd';
import Cookies from 'js-cookie';

import { Routes } from '../route.config';
import api from '@shared/services/axios';

export const AuthGuard: FC = () => {
  const [status, setStatus] = useState<'checking' | 'ok' | 'fail'>('checking');
  const navigate = useNavigate();

  useEffect(() => {
    const token = Cookies.get('AuthorizationToken');

    if (!token) {
      setStatus('fail');
      return;
    }

    api
      .post('/Administrator/GetAdminPermissionsNew')
      .then(() => {
        setStatus('ok');
      })
      .catch((error) => {
        const statusCode = error?.response?.status;
        console.log(statusCode);

        if (statusCode === 401) {
          navigate(-1);
        } else {
          // Cookies.remove('AuthorizationToken');
          // setStatus('fail');
        }
      });
  }, [navigate]);

  if (status === 'checking') {
    return (
      <Flex justify="center" align="center" style={{ height: '100vh' }}>
        <Spin size="large" tip="Проверка авторизации..." />
      </Flex>
    );
  }

  if (status === 'fail') {
    return <Navigate to={Routes.LOGIN} replace />;
  }

  return <Outlet />;
};
