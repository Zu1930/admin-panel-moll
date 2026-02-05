import { kinoparkApi } from "@entities/kinopark/api/kinopark-api";
import { Input, Modal, Typography } from "antd";
import { FC, useState } from "react";
import styles from "../styles/modal-create-category.module.css";
interface ModalCreateCategory {
  isModalVisible: boolean;
  handleOk: () => void;
  handleCancel: () => void;
  refetchCategories: () => void;
}

export const ModalCreateCategory: FC<ModalCreateCategory> = ({
  isModalVisible,
  handleOk,
  handleCancel,
  refetchCategories,
}) => {
  const [enName, setEnName] = useState("");
  const [amName, setAmName] = useState("");

  const createCategory = async () => {
    await kinoparkApi.createCategory(enName, amName);
    handleOk();
    setEnName("");
    setAmName("");
    refetchCategories();
  };

  return (
    <Modal
      open={isModalVisible}
      onOk={createCategory}
      onCancel={handleCancel}
      destroyOnClose
      maskClosable={false}
      width={343}
      closable={false}
      cancelText="Cancel"
      okText="Create"
      okButtonProps={{
        style: { backgroundColor: "#E65896", borderColor: "#E65896" },
      }}
    >
      <Typography.Title className={styles.titleModal} level={4}>
        Create new category
      </Typography.Title>
      <Typography.Title level={5}>English</Typography.Title>
      <Input value={enName} onChange={(e) => setEnName(e.target.value)} />
      <Typography.Title level={5}>Armenian</Typography.Title>
      <Input value={amName} onChange={(e) => setAmName(e.target.value)} />
    </Modal>
  );
};
