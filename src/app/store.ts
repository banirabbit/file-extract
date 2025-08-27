import { create } from 'zustand';

export interface Task {
  key: string;
  name: string;
  type: string;
  containers: string;
  data: Record<string, any>;
  fileName?: string;
  createTime?: string;
  extractedData?: Record<string, any>;
  firstParseData?: Record<string, any>;
  secondParseData?: Record<string, any>;
  formFields?: Array<{
    name: string;
    label: string;
    type: string;
    required: boolean;
    options?: string[];
  }>;
}

export interface AppState {
  // 任务列表
  taskList: Task[];
  
  // 模态框状态
  uploadFormVisible: boolean;
  extractedDataFormVisible: boolean;
  detailModalVisible: boolean;
  
  // 表单数据
  extractedData: Record<string, any>;
  firstParseData: Record<string, any>;
  currentTaskName: string;
  currentFileName: string;
  
  // 详情查看数据
  currentTaskDetail: Task | null;
  
  // Actions
  addTask: (task: Task) => void;
  setUploadFormVisible: (visible: boolean) => void;
  setExtractedDataFormVisible: (visible: boolean) => void;
  setDetailModalVisible: (visible: boolean) => void;
  setExtractedData: (data: Record<string, any>) => void;
  setFirstParseData: (data: Record<string, any>) => void;
  setCurrentTaskDetail: (task: Task | null) => void;
  setCurrentTaskName: (name: string) => void;
  setCurrentFileName: (fileName: string) => void;
  closeAllModals: () => void;
  resetFormData: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  // 初始状态
  taskList: [],
  uploadFormVisible: false,
  extractedDataFormVisible: false,
  detailModalVisible: false,
  extractedData: {},
  firstParseData: {},
  currentTaskName: '',
  currentFileName: '',
  currentTaskDetail: null,
  
  // Actions
  addTask: (task) => set((state) => ({ 
    taskList: [...state.taskList, task] 
  })),
  
  setUploadFormVisible: (visible) => set({ uploadFormVisible: visible }),
  
  setExtractedDataFormVisible: (visible) => set({ extractedDataFormVisible: visible }),
  
  setDetailModalVisible: (visible) => set({ detailModalVisible: visible }),
  
  setExtractedData: (data) => set({ extractedData: data }),
  
  setFirstParseData: (data) => set({ firstParseData: data }),
  
  setCurrentTaskDetail: (task) => set({ currentTaskDetail: task }),
  
  setCurrentTaskName: (name) => set({ currentTaskName: name }),
  
  setCurrentFileName: (fileName) => set({ currentFileName: fileName }),
  
  closeAllModals: () => set({ 
    uploadFormVisible: false, 
    extractedDataFormVisible: false,
    detailModalVisible: false 
  }),
  
  resetFormData: () => set({ 
    extractedData: {}, 
    firstParseData: {},
    currentTaskName: '',
    currentFileName: '',
    currentTaskDetail: null 
  }),
}));