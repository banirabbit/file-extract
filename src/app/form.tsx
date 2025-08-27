"use client";

import {
  ModalForm,
  ProFormText,
  ProFormUploadDragger,
} from "@ant-design/pro-components";
import { App, Form } from "antd";

import axios from "axios";
import _ from "lodash";
import mammoth from "mammoth";
import { useEffect, useState } from "react";

export type ParamFormData = Record<string, any> & Partial<any>;

export type ParamFormProps = {
  onCancel: (flag?: boolean, formVals?: ParamFormData) => void;
  onSubmit: (values: ParamFormData) => Promise<void>;
  visible: boolean;
};

const UploadForm: React.FC<ParamFormProps> = (props: any) => {
  const [form] = Form.useForm<any>();
  const [uploadFlag, setUploadFlag] = useState<boolean>(true);
  const [readFile, setReadFile] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const { message } = App.useApp();

  const { visible } = props;

  const labels = [
    "转让标的名称",
    "转让标的现状描述",
    "转让标的评估机构",
    "转让标的核准（备案）机构",
    "转让标的核准（备案）日期",
    "转让标的机构类型",
    "转让标的资产评估基准日",
    "转让标的资产评估值",
    "律师事务所共有情况",
    "律师事务所抵押、租赁等他项权利情况",
    "律师事务所权利人是否行使优先受让权",
    "转让方决议",
    "转让行为国资监管机构名称",
    "转让行为国资监管机构所属集团或主管部门名称",
    "转让行为国资监管机构统一社会信用代码或组织机构代码",
    "转让行为批准单位名称",
    "转让行为批准文件类型",
    "转让行为批准文件名称",
    "转让行为批准文件文号",
    "转让行为批准日期",
    "转让底价",
    "价款支付方式",
    "付款期限要求",
    "交易条件",
    "交易价款收款账户开户行及账号",
    "发布信息披露媒体",
    "转让方被授权人姓名",
    "转让方被授权人身份证号",
    "转让方手机号码",
    "转让方电子邮箱",
    "转让方通讯地址",
    "授权日期",
  ];

  useEffect(() => {
    if (visible) {
      form.resetFields();
    }
  }, [form, props.visible]);

  const handleCancel = () => {
    props.onCancel();
  };

  const handleFinish = async () => {
    if (uploadFlag) {
      message.error("正在上传中，请稍后");
      return;
    }
    message.loading("正在进行解析，请稍后...", 0);
    const formValues = await form.validateFields();
    const QWEN_API_KEY = "sk-602d919c429d4f3fa6ba0bb4c8f1dc32"; // 请替换为实际的API密钥
    const QWEN_API_URL =
      "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions";

    const prompt = `
      请分析以下Word文档内容，提取资产转让相关的信息。
      需要提取的字段包括：
      "${labels.join('","')}"

      请按照以下JSON格式返回结果，只返回能从文档中找到的字段信息：
      {
          "analysis": "对文档内容的简要分析",
          "extractedData": {
              "字段名": "从文档中提取的值",
              ...
          }
      }

      如果某个字段在文档中没有找到，请不要包含该字段。

      文档内容：
      ${readFile}
    `;

    try {
      const res = await axios.post(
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

      const aiResponse = res.data.choices[0].message.content;
      const json = JSON.parse(aiResponse);
      message.destroy();
      // 构造完整的数据对象，包含任务名称和提取的数据
      const completeData = {
        taskName: formValues.name,
        fileName: fileName, // 可以从文件对象中获取实际文件名
        extractedData: json.extractedData || {},
        rawText: readFile,
      };

      // 调用父组件的onSubmit，传递完整数据
      await props.onSubmit(completeData);
    } catch (error) {
      console.error("AI解析失败:", error);
      message.error("文件解析失败，请重试");
    }
  };

  const handleUpload = async (options: any) => {
    setUploadFlag(true);
    const { file, onSuccess } = options;

    const arrayBuffer = await file.arrayBuffer();

    const result = await mammoth.extractRawText({ arrayBuffer });
    const text = result.value;
    setFileName(file.name);
    setReadFile(text);
    setUploadFlag(false);
    onSuccess();
  };

  return (
    <>
      <ModalForm
        title="文件提取"
        open={visible}
        layout="horizontal"
        form={form}
        grid={true}
        width={600}
        labelCol={{ span: 4 }}
        modalProps={{
          destroyOnHidden: true,
          onCancel: () => {
            handleCancel();
          },
        }}
        onFinish={async () => {
          await handleFinish()
            .then(() => {
              return true;
            })
            .catch(() => {
              return false;
            });
        }}
      >
        <ProFormText
          required
          name="name"
          label="任务名称"
          placeholder="请输入任务名称"
        />
        <ProFormUploadDragger
          label="文件"
          description="仅支持docx格式文件"
          name="dragger"
          max={1}
          accept=".docx"
          fieldProps={{
            customRequest: handleUpload,
          }}
          rules={[
            {
              required: true,
              message: "请上传文件",
            },
          ]}
        />
      </ModalForm>
    </>
  );
};

export default UploadForm;
