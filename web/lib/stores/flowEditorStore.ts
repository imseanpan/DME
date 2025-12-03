import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// 定义本地类型，避免直接依赖 @xyflow/react
interface Position {
  x: number;
  y: number;
}

// 节点数据类型
interface NodeData {
  label?: string;
  nodeType?: string;
  config?: NodeConfig;
  [key: string]: unknown;
}

// 边数据类型
interface EdgeData {
  relationType?: string;
  [key: string]: unknown;
}

export interface Node {
  id: string;
  type?: string;
  position: Position;
  data: NodeData;
  [key: string]: unknown;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  data?: EdgeData;
  [key: string]: unknown;
}

// 节点类型定义
export interface NodeCategory {
  name: string;
  color: string;
  nodes: NodeType[];
}

export interface NodeType {
  type: string;
  label: string;
  icon: string; // lucide icon name
  desc: string;
}

// 节点配置
export interface NodeConfig {
  id: string;
  type: string;
  name: string;
  debugMode?: boolean;
  configuration: Record<string, unknown>;
  additionalInfo: {
    description?: string;
    [key: string]: unknown;
  };
}

// 规则链数据结构（对应 Redis 存储格式）
export interface RuleChain {
  ruleChain: {
    id: string;
    name: string;
    root: boolean;
    debugMode: boolean;
    configuration: {
      vars?: Record<string, unknown>;
    };
    additionalInfo: {
      description?: string;
      layoutX?: number;
      layoutY?: number;
      width?: number;
      height?: number;
      title?: string;
      updateTime?: string;
      startNodePosition?: Position;
    };
  };
  metadata: {
    nodes: Node[];
    connections: Array<{
      fromId: string;
      toId: string;
      type: string;
    }>;
    endpoints: unknown[];
  };
}

// 规则链配置
export interface RuleChainConfig {
  id: string;
  name: string;
  description?: string;
  debugMode?: boolean;
  configuration?: Record<string, unknown>;
}

// Dialog 状态
interface DialogState {
  nodeConfigOpen: boolean;
  chainSettingsOpen: boolean;
}

// Flow Editor State
interface FlowEditorState {
  // Flow 数据
  nodes: Node[];
  edges: Edge[];
  
  // 选中的节点
  selectedNode: Node | null;
  selectedNodeConfig: NodeConfig | null;
  
  // 规则链配置
  ruleChain: RuleChainConfig;
  
  // Dialog 状态
  dialogs: DialogState;
  
  // 节点计数器
  nodeIdCounter: number;
  
  // 历史记录 (用于撤销/重做)
  history: {
    past: Array<{ nodes: Node[]; edges: Edge[] }>;
    future: Array<{ nodes: Node[]; edges: Edge[] }>;
  };
  
  // Actions
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (node: Node) => void;
  updateNode: (id: string, data: Partial<Node>) => void;
  removeNode: (id: string) => void;
  addEdge: (edge: Edge) => void;
  removeEdge: (id: string) => void;
  
  // 选择
  selectNode: (node: Node | null) => void;
  setSelectedNodeConfig: (config: NodeConfig | null) => void;
  
  // 规则链
  setRuleChain: (config: Partial<RuleChainConfig>) => void;
  
  // Dialog
  openNodeConfig: () => void;
  closeNodeConfig: () => void;
  openChainSettings: () => void;
  closeChainSettings: () => void;
  
  // 历史
  undo: () => void;
  redo: () => void;
  saveHistory: () => void;
  
  // 节点 ID
  getNextNodeId: () => string;
  
  // 重置
  reset: () => void;
  
  // 保存和加载
  exportToRuleChain: () => RuleChain;
  importFromRuleChain: (data: RuleChain) => void;
  setChainId: (id: string) => void;
  
  // 服务端操作
  saveToServer: (userId?: string) => Promise<{ success: boolean; error?: string }>;
  loadFromServer: (chainId: string) => Promise<{ success: boolean; error?: string }>;
}

// 初始节点
const initialNodes: Node[] = [
  {
    id: "start",
    type: "input",
    data: { label: "开始", nodeType: "start" },
    position: { x: 100, y: 200 },
  },
];

const initialEdges: Edge[] = [];

const initialRuleChain: RuleChainConfig = {
  id: "chain_001",
  name: "未命名规则链",
  description: "",
  debugMode: false,
};

