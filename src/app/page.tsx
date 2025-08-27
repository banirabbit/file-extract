"use client";

import { ProColumns, TableDropdown } from "@ant-design/pro-components";
import { Button } from "antd";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { FolderAddOutlined, EditOutlined } from "@ant-design/icons";
import UploadForm from "./form";
import ExtractedDataForm from "./extracted-data-form";
import DataComparisonModal from "./data-comparison-modal";
import { useAppStore, Task } from "./store";

const ProTable = dynamic(
  () =>
    import("@ant-design/pro-components").then((mod) => ({
      default: mod.ProTable,
    })),
  { ssr: false }
);

export default function Home() {
  const {
    taskList,
    uploadFormVisible,
    extractedDataFormVisible,
    detailModalVisible,
    extractedData,
    firstParseData,
    currentTaskName,
    currentFileName,
    currentTaskDetail,
    addTask,
    setUploadFormVisible,
    setExtractedDataFormVisible,
    setDetailModalVisible,
    setExtractedData,
    setFirstParseData,
    setCurrentTaskName,
    setCurrentFileName,
    setCurrentTaskDetail,
    closeAllModals,
  } = useAppStore();

  useEffect(() => {
    console.log("taskList更新:", taskList);
  }, [taskList]);

  const columns: ProColumns<Record<string, any>>[] = [
    {
      title: "任务名称",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "文件名称",
      dataIndex: "type",
      key: "type",
    },
    {
      title: "创建时间",
      dataIndex: "containers",
      key: "containers",
    },
    {
      title: "操作",
      width: 180,
      key: "option",
      valueType: "option",
      render: (_, record) => [
          <Button
            key="detail"
            type="link"
            onClick={() => {
              setCurrentTaskDetail(record as Task);
              setDetailModalVisible(true);
            }}
          >
            查看详情
          </Button>,
        ],
    },
  ];
  return (
    <div>
      <ProTable
        columns={columns}
        dataSource={taskList}
        rowKey="key"
        search={false}
        headerTitle={
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Button
              icon={<FolderAddOutlined />}
              onClick={() => {
                setUploadFormVisible(true);
              }}
              type="primary"
            >
              文件提取
            </Button>
          </div>
        }
        pagination={{
          showQuickJumper: true,
        }}
      />
      <UploadForm
        visible={uploadFormVisible}
        onCancel={() => setUploadFormVisible(false)}
        onSubmit={async (data) => {
          console.log('从UploadForm接收到的数据:', data);
          // data包含: { taskName, fileName, extractedData, rawText }
          setCurrentTaskName(data.taskName || '');
          setCurrentFileName(data.fileName || '');
          setFirstParseData(data.extractedData || {});
          setExtractedData(data.extractedData || {});
          setUploadFormVisible(false);
          setExtractedDataFormVisible(true);
        }}
      />
      <ExtractedDataForm
        visible={extractedDataFormVisible}
        extractedData={extractedData}
        firstParseData={firstParseData}
        taskName={currentTaskName}
        fileName={currentFileName}
        onCancel={() => setExtractedDataFormVisible(false)}
        onSubmit={async (data) => {
          console.log("提交的数据:", data);
          setExtractedDataFormVisible(false);
        }}
        onTaskSubmit={(taskData) => {
          console.log("接收到的taskData:", taskData);
          // 直接使用传入的完整taskData
          addTask(taskData as Task);
          // 关闭所有模态框
          requestAnimationFrame(() => closeAllModals());
        }}
      />
      <DataComparisonModal
        visible={detailModalVisible}
        firstData={currentTaskDetail?.firstParseData || {}}
        secondData={currentTaskDetail?.secondParseData || {}}
        formFields={currentTaskDetail?.formFields || []}
        mode="view"
        onCancel={() => setDetailModalVisible(false)}
        onSubmit={async () => {
          setDetailModalVisible(false);
        }}
      />
    </div>
  );
}
