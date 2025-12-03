import { useCallback, useRef, useEffect } from "react";
import {
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type NodeChange,
  type EdgeChange,
  MarkerType,
} from "@workspace/ui/components/flow";
import { useFlowEditorStore, type NodeConfig, type Node, type Edge } from "@/lib/stores/flowEditorStore";
import type { DragEvent } from "react";

/**
 * Flow Editor 核心 Hook
 * 封装所有拖拽、保存、加载等逻辑
 */

export function useFlowEditor(screenToFlowPosition: (pos: { x: number; y: number }) => { x: number; y: number }) {
  // Store 方法
  const selectNode = useFlowEditorStore((state) => state.selectNode);
  const setSelectedNodeConfig = useFlowEditorStore((state) => state.setSelectedNodeConfig);
  const openNodeConfig = useFlowEditorStore((state) => state.openNodeConfig);
  const saveHistory = useFlowEditorStore((state) => state.saveHistory);
  const setStoreNodes = useFlowEditorStore((state) => state.setNodes);
  const setStoreEdges = useFlowEditorStore((state) => state.setEdges);
  const saveToServer = useFlowEditorStore((state) => state.saveToServer);
  const loadFromServer = useFlowEditorStore((state) => state.loadFromServer);
  const setChainId = useFlowEditorStore((state) => state.setChainId);
  
  // getNextNodeId 需要每次调用时获取最新状态
  const getNextNodeId = useCallback(() => {
    return useFlowEditorStore.getState().getNextNodeId();
  }, []);

  // 初始节点/边
  const initialNodes = useFlowEditorStore((state) => state.nodes);
  const initialEdges = useFlowEditorStore((state) => state.edges);

  // 本地状态
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  
  // 用 ref 追踪当前节点，用于保存时读取
  const nodesRef = useRef(nodes);
  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  // 同步本地状态到 store（在渲染完成后）
  useEffect(() => {
    setStoreNodes(nodes);
  }, [nodes, setStoreNodes]);

  useEffect(() => {
    setStoreEdges(edges);
  }, [edges, setStoreEdges]);

  // 节点变化处理
  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      onNodesChange(changes);
    },
    [onNodesChange]
  );

  // 边变化处理
  const handleEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setEdges((currentEdges: Edge[]) => {
        let newEdges = [...currentEdges];
        for (const change of changes) {
          if (change.type === 'remove') {
            newEdges = newEdges.filter(e => e.id !== change.id);
          } else if (change.type === 'select') {
            const edgeIndex = newEdges.findIndex(e => e.id === change.id);
            if (edgeIndex !== -1 && newEdges[edgeIndex]) {
              newEdges[edgeIndex] = {
                ...newEdges[edgeIndex]!,
                selected: change.selected,
              };
            }
          }
        }
        return newEdges;
      });
    },
    [setEdges]
  );

  // 连接处理
  const onConnect = useCallback(
    (params: Connection) => {
      saveHistory();
      setEdges((eds: Edge[]) => {
        return addEdge(
          {
            ...params,
            animated: true,
            markerEnd: { type: MarkerType.ArrowClosed },
          },
          eds
        );
      });
    },
    [setEdges, saveHistory]
  );

  // 拖拽放置
  const onDrop = useCallback(
    (event: DragEvent, reactFlowWrapper: HTMLDivElement | null) => {
      event.preventDefault();

      const type = event.dataTransfer.getData("application/reactflow-type");
      const label = event.dataTransfer.getData("application/reactflow-label");

      if (!type || !reactFlowWrapper) return;

      const bounds = reactFlowWrapper.getBoundingClientRect();
      const position = screenToFlowPosition({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      });

      saveHistory();

      const newNodeId = getNextNodeId();
      const newNode = {
        id: newNodeId,
        type: "customNode",
        position,
        data: {
          label,
          nodeType: type,
          config: {
            id: newNodeId,
            type,
            name: label,
            configuration: {},
            additionalInfo: {
              description: "",
            },
          } as NodeConfig,
        },
      };

      setNodes((nds: Node[]) => [...nds, newNode]);
    },
    [getNextNodeId, setNodes, saveHistory, screenToFlowPosition, setStoreNodes]
  );

  const onDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  // 节点点击 - 打开配置弹框
  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      selectNode(node);
      setSelectedNodeConfig(node.data.config || null);
      openNodeConfig();
    },
    [selectNode, setSelectedNodeConfig, openNodeConfig]
  );

  // 清空画布
  const handleClear = useCallback(() => {
    saveHistory();
    setNodes([]);
    setEdges([]);
  }, [setNodes, setEdges, saveHistory]);

  // 保存
  const handleSave = useCallback(async () => {
    const result = await saveToServer();
    return result;
  }, [saveToServer]);

  // 加载
  const handleLoad = useCallback(async (chainId: string) => {
    const result = await loadFromServer(chainId);
    if (result.success) {
      // 加载成功后同步到本地状态
      const storeState = useFlowEditorStore.getState();
      setNodes(storeState.nodes);
      setEdges(storeState.edges);
    }
    return result;
  }, [loadFromServer, setNodes, setEdges]);

  // 初始化（创建新链）
  const handleInitialize = useCallback((chainId?: string) => {
    if (chainId) {
      setChainId(chainId);
    } else {
      const newId = `chain_${Date.now()}`;
      setChainId(newId);
    }
  }, [setChainId]);

  return {
    // 状态
    nodes,
    edges,
    
    // 事件处理
    onNodesChange: handleNodesChange,
    onEdgesChange: handleEdgesChange,
    onConnect,
    onDrop,
    onDragOver,
    onNodeClick,
    
    // 操作方法
    handleClear,
    handleSave,
    handleLoad,
    handleInitialize,
  };
}