export const useFlowEditorStore = create<FlowEditorState>()(
  // TODO: 暂时禁用 persist 来排查问题
  // persist(
    (set, get) => ({
      // 初始状态
      nodes: initialNodes,
      edges: initialEdges,
      selectedNode: null,
      selectedNodeConfig: null,
      ruleChain: initialRuleChain,
      dialogs: {
        nodeConfigOpen: false,
        chainSettingsOpen: false,
      },
      nodeIdCounter: 1,
      history: {
        past: [],
        future: [],
      },

      // Nodes
      setNodes: (nodes) => set({ nodes }),
      
      setEdges: (edges) => set({ edges }),
      
      addNode: (node) => {
        const state = get();
        state.saveHistory();
        set({ nodes: [...state.nodes, node] });
      },
      
      updateNode: (id, data) => {
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.id === id ? { ...node, ...data } : node
          ),
        }));
      },
      
      removeNode: (id) => {
        const state = get();
        state.saveHistory();
        set({
          nodes: state.nodes.filter((node) => node.id !== id),
          edges: state.edges.filter(
            (edge) => edge.source !== id && edge.target !== id
          ),
          selectedNode: state.selectedNode?.id === id ? null : state.selectedNode,
        });
      },
      
      addEdge: (edge) => {
        const state = get();
        state.saveHistory();
        set({ edges: [...state.edges, edge] });
      },
      
      removeEdge: (id) => {
        const state = get();
        state.saveHistory();
        set({ edges: state.edges.filter((edge) => edge.id !== id) });
      },

      // 选择
      selectNode: (node) => set({ selectedNode: node }),
      
      setSelectedNodeConfig: (config) => set({ selectedNodeConfig: config }),

      // 规则链
      setRuleChain: (config) =>
        set((state) => ({
          ruleChain: { ...state.ruleChain, ...config },
        })),

      // Dialog
      openNodeConfig: () =>
        set((state) => ({
          dialogs: { ...state.dialogs, nodeConfigOpen: true },
        })),
        
      closeNodeConfig: () =>
        set((state) => ({
          dialogs: { ...state.dialogs, nodeConfigOpen: false },
        })),
        
      openChainSettings: () =>
        set((state) => ({
          dialogs: { ...state.dialogs, chainSettingsOpen: true },
        })),
        
      closeChainSettings: () =>
        set((state) => ({
          dialogs: { ...state.dialogs, chainSettingsOpen: false },
        })),

      // 历史记录
      saveHistory: () => {
        const { nodes, edges, history } = get();
        set({
          history: {
            past: [...history.past.slice(-49), { nodes, edges }], // 最多保存 50 条
            future: [],
          },
        });
      },
      
      undo: () => {
        const { history, nodes, edges } = get();
        if (history.past.length === 0) return;
        
        const previous = history.past[history.past.length - 1];
        if (!previous) return;
        
        const newPast = history.past.slice(0, -1);
        
        set({
          nodes: previous.nodes,
          edges: previous.edges,
          history: {
            past: newPast,
            future: [{ nodes, edges }, ...history.future],
          },
        });
      },
      
      redo: () => {
        const { history, nodes, edges } = get();
        if (history.future.length === 0) return;
        
        const next = history.future[0];
        if (!next) return;
        
        const newFuture = history.future.slice(1);
        
        set({
          nodes: next.nodes,
          edges: next.edges,
          history: {
            past: [...history.past, { nodes, edges }],
            future: newFuture,
          },
        });
      },

      // 节点 ID
      getNextNodeId: () => {
        const current = get().nodeIdCounter;
        set({ nodeIdCounter: current + 1 });
        return `node_${current}`;
      },

      // 重置
      reset: () =>
        set({
          nodes: initialNodes,
          edges: initialEdges,
          selectedNode: null,
          selectedNodeConfig: null,
          ruleChain: initialRuleChain,
          dialogs: {
            nodeConfigOpen: false,
            chainSettingsOpen: false,
          },
          nodeIdCounter: 1,
          history: {
            past: [],
            future: [],
          },
        }),
      
      // 导出为 RuleChain 格式
      exportToRuleChain: (): RuleChain => {
        const { nodes, edges, ruleChain } = get();
        
        // 找到 start 节点的位置
        const startNode = nodes.find(n => n.id === "start");
        
        // 转换边为连接关系
        const connections = edges.map((edge) => ({
          fromId: edge.source,
          toId: edge.target,
          type: edge.data?.relationType || "Success",
        }));
        
        return {
          ruleChain: {
            id: ruleChain.id,
            name: ruleChain.name,
            root: true,
            debugMode: ruleChain.debugMode || false,
            configuration: {
              vars: ruleChain.configuration || {},
            },
            additionalInfo: {
              description: ruleChain.description || "",
              updateTime: new Date().toISOString(),
              // 保存 start 节点的位置
              startNodePosition: startNode?.position || { x: 100, y: 200 },
            },
          },
          metadata: {
            nodes: nodes.filter((n) => n.id !== "start"),
            connections,
            endpoints: [],
          },
        };
      },
      
      // 从 RuleChain 格式导入
      importFromRuleChain: (data: RuleChain) => {
        const { ruleChain: rc, metadata } = data;
        
        console.log('Importing RuleChain:', JSON.stringify(data, null, 2));
        
        // 转换连接关系为边
        const edges: Edge[] = metadata.connections.map((conn, index) => ({
          id: `edge_${index}`,
          source: conn.fromId,
          target: conn.toId,
          animated: true,
          data: {
            relationType: conn.type,
          },
        }));
        
        // 恢复节点（加上起始节点）- 确保每个节点都有 position 和 type
        const importedNodes: Node[] = metadata.nodes.map((node) => ({
          ...node,
          type: node.type || "customNode", // 确保有节点类型
          position: node.position || { x: 200, y: 200 }, // 如果没有位置，给默认值
        }));
        
        // 恢复 start 节点的位置
        const startPosition = rc.additionalInfo.startNodePosition || { x: 100, y: 200 };
        
        const nodes: Node[] = [
          {
            id: "start",
            type: "input",
            data: { label: "开始", nodeType: "start" },
            position: startPosition,
          },
          ...importedNodes,
        ];
        
        console.log('Imported nodes:', JSON.stringify(nodes, null, 2));
        
        // 找出最大的节点 ID 数字，更新 nodeIdCounter
        let maxNodeId = 0;
        for (const node of nodes) {
          const match = node.id.match(/^node_(\d+)$/);
          if (match) {
            const nodeNum = Number.parseInt(match[1]!, 10);
            if (nodeNum > maxNodeId) {
              maxNodeId = nodeNum;
            }
          }
        }
        
        set({
          nodes,
          edges,
          nodeIdCounter: maxNodeId + 1, // 设置为最大 ID + 1
          ruleChain: {
            id: rc.id,
            name: rc.name,
            description: rc.additionalInfo.description,
            debugMode: rc.debugMode,
            configuration: rc.configuration.vars,
          },
        });
      },
      
      // 设置规则链 ID
      setChainId: (id: string) => {
        set((state) => ({
          ruleChain: { ...state.ruleChain, id },
        }));
      },
      
      // 保存到服务器
      saveToServer: async (userId = 'default_user') => {
        try {
          const { ruleChain, exportToRuleChain } = get();
          const ruleChainData = exportToRuleChain();
          
          const response = await fetch('/api/rulechains', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chainId: ruleChain.id,
              data: ruleChainData,
            }),
          });
          
          const result = await response.json();
          
          if (result.success) {
            return { success: true };
          }
          return { success: false, error: result.error || '保存失败' };
        } catch (error) {
          console.error('Failed to save rulechain:', error);
          return { 
            success: false, 
            error: error instanceof Error ? error.message : '未知错误' 
          };
        }
      },
      
      // 从服务器加载
      loadFromServer: async (chainId: string) => {
        try {
          const response = await fetch(`/api/rulechains/${chainId}`);
          const result = await response.json();
          
          if (result.success && result.data) {
            const { importFromRuleChain } = get();
            importFromRuleChain(result.data);
            return { success: true };
          }
          return { success: false, error: result.error || '加载失败' };
        } catch (error) {
          console.error('Failed to load rulechain:', error);
          return { 
            success: false, 
            error: error instanceof Error ? error.message : '未知错误' 
          };
        }
      },
    })
    // TODO: 暂时禁用 persist
    // {
    //   name: "flowEditorStore",
    //   storage: createJSONStorage(() => localStorage),
    //   partialize: (state) => ({
    //     nodes: state.nodes,
    //     edges: state.edges,
    //     ruleChain: state.ruleChain,
    //     nodeIdCounter: state.nodeIdCounter,
    //   }),
    // }
  // )
);

