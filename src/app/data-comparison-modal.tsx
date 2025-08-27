"use client";

import { Button, Modal, Card } from "antd";
import { App } from "antd";

export type DataComparisonModalProps = {
  visible: boolean;
  firstData: Record<string, any>;
  secondData: Record<string, any>;
  formFields: Array<{
    name: string;
    label: string;
    type: string;
    required: boolean;
    options?: string[];
  }>;
  onCancel: () => void;
  onSubmit: () => Promise<void>;
  mode?: "selection" | "view"; // 新增模式属性
  form?: any;
  onTaskSubmit?: (taskData: Record<string, any>) => void;
  uploadedData?: Record<string, any>;
  firstParseData?: Record<string, any>;
  finalData?: Record<string, any>;
  extractedData?: Record<string, any>;
  onMainCancel?: () => void; // 主模态框的关闭回调
  taskName?: string;
  fileName?: string;
};

const DataComparisonModal: React.FC<DataComparisonModalProps> = ({
  visible,
  firstData,
  secondData,
  formFields,
  onCancel,
  onSubmit,
  mode = "selection",
  form,
  onTaskSubmit,
  uploadedData = {},
  firstParseData,
  finalData = {},
  extractedData = {},
  onMainCancel,
  taskName = "",
  fileName = "",
}) => {
  const { message } = App.useApp();

  const handleSubmit = async () => {
    const currentFormData = form?.getFieldsValue() || {};

    try {
      if (onTaskSubmit) {
        const currentFormData = form?.getFieldsValue?.() || {};
        const taskData = {
          key: Date.now().toString(),
          name: taskName || currentFormData.transferSubjectName || "未命名任务",
          type: fileName || "上传的文件.docx",
          containers: new Date().toLocaleString(),
          data: currentFormData,
          fileName: fileName || "上传的文件.docx",
          createTime: new Date().toLocaleString(),
          extractedData: currentFormData,
          // firstParseData:
          //   Object.keys(uploadedData).length > 0
          //     ? uploadedData
          //     : firstParseData || {},
          // secondParseData:
          //   Object.keys(finalData).length > 0 ? finalData : extractedData,
          firstParseData: resolvedFirstData,    // 统一
          secondParseData: resolvedSecondData,  // 统一
          formFields: formFields,
        };
        onTaskSubmit(taskData);
        message.success("数据保存成功");
        onCancel(); // 关闭对比模态框
        if (onMainCancel) {
          onMainCancel(); // 关闭主模态框
        }
      } else {
        await onSubmit();
        message.success("数据保存成功");
        onCancel(); // 关闭对比模态框
      }
    } catch (error) {
      message.error("数据保存失败");
    }
  };

  // const getFieldDifference = (fieldName: string) => {
  //   const field = formFields.find((f) => f.name === fieldName);
  //   const fieldLabel = field?.label || fieldName;

  //   // 获取第一次解析的数据
  //   const firstValue =
  //     firstData?.[fieldName] ||
  //     firstData?.[fieldLabel] ||
  //     "";

  //   // 获取第二次的数据
  //   const secondValue =
  //     secondData?.[fieldName] ||
  //     secondData?.[fieldLabel] ||
  //     "";

  //   return {
  //     hasChange: String(firstValue).trim() !== String(secondValue).trim(),
  //     firstValue: String(firstValue),
  //     secondValue: String(secondValue),
  //   };
  // };
  const getFieldDifference = (fieldName: string) => {
    const field = formFields.find((f) => f.name === fieldName);
    const label = field?.label || fieldName;

    const firstValue =
      resolvedFirstData?.[fieldName] ?? resolvedFirstData?.[label] ?? "";
    const secondValue =
      resolvedSecondData?.[fieldName] ?? resolvedSecondData?.[label] ?? "";

    const s1 = String(firstValue).trim();
    const s2 = String(secondValue).trim();
    return { hasChange: s1 !== s2, firstValue: s1, secondValue: s2 };
  };
  const resolvedFirstData =
    firstData && Object.keys(firstData).length > 0
      ? firstData
      : Object.keys(uploadedData || {}).length > 0
      ? uploadedData
      : firstParseData || {};

  const resolvedSecondData =
    secondData && Object.keys(secondData).length > 0
      ? secondData
      : Object.keys(finalData || {}).length > 0
      ? finalData
      : Object.keys(extractedData || {}).length > 0
      ? extractedData
      : form?.getFieldsValue?.() || {};

  return (
    <Modal
      title={mode === "view" ? "数据对比详情" : "数据对比确认"}
      open={visible}
      width={1200}
      onCancel={onCancel}
      footer={
        mode === "view"
          ? [
              <Button key="close" onClick={onCancel}>
                关闭
              </Button>,
            ]
          : [
              <Button
                key="confirm"
                type="primary"
                onClick={() => handleSubmit()}
              >
                确认保存
              </Button>,
            ]
      }
    >
      <div style={{ maxHeight: "600px", overflow: "auto" }}>
        {formFields.map((field) => {
          const diff = getFieldDifference(field.name);
          return (
            <Card
              key={field.name}
              size="small"
              title={field.label}
              style={{
                marginBottom: "8px",
                border: diff.hasChange
                  ? "2px solid #ff4d4f"
                  : "1px solid #d9d9d9",
              }}
            >
              <div style={{ display: "flex", gap: "16px" }}>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontWeight: "bold",
                      marginBottom: "4px",
                      color: "#1890ff",
                    }}
                  >
                    第一次解析:
                  </div>
                  <div
                    style={{
                      padding: "8px",
                      backgroundColor: diff.hasChange ? "#fff2f0" : "#f6f6f6",
                      borderRadius: "4px",
                      minHeight: "32px",
                    }}
                  >
                    {diff.secondValue || "(空)"}
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontWeight: "bold",
                      marginBottom: "4px",
                      color: "#52c41a",
                    }}
                  >
                    第二次数据:
                  </div>
                  <div
                    style={{
                      padding: "8px",
                      backgroundColor: diff.hasChange ? "#f6ffed" : "#f6f6f6",
                      borderRadius: "4px",
                      minHeight: "32px",
                    }}
                  >
                    {diff.firstValue || "(空)"}
                  </div>
                </div>
              </div>
              {diff.hasChange && (
                <div
                  style={{
                    marginTop: "8px",
                    padding: "4px 8px",
                    backgroundColor: "#fff7e6",
                    borderRadius: "4px",
                    fontSize: "12px",
                    color: "#fa8c16",
                  }}
                >
                  ⚠️ 数据有差异
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </Modal>
  );
};

export default DataComparisonModal;
