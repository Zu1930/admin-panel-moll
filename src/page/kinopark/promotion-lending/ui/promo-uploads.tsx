import { InboxOutlined } from "@ant-design/icons";
import type { UploadProps } from "antd";
import { Tabs, Typography, Upload } from "antd";
import React, { useState } from "react";

const { Dragger } = Upload;

type TabKey = "promoTop" | "promoBody" | "promoInstructions";

const baseDraggerProps: UploadProps = {
  multiple: false,
  maxCount: 1,
  accept: ".png,.jpg,.jpeg,.webp,.svg",
  beforeUpload: () => false, // не грузим сразу, оставляем файл в списке (контролируем сами)
};

export const PromoUploads: React.FC = () => {
  const [active, setActive] = useState<TabKey>("promoTop");
  // @ts-ignore
  const renderDragger = (title: string, hint?: string) => (
    <div
      style={{
        background: "white",
        borderRadius: 12,
        padding: 24,
        // minHeight: 420,
      }}
    >
      <Dragger
        {...baseDraggerProps}
        style={{ borderRadius: 12, background: "#fff" }}
      >
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          Click or drag file to this area to upload
        </Typography.Paragraph>
        {hint && (
          <Typography.Paragraph type="secondary" style={{ marginTop: 8 }}>
            {hint}
          </Typography.Paragraph>
        )}
      </Dragger>
    </div>
  );

  return (
    <Tabs
      activeKey={active}
      onChange={(k) => setActive(k as TabKey)}
      destroyInactiveTabPane
      items={[
        {
          key: "promoTop",
          label: "Promo Top",
          children: renderDragger(
            "Promo Top",
            "Загрузите изображение для верхнего баннера"
          ),
        },
        {
          key: "promoBody",
          label: "Promo Body",
          children: renderDragger(
            "Promo Body",
            "Загрузите основное изображение промо"
          ),
        },
        {
          key: "promoInstructions",
          label: "Promo Instruction Points",
          children: renderDragger(
            "Promo Instruction Points",
            "Загрузите файл с инструкциями"
          ),
        },
      ]}
      tabBarStyle={{ background: "white", padding: 12, borderRadius: 12 }}
      moreIcon={null}
    />
  );
};
