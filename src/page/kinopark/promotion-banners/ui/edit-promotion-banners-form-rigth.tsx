import { Flex, Input, Segmented, Typography, Upload } from "antd";
import type { UploadFile } from "antd/es/upload/interface";
import { useState } from "react";

type Section = "top" | "middle" | "last";
type Lang = "en" | "am";

const { Title } = Typography;
const { Dragger } = Upload;

type TopForm = {
  title: string;
  description: string;
  linkText: string;
  linkUrl: string;
};

type MiddleForm = {
  middleTitle: string;
  firstTitle: string;
  firstIcon: UploadFile[];
  secondTitle: string;
  secondIcon: UploadFile[];
  thirdTitle: string;
  thirdIcon: UploadFile[];
};

type LastForm = {
  lastTitle: string;
  lastIcon: UploadFile[];
};

export const PromotionSectionsTabs = () => {
  const [section, setSection] = useState<Section>("top");
  const [lang, setLang] = useState<Lang>("en");

  // Top
  const [topForm, setTopForm] = useState<Record<Lang, TopForm>>({
    en: { title: "", description: "", linkText: "", linkUrl: "" },
    am: { title: "", description: "", linkText: "", linkUrl: "" },
  });
  const patchTop =
    (field: keyof TopForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const v = e.target.value;
      setTopForm((s) => ({ ...s, [lang]: { ...s[lang], [field]: v } }));
    };

  // Middle
  const [middleForm, setMiddleForm] = useState<Record<Lang, MiddleForm>>({
    en: {
      middleTitle: "",
      firstTitle: "",
      firstIcon: [],
      secondTitle: "",
      secondIcon: [],
      thirdTitle: "",
      thirdIcon: [],
    },
    am: {
      middleTitle: "",
      firstTitle: "",
      firstIcon: [],
      secondTitle: "",
      secondIcon: [],
      thirdTitle: "",
      thirdIcon: [],
    },
  });
  const patchMiddleText =
    (field: keyof Omit<MiddleForm, "firstIcon" | "secondIcon" | "thirdIcon">) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = e.target.value;
      setMiddleForm((s) => ({ ...s, [lang]: { ...s[lang], [field]: v } }));
    };
  const patchMiddleUpload =
    (field: "firstIcon" | "secondIcon" | "thirdIcon") =>
    ({ fileList }: { fileList: UploadFile[] }) => {
      setMiddleForm((s) => ({
        ...s,
        [lang]: { ...s[lang], [field]: fileList },
      }));
    };

  // Last
  const [lastForm, setLastForm] = useState<Record<Lang, LastForm>>({
    en: { lastTitle: "", lastIcon: [] },
    am: { lastTitle: "", lastIcon: [] },
  });
  const patchLastTitle = () => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setLastForm((s) => ({ ...s, [lang]: { ...s[lang], lastTitle: v } }));
  };
  const patchLastIcon =
    () =>
    ({ fileList }: { fileList: UploadFile[] }) => {
      setLastForm((s) => ({
        ...s,
        [lang]: { ...s[lang], lastIcon: fileList },
      }));
    };

  const draggerCommonProps = {
    multiple: false,
    maxCount: 1,
    beforeUpload: () => false,
    showUploadList: false,
    style: {
      height: 120,
      borderRadius: 12,
      background: "#f5f7fb",
    } as React.CSSProperties,
  };

  return (
    <div style={{ background: "#fff", borderRadius: 12, padding: 16 }}>
      <Segmented
        size="large"
        value={section}
        onChange={(v) => setSection(v as Section)}
        options={[
          { label: "Top Section", value: "top" },
          { label: "Middle Section", value: "middle" },
          { label: "Last Section", value: "last" },
        ]}
        style={{ marginBottom: 16 }}
      />

      {section === "top" && (
        <div>
          <Segmented
            size="large"
            value={lang}
            onChange={(v) => setLang(v as Lang)}
            options={[
              { label: "English", value: "en" },
              { label: "Armeninan", value: "am" },
            ]}
            style={{ marginBottom: 16 }}
          />

          <Title level={5} style={{ marginTop: 0, marginBottom: 12 }}>
            {lang === "en" ? "English" : "Armeninan"}
          </Title>

          <label style={{ display: "block", marginBottom: 6 }}>Title</label>
          <Input
            size="large"
            placeholder="Type here"
            value={topForm[lang].title}
            onChange={patchTop("title")}
            style={{ marginBottom: 12 }}
          />

          <label style={{ display: "block", marginBottom: 6 }}>
            Description
          </label>
          <Input.TextArea
            autoSize={{ minRows: 2, maxRows: 6 }}
            placeholder="Type"
            value={topForm[lang].description}
            onChange={patchTop("description")}
            style={{ marginBottom: 12 }}
          />

          <label style={{ display: "block", marginBottom: 6 }}>
            Hyper Link Text
          </label>
          <Input
            size="large"
            placeholder="Type"
            value={topForm[lang].linkText}
            onChange={patchTop("linkText")}
            style={{ marginBottom: 12 }}
          />

          <label style={{ display: "block", marginBottom: 6 }}>
            Hyper Link URL
          </label>
          <Input
            size="large"
            placeholder="Type"
            value={topForm[lang].linkUrl}
            onChange={patchTop("linkUrl")}
            style={{ marginBottom: 16 }}
          />

          <label style={{ display: "block", marginBottom: 8 }}>
            Top Section Banner
          </label>
          <Flex
            align="center"
            justify="center"
            style={{
              height: 240,
              border: "1px dashed #d9d9d9",
              borderRadius: 12,
              background: "#f5f7fb",
              color: "#8c8c8c",
              fontSize: 14,
            }}
          >
            Mock Upload Area • {lang.toUpperCase()}
          </Flex>
        </div>
      )}

      {section === "middle" && (
        <div>
          <Segmented
            size="large"
            value={lang}
            onChange={(v) => setLang(v as Lang)}
            options={[
              { label: "English", value: "en" },
              { label: "Armeninan", value: "am" },
            ]}
            style={{ marginBottom: 16 }}
          />

          <label style={{ display: "block", marginBottom: 6 }}>
            Middle Section Title
          </label>
          <Input
            size="large"
            placeholder="Type here"
            value={middleForm[lang].middleTitle}
            onChange={patchMiddleText("middleTitle")}
            style={{ marginBottom: 16 }}
          />

          <label style={{ display: "block", marginBottom: 6 }}>
            First Step Title
          </label>
          <Input
            size="large"
            placeholder="Type"
            value={middleForm[lang].firstTitle}
            onChange={patchMiddleText("firstTitle")}
            style={{ marginBottom: 12 }}
          />
          <label style={{ display: "block", marginBottom: 6 }}>
            First Step Icon
          </label>
          <Dragger
            {...draggerCommonProps}
            onChange={patchMiddleUpload("firstIcon")}
            fileList={middleForm[lang].firstIcon}
          >
            <Flex
              align="center"
              justify="center"
              style={{ width: "100%", height: "100%", color: "#8c8c8c" }}
            >
              Click or drag file to this area to upload
            </Flex>
          </Dragger>

          <label style={{ display: "block", marginTop: 20, marginBottom: 6 }}>
            Second Step Title
          </label>
          <Input
            size="large"
            placeholder="Type here"
            value={middleForm[lang].secondTitle}
            onChange={patchMiddleText("secondTitle")}
            style={{ marginBottom: 12 }}
          />
          <label style={{ display: "block", marginBottom: 6 }}>
            Second Step Icon
          </label>
          <Dragger
            {...draggerCommonProps}
            onChange={patchMiddleUpload("secondIcon")}
            fileList={middleForm[lang].secondIcon}
          >
            <Flex
              align="center"
              justify="center"
              style={{ width: "100%", height: "100%", color: "#8c8c8c" }}
            >
              Click or drag file to this area to upload
            </Flex>
          </Dragger>

          <label style={{ display: "block", marginTop: 20, marginBottom: 6 }}>
            Therd Step Title
          </label>
          <Input
            size="large"
            placeholder="Type here"
            value={middleForm[lang].thirdTitle}
            onChange={patchMiddleText("thirdTitle")}
            style={{ marginBottom: 12 }}
          />
          <label style={{ display: "block", marginBottom: 6 }}>
            Therd Step Icon
          </label>
          <Dragger
            {...draggerCommonProps}
            onChange={patchMiddleUpload("thirdIcon")}
            fileList={middleForm[lang].thirdIcon}
          >
            <Flex
              align="center"
              justify="center"
              style={{ width: "100%", height: "100%", color: "#8c8c8c" }}
            >
              Click or drag file to this area to upload
            </Flex>
          </Dragger>
        </div>
      )}

      {section === "last" && (
        <div>
          <Segmented
            size="large"
            value={lang}
            onChange={(v) => setLang(v as Lang)}
            options={[
              { label: "English", value: "en" },
              { label: "Armeninan", value: "am" },
            ]}
            style={{ marginBottom: 16 }}
          />

          <label style={{ display: "block", marginBottom: 6 }}>
            Last Section Tittle
          </label>
          <Input
            size="large"
            placeholder="Type here"
            value={lastForm[lang].lastTitle}
            onChange={patchLastTitle()}
            style={{ marginBottom: 16 }}
          />

          <label style={{ display: "block", marginBottom: 6 }}>
            Last Step Icon
          </label>
          <Dragger
            multiple={false}
            maxCount={1}
            beforeUpload={() => false}
            showUploadList={false}
            onChange={patchLastIcon()}
            fileList={lastForm[lang].lastIcon}
            style={{ height: 220, borderRadius: 12, background: "#f5f7fb" }}
          >
            <Flex
              align="center"
              justify="center"
              style={{ width: "100%", height: "100%", color: "#8c8c8c" }}
            >
              Click or drag file to this area to upload
            </Flex>
          </Dragger>
        </div>
      )}
    </div>
  );
};
