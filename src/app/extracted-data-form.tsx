"use client";

import {
  ModalForm,
  ProFormText,
  ProFormTextArea,
  ProFormSelect,
  ProFormUploadDragger,
} from "@ant-design/pro-components";
import { App, Form, Button, Tabs } from "antd";
import { useEffect, useState } from "react";
import axios from "axios";
import mammoth from "mammoth";
import DataComparisonModal from "./data-comparison-modal";

export type ExtractedDataFormProps = {
  visible: boolean;
  extractedData: Record<string, any>;
  firstParseData?: Record<string, any>;
  onCancel: () => void;
  onSubmit: (values: Record<string, any>) => Promise<void>;
  onTaskSubmit?: (taskData: Record<string, any>) => void;
  taskName?: string;
  fileName?: string;
};

const ExtractedDataForm: React.FC<ExtractedDataFormProps> = (props) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const {
    visible,
    extractedData,
    firstParseData,
    onCancel,
    onSubmit,
    onTaskSubmit,
    taskName = "",
    fileName = "",
  } = props;

  const [currentStep, setCurrentStep] = useState<"edit" | "upload" | "compare">(
    "edit"
  );
  const [uploadedData, setUploadedData] = useState<Record<string, any>>({});
  const [isFirstParse, setIsFirstParse] = useState(true);
  const [compareVisible, setCompareVisible] = useState(false);
  const [finalData, setFinalData] = useState<Record<string, any>>({});
  const [uploadFlag, setUploadFlag] = useState(true);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedText, setUploadedText] = useState<string>("");
  const [isAiParsing, setIsAiParsing] = useState(false);

  const FIXED_FORM_FIELDS = [
    {
      name: "transferSubjectName",
      label: "转让标的名称",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "transferSubjectDescription",
      label: "转让标的现状描述",
      type: "textarea",
      required: currentStep === "edit",
    },
    {
      name: "evaluationAgency",
      label: "转让标的评估机构",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "approvalAgency",
      label: "转让标的核准（备案）机构",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "approvalDate",
      label: "转让标的核准（备案）日期",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "agencyType",
      label: "转让标的机构类型",
      type: "text",
      // options: ["核准", "备案"],
      required: currentStep === "edit",
    },
    {
      name: "evaluationBaseDate",
      label: "转让标的资产评估基准日",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "evaluationValue",
      label: "转让标的资产评估值",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "lawFirmOwnership",
      label: "律师事务所共有情况",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "lawFirmRights",
      label: "律师事务所抵押、租赁等他项权利情况",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "preemptiveRight",
      label: "律师事务所权利人是否行使优先受让权",
      type: "text",
      // options: ["是", "否"],
      required: currentStep === "edit",
    },
    {
      name: "transferorResolution",
      label: "转让方决议",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "stateAssetSupervisionAgency",
      label: "转让行为国资监管机构名称",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "supervisionAgencyGroup",
      label: "转让行为国资监管机构所属集团或主管部门名称",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "supervisionAgencyCode",
      label: "转让行为国资监管机构统一社会信用代码或组织机构代码",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "approvalUnit",
      label: "转让行为批准单位名称",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "approvalDocumentType",
      label: "转让行为批准文件类型",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "approvalDocumentName",
      label: "转让行为批准文件名称",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "approvalDocumentNumber",
      label: "转让行为批准文件文号",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "transferApprovalDate",
      label: "转让行为批准日期",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "minimumPrice",
      label: "转让底价",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "paymentMethod",
      label: "价款支付方式",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "paymentDeadline",
      label: "付款期限要求",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "transactionConditions",
      label: "交易条件",
      type: "textarea",
      required: currentStep === "edit",
    },
    {
      name: "paymentAccount",
      label: "交易价款收款账户开户行及账号",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "disclosureMedia",
      label: "发布信息披露媒体",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "authorizedPersonName",
      label: "转让方被授权人姓名",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "authorizedPersonId",
      label: "转让方被授权人身份证号",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "transferorPhone",
      label: "转让方手机号码",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "transferorEmail",
      label: "转让方电子邮箱",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "transferorAddress",
      label: "转让方通讯地址",
      type: "text",
      required: currentStep === "edit",
    },
    {
      name: "authorizationDate",
      label: "授权日期",
      type: "text",
      required: currentStep === "edit",
    },
  ];

  useEffect(() => {
    if (visible && extractedData) {
      console.log("ExtractedDataForm接收到的extractedData:", extractedData);
      // 将提取的数据填充到表单中
      const formData: Record<string, any> = {};
      FIXED_FORM_FIELDS.forEach((field) => {
        const value =
          extractedData[field.label] || extractedData[field.name] || "";
        formData[field.name] = value;
      });
      console.log("设置到表单的数据:", formData);
      form.setFieldsValue(formData);
    }
  }, [visible, extractedData, form]);

  const handleUpload = async (options: any) => {
    if (!uploadFlag) {
      message.error("正在上传中，请稍后");
      return;
    }
    const { file, onSuccess, onError } = options;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      setUploadedText(result.value);
      onSuccess();
    } catch (error) {
      console.error("文件处理失败:", error);
      message.error("文件处理失败");
      onError(error);
    }
  };

  const handleFinish = async (values: Record<string, any>) => {
    console.log('[EDF] handleFinish start', { now: Date.now() });
    try {
      if (currentStep === "upload" && uploadedText) {
        // 如果是上传标签页且有上传的文件，进行解析
        setIsAiParsing(true);
        setUploadFlag(false);
        message.loading("正在进行解析，请稍后...", 0);

        const QWEN_API_KEY = "sk-602d919c429d4f3fa6ba0bb4c8f1dc32";
        const fieldNames = FIXED_FORM_FIELDS.map((field) => field.label).join(
          '", "'
        );
       
        const QWEN_API_URL =
          "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions";

        const prompt = `
        请分析以下Word文档内容，提取资产转让相关的信息。
        需要提取的字段包括以下，必须包含所有的：
        "${fieldNames}"

        请按照以下JSON格式返回结果，只返回能从文档中找到的字段信息：
        {
            "analysis": "对文档内容的简要分析",
            "extractedData": {
                "字段名": "从文档中提取的值",
                ...
            }
        }

        文档内容：
        ${uploadedText}
      `;

        const response = await axios.post(
          QWEN_API_URL,
          {
            model: "qwen-turbo",
            messages: [
              {
                role: "user",
                content: prompt,
              },
            ],
            temperature: 0.3,
            max_tokens: 2000,
          },
          {
            headers: {
              Authorization: `Bearer ${QWEN_API_KEY}`,
              "Content-Type": "application/json",
            },
          }
        );

        message.destroy();
        const aiResponse = response.data.choices[0].message.content;
        const json = JSON.parse(aiResponse);
        
        console.log('当前uploadedData:', uploadedData);
        console.log('解析得到的数据:', json.extractedData);
        console.log('是否第一次解析:', isFirstParse);
        
        // 使用isFirstParse标志来判断是第一次还是第二次解析
        if (isFirstParse) {
          console.log('第一次解析，保存到uploadedData');
          setUploadedData(json.extractedData || {});
          setIsFirstParse(false);
        } else {
          console.log('第二次解析，保存到finalData');
          setFinalData(json.extractedData || {});
        }
        setUploadFlag(true);
        setIsAiParsing(false);
      } else {
        // 如果是手动编辑标签页，直接使用表单数据
        setFinalData(values);
      }

      setCompareVisible(true);
      return true;
    } catch (error) {
      message.destroy();
      console.error("解析失败:", error);
      message.error("解析失败，请重试");
      setUploadFlag(true);
      setIsAiParsing(false);
      return false;
    }
  };

  const renderFormField = (field: any) => {
    const commonProps = {
      name: field.name,
      label: field.label,
      rules: field.required
        ? [{ required: true, message: `请输入${field.label}` }]
        : [],
    };

    switch (field.type) {
      case "textarea":
        return (
          <ProFormTextArea
            key={field.name}
            {...commonProps}
            placeholder={`请输入${field.label}`}
          />
        );
      case "select":
        return (
          <ProFormSelect
            key={field.name}
            {...commonProps}
            options={field.options?.map((option: string) => ({
              label: option,
              value: option,
            }))}
            placeholder={`请选择${field.label}`}
          />
        );
      case "tel":
        return (
          <ProFormText
            key={field.name}
            {...commonProps}
            placeholder={`请输入${field.label}`}
            fieldProps={{ type: "tel" }}
          />
        );
      case "email":
        return (
          <ProFormText
            key={field.name}
            {...commonProps}
            placeholder={`请输入${field.label}`}
            fieldProps={{ type: "email" }}
          />
        );
      default:
        return (
          <ProFormText
            key={field.name}
            {...commonProps}
            placeholder={`请输入${field.label}`}
          />
        );
    }
  };

  const renderUploadTab = () => (
    <div>
      <ProFormUploadDragger
        label="上传Word文档"
        description="仅支持.docx格式文件，上传后点击'确认并对比'按钮进行解析"
        name="dragger"
        max={1}
        accept=".docx"
        fieldProps={{
          customRequest: handleUpload,
        }}
      />
    </div>
  );

  const renderEditTab = () => (
    <div>{FIXED_FORM_FIELDS.map(renderFormField)}</div>
  );

  return (
    <>
      <ModalForm
        title="数据编辑"
        open={visible && !compareVisible}
        form={form}
        layout="vertical"
        width={800}
        modalProps={{
          destroyOnHidden: true,
          onCancel: onCancel,
        }}
        loading={isAiParsing}
        submitter={{
          searchConfig: {
            submitText: isAiParsing ? "解析中..." : "确认并对比",
            resetText: "取消",
          },
        }}
        onFinish={async (values) => {
          // 在文件上传标签页时，绕过表单验证直接调用handleFinish
          if (currentStep === "upload") {
            await handleFinish({});
            return false; // 阻止默认的表单提交行为
          } else {
            await handleFinish(values);
            return false;
          }
        }}
      >
        <Tabs
          activeKey={currentStep === "upload" ? "upload" : "edit"}
          onChange={(key) => setCurrentStep(key as "edit" | "upload")}
          items={[
            {
              key: "edit",
              label: "手动编辑",
              children: renderEditTab(),
            },
            {
              key: "upload",
              label: "文件上传",
              children: renderUploadTab(),
            },
          ]}
        />
      </ModalForm>
      <DataComparisonModal
        visible={compareVisible}
        firstData={
          Object.keys(uploadedData).length > 0 ? uploadedData : extractedData
        }
        secondData={
          Object.keys(finalData).length > 0 ? finalData : {}
        }
        formFields={FIXED_FORM_FIELDS}
        form={form}
        onTaskSubmit={onTaskSubmit}
        uploadedData={uploadedData}
        firstParseData={firstParseData}
        finalData={finalData}
        extractedData={extractedData}
        taskName={taskName}
        fileName={fileName}
        onCancel={() => {
          setCompareVisible(false);
        }}
        onMainCancel={onCancel}
        onSubmit={async () => {
          setCompareVisible(false);
          const currentFormData = form.getFieldsValue();
          await onSubmit(currentFormData);
        }}
      />
    </>
  );
};

export default ExtractedDataForm;
