import { Button } from 'antd';
import editPencil from '../../../../public/svg/edit-rectangle.svg';
import styles from './edit-event-button.module.css';
import { useNavigate } from 'react-router';
import { Routes } from '@app/providers/router/route.config';

export const EditEventButton = () => {
  const navigate = useNavigate();

  return (
    <Button className={styles.edit_pencil_event}>
      <img src={editPencil} alt="" onClick={() => navigate(Routes.EDIT_BLOG_EVENT)} />
    </Button>
  );
};