// 节点类型配置 (静态数据，不需要放在 store 里)
export const nodeCategories: NodeCategory[] = [
  {
    name: "输入",
    color: "green",
    nodes: [
      { type: "endpoint/http", label: "HTTP", icon: "Globe", desc: "HTTP 端点" },
      { type: "endpoint/mqtt", label: "MQTT", icon: "MessageSquare", desc: "MQTT 订阅" },
      { type: "endpoint/schedule", label: "定时器", icon: "Clock", desc: "定时触发" },
    ],
  },
  {
    name: "处理",
    color: "blue",
    nodes: [
      { type: "filter/jsFilter", label: "JS过滤", icon: "Filter", desc: "JavaScript 过滤器" },
      { type: "filter/exprFilter", label: "表达式过滤", icon: "Code", desc: "Expr 表达式过滤" },
      { type: "transform/exprTransform", label: "表达式转换", icon: "Code", desc: "Expr 表达式转换" },
      { type: "transform/jsTransform", label: "JS转换", icon: "Code", desc: "JavaScript 转换" },
      { type: "action/log", label: "日志", icon: "FileJson", desc: "记录日志" },
    ],
  },
  {
    name: "路由",
    color: "purple",
    nodes: [
      { type: "flow/switch", label: "条件分支", icon: "GitBranch", desc: "条件判断分支" },
      { type: "flow/fork", label: "并行", icon: "Workflow", desc: "并行处理" },
    ],
  },
  {
    name: "输出",
    color: "orange",
    nodes: [
      { type: "action/restApiCall", label: "REST API", icon: "Globe", desc: "调用 REST API" },
      { type: "action/dbClient", label: "数据库", icon: "Database", desc: "数据库操作" },
      { type: "action/mqttClient", label: "MQTT发送", icon: "Zap", desc: "MQTT 发布" },
    ],
  },
];
