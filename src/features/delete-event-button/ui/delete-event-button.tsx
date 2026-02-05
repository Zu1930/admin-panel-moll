import { Button } from "antd";
import trush from "../../../../public/svg/trash.svg";
import styles from "./delete-event-button.module.css";

export const DeleteEventButton = ({ ...props }) => {
  return (
    <Button className={styles.trush} {...props}>
      <img src={trush} alt="" />
    </Button>
  );
};
