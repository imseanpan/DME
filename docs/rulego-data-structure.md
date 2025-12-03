# RuleGo 规则链数据结构设计文档

## 概述

本文档描述了 RuleGo 规则引擎的数据结构设计，包括规则链、节点、连接关系等核心实体的字段定义和关系。

## 整体架构

RuleGo 采用双层数据结构设计：
- **RuleChain 层**：存储规则链的元信息（名称、配置、变量等）
- **Metadata 层**：存储具体的节点、连接关系和端点信息

数据分离原则：
- **configuration**：业务逻辑配置（脚本、表达式、参数等）
- **additionalInfo**：UI 布局信息（坐标、尺寸、样式等）

## 数据结构定义

### 1. RuleChain（规则链）

规则链是顶层容器，包含整个工作流的元信息和全局配置。

```typescript
interface RuleChain {
  ruleChain: {
    id: string;                    // 规则链唯一标识
    name: string;                  // 规则链名称
    root: boolean;                 // 是否为根规则链
    debugMode: boolean;            // 是否启用调试模式
    configuration: {               // 规则链级别配置
      vars: {                      // 全局变量定义
        [key: string]: any;        // 变量名: 变量值
      };
    };
    additionalInfo: {              // 附加信息
      description: string;         // 规则链描述
      layoutX: number;             // 起始节点X坐标
      layoutY: number;             // 起始节点Y坐标
      width: number;               // 起始节点宽度
      height: number;              // 起始节点高度
      title: string;               // 规则链标题
      updateTime: string;          // 最后更新时间（ISO格式）
    };
  };
  metadata: {
    nodes: Node[];                 // 节点列表
    connections: Connection[];     // 连接关系列表
    endpoints: Endpoint[];         // 端点（输入节点）列表
  };
}
```

**字段说明：**
- `root`: 标识是否为入口规则链，用于规则链嵌套调用
- `debugMode`: 开启后会记录详细的执行日志
- `vars`: 规则链级别的变量，可在节点中引用
- `updateTime`: 用于排序和版本追踪

### 2. Node（业务节点）

节点是规则链中的基本处理单元，每个节点负责特定的业务逻辑。

```typescript
interface Node {
  id: string;                      // 节点唯一ID
  type: string;                    // 节点类型（如 'jsFilter', 'jsTransform', 'log', 'switch'）
  name: string;                    // 节点显示名称
  debugMode: boolean;              // 是否启用调试模式
  configuration: NodeConfiguration; // 节点配置（根据类型而异）
  additionalInfo: NodeAdditionalInfo; // 附加信息
}

interface NodeConfiguration {
  // 通用字段
  title?: string;                  // 节点标题
  description?: string;            // 节点描述
  
  // 脚本节点特有字段（jsFilter, jsTransform, jsSwitch）
  jsScript?: string;               // JavaScript 脚本代码
  
  // 过滤节点特有字段（filter）
  expr?: string;                   // 过滤表达式（支持 CEL 或其他表达式语言）
  
  // Switch 节点特有字段
  cases?: SwitchCase[];            // 分支条件列表
  
  // Log 节点特有字段
  jsScript?: string;               // 日志格式化脚本
  
  // Rest API 调用节点特有字段
  restEndpointUrlPattern?: string; // API 地址
  requestMethod?: string;          // 请求方法（GET/POST/PUT/DELETE）
  headers?: Record<string, string>; // 请求头
  
  // MQTT 节点特有字段
  topic?: string;                  // MQTT 主题
  server?: string;                 // MQTT 服务器地址
  
  // 数据库节点特有字段
  sql?: string;                    // SQL 查询语句
  datasource?: string;             // 数据源引用
  
  // 其他节点特定配置
  [key: string]: any;              // 扩展字段
}

interface SwitchCase {
  case: string;                    // 条件表达式（如 "msg.temperature > 30"）
  then: string;                    // 输出路径名称（如 "High", "Low"）
}

interface NodeAdditionalInfo {
  description: string;             // 节点描述
  layoutX: number;                 // 节点在画布上的X坐标
  layoutY: number;                 // 节点在画布上的Y坐标
  width: number;                   // 节点宽度（像素）
  height: number;                  // 节点高度（像素）
  icon: string;                    // 节点图标URL
  background: string;              // 节点背景色（十六进制或颜色名）
  routers?: string[];              // 路由列表（用于消息类型 switch 节点）
}
```

**常见节点类型：**
- `jsFilter`: JavaScript 过滤器，返回 true/false
- `jsTransform`: JavaScript 转换器，修改消息数据
- `jsSwitch`: JavaScript 路由选择器
- `log`: 日志输出节点
- `switch`: 条件分支节点
- `msgTypeSwitch`: 消息类型路由节点
- `restApiCall`: REST API 调用节点
- `mqttClient`: MQTT 客户端节点
- `dbClient`: 数据库客户端节点
- `flow`: 子规则链调用节点

### 3. Connection（连接关系）

连接定义了节点之间的数据流向和关系类型。

```typescript
interface Connection {
  fromId: string;                  // 源节点ID
  toId: string;                    // 目标节点ID
  type: string;                    // 连接类型/关系名称
}
```

**常见连接类型：**
- `Success`: 成功执行
- `Failure`: 执行失败
- `True`: 条件为真
- `False`: 条件为假
- 自定义类型：如 `High`、`Low`、`Normal`（用于 Switch 节点）

**示例：**
```json
{
  "fromId": "node_filter_1",
  "toId": "node_transform_2",
  "type": "True"
}
```

### 4. Endpoint（端点/输入节点）

端点是规则链的入口，负责接收外部数据并触发规则链执行。

```typescript
interface Endpoint {
  id: string;                      // 端点唯一ID
  type: string;                    // 端点类型（如 'endpoint/rest', 'endpoint/mqtt'）
  name: string;                    // 端点名称
  debugMode: boolean;              // 调试模式
  routers: Router[];               // 路由配置列表
  configuration: EndpointConfiguration; // 端点配置
  additionalInfo: NodeAdditionalInfo;   // 附加信息（同Node）
}

interface Router {
  id: string;                      // 路由ID
  path: string;                    // 路由路径（如 "/api/sensor"）
  fromProcessors: any[];           // 请求前置处理器
  toProcessors: any[];             // 响应后置处理器
}

interface EndpointConfiguration {
  // REST 端点特有字段
  server?: string;                 // 服务器地址（如 ":8080"）
  router?: string;                 // 路由路径模式
  
  // MQTT 端点特有字段
  server?: string;                 // MQTT Broker 地址
  topic?: string;                  // 订阅主题（支持通配符）
  
  // Kafka 端点特有字段
  brokers?: string[];              // Kafka Broker 列表
  topics?: string[];               // 订阅主题列表
  groupId?: string;                // 消费者组ID
  
  // WebSocket 端点特有字段
  server?: string;                 // WebSocket 服务器地址
  path?: string;                   // WebSocket 路径
  
  // 其他端点特定配置
  [key: string]: any;
}
```

**常见端点类型：**
- `endpoint/rest`: HTTP REST API 端点
- `endpoint/mqtt`: MQTT 消息订阅端点
- `endpoint/kafka`: Kafka 消费者端点
- `endpoint/websocket`: WebSocket 端点
- `endpoint/schedule`: 定时任务端点

### 5. FlowNode（前端展示节点）

前端 Flow 编辑器中使用的节点数据结构，包含 UI 相关信息。

```typescript
interface FlowNode {
  id: string;                      // 节点ID（与后端Node.id对应）
  type: string;                    // 前端节点类型（如 'simple-node', 'switch'）
  x: number;                       // 节点X坐标
  y: number;                       // 节点Y坐标
  width: number;                   // 节点宽度
  height: number;                  // 节点高度
  properties: FlowNodeProperties;  // 节点属性
}

interface FlowNodeProperties {
  rawNodeType: string;             // 原始节点类型（后端类型）
  formData: Record<string, any>;   // 表单数据（对应后端 configuration）
  fields: FormField[];             // 表单字段定义
  anchors: Anchor[];               // 连接点配置
  width: number;                   // 节点宽度
  height: number;                  // 节点高度
  status: any;                     // 节点状态
}

interface Anchor {
  id: string;                      // 连接点ID
  type: 'input' | 'output';        // 连接点类型
  name: string;                    // 连接点显示名称
  isStatic: boolean;               // 是否静态连接点（不可删除）
  x?: number;                      // 相对X坐标
  y?: number;                      // 相对Y坐标
  top?: number;                    // 相对顶部距离
}

interface FormField {
  name: string;                    // 字段名
  label: string;                   // 字段标签
  type: string;                    // 字段类型（input/select/textarea等）
  defaultValue?: any;              // 默认值
  required?: boolean;              // 是否必填
  rules?: any[];                   // 验证规则
  component?: any;                 // 组件配置
}
```

**节点类型映射关系：**

| 后端类型 (type) | 前端类型 (type) | 说明 |
|----------------|-----------------|------|
| jsFilter | simple-node | 简单节点 |
| jsTransform | simple-node | 简单节点 |
| log | simple-node | 简单节点 |
| switch | switch | 条件分支节点 |
| msgTypeSwitch | msg-type-switch | 消息类型路由节点 |
| flow | simple-node | 子规则链节点 |
| endpoint/* | endpoint-node | 端点节点 |

## 实体关系图 (ER Diagram)

```mermaid
erDiagram
    RULE_CHAIN ||--o{ NODE : contains
    RULE_CHAIN ||--o{ CONNECTION : defines
    RULE_CHAIN ||--o{ ENDPOINT : has
    NODE ||--o{ CONNECTION : "source of"
    NODE ||--o{ CONNECTION : "target of"
    
    RULE_CHAIN {
        string id PK "规则链ID"
        string name "规则链名称"
        boolean root "是否根规则链"
        boolean debugMode "调试模式"
        object configuration "配置对象"
        object additionalInfo "附加信息"
    }
    
    NODE {
        string id PK "节点ID"
        string type "节点类型"
        string name "节点名称"
        boolean debugMode "调试模式"
        object configuration "节点配置"
        object additionalInfo "布局信息"
    }
    
    CONNECTION {
        string fromId FK "源节点ID"
        string toId FK "目标节点ID"
        string type "连接类型"
    }
    
    ENDPOINT {
        string id PK "端点ID"
        string type "端点类型"
        string name "端点名称"
        boolean debugMode "调试模式"
        array routers "路由配置"
        object configuration "端点配置"
        object additionalInfo "布局信息"
    }
```

## 数据流转流程图

```mermaid
graph TB
    subgraph "前端 Flow Editor"
        A[FlowNode] -->|编辑| B[FlowData]
        B -->|保存| C[mapFlowDataModelToRuleGoModel]
    end
    
    subgraph "数据转换层"
        C -->|转换| D[RuleChain JSON]
    end
    
    subgraph "后端存储"
        D -->|保存| E[(文件系统/数据库)]
        E -->|读取| F[RuleChain JSON]
    end
    
    subgraph "规则引擎"
        F -->|解析| G[RuleChain 对象]
        G -->|执行| H[Node 执行]
        H -->|路由| I[Connection 传递]
    end
    
    style A fill:#e1f5ff
    style D fill:#fff4e1
    style G fill:#e8f5e9
```

## 节点类型分类图

```mermaid
mindmap
  root((RuleGo 节点))
    输入端点
      REST API
      MQTT
      Kafka
      WebSocket
      定时任务
    过滤器
      JS 过滤器
      表达式过滤器
      消息类型过滤
    转换器
      JS 转换器
      字段映射
      数据格式转换
    路由/分支
      Switch 条件分支
      消息类型路由
      JS 路由
    动作
      日志输出
      REST API 调用
      MQTT 发布
      数据库操作
      邮件发送
    流程控制
      子规则链
      延时
      重试
```

## 数据存储方案

### 存储方案对比

| 特性 | Redis | MySQL | 文件系统 |
|-----|-------|-------|---------|
| **读写性能** | ⭐⭐⭐⭐⭐ 极快 | ⭐⭐⭐ 快 | ⭐⭐ 一般 |
| **开发复杂度** | ⭐⭐⭐⭐⭐ 简单 | ⭐⭐⭐ 中等 | ⭐⭐⭐⭐ 较简单 |
| **数据持久化** | ⭐⭐⭐ RDB/AOF | ⭐⭐⭐⭐⭐ 强持久 | ⭐⭐⭐⭐ 可靠 |
| **查询能力** | ⭐⭐⭐ 有限 | ⭐⭐⭐⭐⭐ 强大 | ⭐⭐ 弱 |
| **扩展性** | ⭐⭐⭐⭐ 好 | ⭐⭐⭐⭐⭐ 优秀 | ⭐⭐ 差 |
| **运维成本** | ⭐⭐⭐⭐ 低 | ⭐⭐⭐ 中等 | ⭐⭐⭐⭐⭐ 极低 |

### 推荐方案：分阶段实施

#### 🚀 Phase 1: Redis（初期快速开发）

**优势：**
- 开发速度快，无需 Schema 设计
- 性能优秀，支持高并发访问
- 数据结构灵活，便于快速迭代
- 内置过期机制，便于缓存管理
- 支持发布订阅，便于实时通知

**适用场景：**
- MVP 阶段快速验证
- 规则链数量 < 10,000
- 单用户或小团队使用
- 对数据持久化要求不高

**Redis 存储结构：**

```redis
# 规则链主数据（Hash 结构）
rulechain:{chainId}
  - data: {完整的 RuleChain JSON 字符串}
  - name: "规则链名称"
  - root: "true/false"
  - disabled: "true/false"
  - updateTime: "2025-12-02T10:30:00Z"
  - owner: "username"

# 用户的规则链索引（Sorted Set，按更新时间排序）
user:{username}:rulechains
  - score: timestamp, member: chainId

# 规则链搜索索引（Set）
rulechain:name:{name_prefix}  -> [chainId1, chainId2, ...]

# 全局规则链计数
global:rulechain:count -> integer

# 规则链锁（防止并发编辑冲突）
lock:rulechain:{chainId} -> {userId} (TTL: 300s)
```

**Redis 操作示例：**

```typescript
// 保存规则链
async function saveRuleChain(userId: string, chainId: string, data: RuleChain) {
  const key = `rulechain:${chainId}`;
  const indexKey = `user:${userId}:rulechains`;
  
  await redis.multi()
    .hset(key, {
      data: JSON.stringify(data),
      name: data.ruleChain.name,
      root: data.ruleChain.root.toString(),
      disabled: 'false',
      updateTime: new Date().toISOString(),
      owner: userId
    })
    .zadd(indexKey, Date.now(), chainId)
    .incr('global:rulechain:count')
    .exec();
}

// 获取规则链
async function getRuleChain(chainId: string): Promise<RuleChain> {
  const data = await redis.hget(`rulechain:${chainId}`, 'data');
  return JSON.parse(data);
}

// 获取用户的规则链列表（分页）
async function listUserRuleChains(userId: string, page: number, size: number) {
  const indexKey = `user:${userId}:rulechains`;
  
  // 按更新时间倒序获取
  const chainIds = await redis.zrevrange(indexKey, 
    (page - 1) * size, 
    page * size - 1
  );
  
  // 批量获取元数据
  const pipeline = redis.pipeline();
  chainIds.forEach(id => {
    pipeline.hgetall(`rulechain:${id}`);
  });
  
  const results = await pipeline.exec();
  return results.map(([err, data]) => ({
    id: data.id,
    name: data.name,
    root: data.root === 'true',
    updateTime: data.updateTime
  }));
}

// 搜索规则链
async function searchRuleChains(userId: string, keyword: string) {
  const indexKey = `user:${userId}:rulechains`;
  const allChainIds = await redis.zrange(indexKey, 0, -1);
  
  const pipeline = redis.pipeline();
  allChainIds.forEach(id => {
    pipeline.hget(`rulechain:${id}`, 'name');
  });
  
  const names = await pipeline.exec();
  
  // 在应用层过滤（或使用 RediSearch 模块）
  return allChainIds.filter((id, index) => {
    const name = names[index][1];
    return name.includes(keyword);
  });
}

// 删除规则链
async function deleteRuleChain(userId: string, chainId: string) {
  await redis.multi()
    .del(`rulechain:${chainId}`)
    .zrem(`user:${userId}:rulechains`, chainId)
    .decr('global:rulechain:count')
    .exec();
}
```

#### 🏢 Phase 2: MySQL（生产环境持久化）

**适用场景：**
- 生产环境，需要数据持久化保障
- 规则链数量 > 10,000
- 多用户协作，需要权限管理
- 需要复杂查询和统计分析
- 需要数据审计和版本管理

**MySQL 表结构设计：**

```sql
-- 规则链主表
CREATE TABLE rule_chains (
    id VARCHAR(64) PRIMARY KEY COMMENT '规则链ID',
    name VARCHAR(255) NOT NULL COMMENT '规则链名称',
    owner VARCHAR(64) NOT NULL COMMENT '所属用户',
    root BOOLEAN DEFAULT FALSE COMMENT '是否根规则链',
    disabled BOOLEAN DEFAULT FALSE COMMENT '是否禁用',
    debug_mode BOOLEAN DEFAULT FALSE COMMENT '调试模式',
    description TEXT COMMENT '描述',
    data JSON NOT NULL COMMENT '完整规则链数据',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_owner (owner),
    INDEX idx_name (name),
    INDEX idx_updated_at (updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='规则链表';

-- 规则链版本历史表（可选）
CREATE TABLE rule_chain_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    chain_id VARCHAR(64) NOT NULL COMMENT '规则链ID',
    version INT NOT NULL COMMENT '版本号',
    data JSON NOT NULL COMMENT '版本数据',
    created_by VARCHAR(64) NOT NULL COMMENT '创建人',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    comment VARCHAR(500) COMMENT '版本说明',
    INDEX idx_chain_id (chain_id),
    INDEX idx_created_at (created_at),
    UNIQUE KEY uk_chain_version (chain_id, version)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='规则链版本历史';

-- 规则链标签表（可选）
CREATE TABLE rule_chain_tags (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    chain_id VARCHAR(64) NOT NULL COMMENT '规则链ID',
    tag VARCHAR(50) NOT NULL COMMENT '标签',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_chain_id (chain_id),
    INDEX idx_tag (tag),
    UNIQUE KEY uk_chain_tag (chain_id, tag)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='规则链标签';

-- 用户表（可选）
CREATE TABLE users (
    id VARCHAR(64) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

#### 🔥 Phase 3: Redis + MySQL 混合架构（推荐最终方案）

**架构设计：**

```mermaid
graph TB
    A[客户端请求] --> B{操作类型}
    
    B -->|读取| C[Redis Cache]
    C -->|Cache Hit| D[返回数据]
    C -->|Cache Miss| E[MySQL 查询]
    E --> F[写入 Redis]
    F --> D
    
    B -->|写入/更新| G[MySQL 持久化]
    G --> H[更新 Redis]
    H --> I[返回成功]
    
    B -->|删除| J[删除 MySQL]
    J --> K[删除 Redis]
    K --> I
    
    style C fill:#ff6b6b
    style E fill:#4ecdc4
    style G fill:#4ecdc4
```

**混合架构优势：**
- Redis 作为缓存层，提供极速读取性能
- MySQL 作为持久层，保证数据可靠性
- 写入时双写，保证数据一致性
- Redis 失效后自动从 MySQL 恢复

**实现示例：**

```typescript
class RuleChainService {
  constructor(
    private redis: Redis,
    private mysql: MySQL
  ) {}

  // 读取规则链（优先 Redis）
  async getRuleChain(chainId: string): Promise<RuleChain> {
    const cacheKey = `rulechain:${chainId}`;
    
    // 1. 尝试从 Redis 获取
    let data = await this.redis.hget(cacheKey, 'data');
    
    if (data) {
      return JSON.parse(data);
    }
    
    // 2. Redis 未命中，从 MySQL 查询
    const row = await this.mysql.query(
      'SELECT data FROM rule_chains WHERE id = ?',
      [chainId]
    );
    
    if (!row) {
      throw new Error('RuleChain not found');
    }
    
    // 3. 回填 Redis 缓存（设置 1 小时过期）
    await this.redis.hset(cacheKey, 'data', JSON.stringify(row.data));
    await this.redis.expire(cacheKey, 3600);
    
    return row.data;
  }

  // 保存规则链（双写）
  async saveRuleChain(userId: string, chainId: string, data: RuleChain) {
    const now = new Date().toISOString();
    
    // 1. 写入 MySQL（主存储）
    await this.mysql.query(`
      INSERT INTO rule_chains (id, name, owner, root, disabled, debug_mode, description, data, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        data = VALUES(data),
        updated_at = VALUES(updated_at)
    `, [
      chainId,
      data.ruleChain.name,
      userId,
      data.ruleChain.root,
      false,
      data.ruleChain.debugMode,
      data.ruleChain.additionalInfo.description,
      JSON.stringify(data),
      now
    ]);
    
    // 2. 更新 Redis 缓存
    const cacheKey = `rulechain:${chainId}`;
    await this.redis.hset(cacheKey, {
      data: JSON.stringify(data),
      name: data.ruleChain.name,
      updateTime: now
    });
    
    // 3. 更新用户索引
    await this.redis.zadd(`user:${userId}:rulechains`, Date.now(), chainId);
  }

  // 删除规则链（双删）
  async deleteRuleChain(userId: string, chainId: string) {
    // 1. 删除 MySQL
    await this.mysql.query('DELETE FROM rule_chains WHERE id = ?', [chainId]);
    
    // 2. 删除 Redis
    await this.redis.del(`rulechain:${chainId}`);
    await this.redis.zrem(`user:${userId}:rulechains`, chainId);
  }

  // 列表查询（Redis 索引 + MySQL 分页）
  async listRuleChains(userId: string, page: number, size: number) {
    // 优先使用 MySQL 分页（更可靠）
    const offset = (page - 1) * size;
    
    const rows = await this.mysql.query(`
      SELECT id, name, root, disabled, updated_at
      FROM rule_chains
      WHERE owner = ?
      ORDER BY updated_at DESC
      LIMIT ? OFFSET ?
    `, [userId, size, offset]);
    
    return rows;
  }
}
```

### 存储方案选择建议

#### 初期开发（推荐 Redis）
```typescript
// 配置简单
const redis = new Redis({
  host: 'localhost',
  port: 6379,
  db: 0
});

// 即用即开发
await redis.set('test', 'value');
```

**优点：**
- ✅ 5分钟内完成环境搭建
- ✅ 无需设计表结构
- ✅ 开发速度极快
- ✅ 性能优异

**缺点：**
- ⚠️ 数据持久化相对较弱（需要配置 RDB/AOF）
- ⚠️ 查询能力有限
- ⚠️ 数据量大时内存占用高

#### 生产环境（推荐混合架构）

```typescript
// 兼顾性能和可靠性
const service = new RuleChainService(redis, mysql);

// 读取快（Redis 缓存）
const chain = await service.getRuleChain(chainId);

// 写入可靠（MySQL 持久化）
await service.saveRuleChain(userId, chainId, data);
```

**优点：**
- ✅ 读取性能极佳（Redis 缓存）
- ✅ 数据持久化可靠（MySQL）
- ✅ 支持复杂查询和统计
- ✅ 易于扩展和维护

**缺点：**
- ⚠️ 架构稍复杂
- ⚠️ 需要处理缓存一致性

### Redis 持久化配置建议

如果初期只用 Redis，建议开启持久化：

```conf
# redis.conf

# RDB 持久化（定期快照）
save 900 1      # 900秒内至少1个key变化就保存
save 300 10     # 300秒内至少10个key变化
save 60 10000   # 60秒内至少10000个key变化

# AOF 持久化（追加日志）
appendonly yes
appendfsync everysec  # 每秒同步一次（性能和安全的平衡）

# AOF 重写
auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb
```

### 文件系统存储（不推荐，仅作参考）

```
data/
├── workflows/
│   └── {username}/
│       └── rule/
│           ├── index.json          # 索引文件（元数据）
│           ├── {chainId}.json      # 规则链文件
│           └── {chainId}.json      # 其他规则链文件
```

**仅适用于：**
- 个人学习项目
- 规则链数量极少（< 100）
- 单机部署
- 对性能无要求

### 存储方案迁移路径

```mermaid
graph LR
    A[Phase 1<br/>Redis Only] -->|业务增长| B[Phase 2<br/>Redis + MySQL]
    B -->|规模化| C[Phase 3<br/>分布式缓存<br/>读写分离]
    
    style A fill:#ff6b6b
    style B fill:#4ecdc4
    style C fill:#95e1d3
```

1. **MVP 阶段**：纯 Redis，快速开发验证
2. **成长阶段**：Redis 缓存 + MySQL 持久化
3. **规模化阶段**：Redis 集群 + MySQL 主从 + 分库分表

## 数据转换示例

### 前端 → 后端转换

```javascript
// 前端 FlowNode 数据
const flowNode = {
  id: "node_123",
  type: "simple-node",
  x: 100,
  y: 200,
  properties: {
    rawNodeType: "jsFilter",
    formData: {
      title: "温度过滤",
      jsScript: "return msg.temperature > 30;"
    },
    width: 180,
    height: 80
  }
};

// 转换为后端 Node 数据
const node = {
  id: "node_123",
  type: "jsFilter",
  name: "温度过滤",
  debugMode: false,
  configuration: {
    jsScript: "return msg.temperature > 30;"
  },
  additionalInfo: {
    description: "",
    layoutX: 100,
    layoutY: 200,
    width: 180,
    height: 80,
    icon: "",
    background: ""
  }
};
```

### 后端 → 前端转换

```javascript
// 后端 Node 数据
const node = {
  id: "node_456",
  type: "switch",
  name: "温度等级判断",
  configuration: {
    cases: [
      { case: "msg.temperature > 30", then: "High" },
      { case: "msg.temperature > 20", then: "Normal" }
    ]
  },
  additionalInfo: {
    layoutX: 300,
    layoutY: 200,
    width: 200,
    height: 100
  }
};

// 转换为前端 FlowNode 数据
const flowNode = {
  id: "node_456",
  type: "switch",
  x: 300,
  y: 200,
  width: 200,
  height: 100,
  properties: {
    rawNodeType: "switch",
    formData: {
      title: "温度等级判断",
      cases: [
        { case: "msg.temperature > 30", then: "High" },
        { case: "msg.temperature > 20", then: "Normal" }
      ]
    },
    anchors: [
      { id: "input", type: "input", name: "输入", isStatic: true },
      { id: "High", type: "output", name: "High", isStatic: false },
      { id: "Normal", type: "output", name: "Normal", isStatic: false },
      { id: "Default", type: "output", name: "Default", isStatic: true }
    ]
  }
};
```

## 完整示例

### 完整规则链 JSON 示例

```json
{
  "ruleChain": {
    "id": "rule_chain_001",
    "name": "温度监控规则链",
    "root": true,
    "debugMode": true,
    "configuration": {
      "vars": {
        "threshold": 30,
        "alertEmail": "admin@example.com"
      }
    },
    "additionalInfo": {
      "description": "监控温度传感器数据并发送告警",
      "layoutX": 50,
      "layoutY": 50,
      "width": 180,
      "height": 80,
      "title": "温度监控",
      "updateTime": "2025-12-02T10:30:00Z"
    }
  },
  "metadata": {
    "endpoints": [
      {
        "id": "endpoint_rest_001",
        "type": "endpoint/rest",
        "name": "HTTP 接收端",
        "debugMode": true,
        "routers": [
          {
            "id": "router_001",
            "path": "/api/temperature",
            "fromProcessors": [],
            "toProcessors": []
          }
        ],
        "configuration": {
          "server": ":8080",
          "router": "/api/temperature"
        },
        "additionalInfo": {
          "description": "接收温度数据",
          "layoutX": 50,
          "layoutY": 50,
          "width": 180,
          "height": 80,
          "icon": "/images/endpoint/rest.svg",
          "background": "#A6BBCF"
        }
      }
    ],
    "nodes": [
      {
        "id": "node_filter_001",
        "type": "jsFilter",
        "name": "温度过滤",
        "debugMode": false,
        "configuration": {
          "jsScript": "return msg.temperature > 30;"
        },
        "additionalInfo": {
          "description": "过滤高温数据",
          "layoutX": 300,
          "layoutY": 50,
          "width": 180,
          "height": 80,
          "icon": "",
          "background": ""
        }
      },
      {
        "id": "node_transform_001",
        "type": "jsTransform",
        "name": "数据转换",
        "debugMode": false,
        "configuration": {
          "jsScript": "msg.alertLevel = 'HIGH'; msg.alertTime = Date.now(); return {'msg': msg, 'metadata': metadata, 'msgType': msgType};"
        },
        "additionalInfo": {
          "description": "添加告警级别",
          "layoutX": 550,
          "layoutY": 50,
          "width": 180,
          "height": 80,
          "icon": "",
          "background": ""
        }
      },
      {
        "id": "node_log_001",
        "type": "log",
        "name": "日志输出",
        "debugMode": false,
        "configuration": {
          "jsScript": "return 'Temperature Alert: ' + JSON.stringify(msg);"
        },
        "additionalInfo": {
          "description": "记录告警日志",
          "layoutX": 800,
          "layoutY": 50,
          "width": 180,
          "height": 80,
          "icon": "",
          "background": ""
        }
      }
    ],
    "connections": [
      {
        "fromId": "endpoint_rest_001",
        "toId": "node_filter_001",
        "type": "Success"
      },
      {
        "fromId": "node_filter_001",
        "toId": "node_transform_001",
        "type": "True"
      },
      {
        "fromId": "node_transform_001",
        "toId": "node_log_001",
        "type": "Success"
      }
    ]
  }
}
```

## 最佳实践

### 1. 节点 ID 生成

- 使用 `nanoid()` 或 `uuid()` 生成唯一 ID
- 建议格式：`{类型}_{时间戳}` 或 `{类型}_{随机字符串}`
- 示例：`node_filter_1733123456789` 或 `endpoint_rest_a1b2c3d4`

### 2. 坐标布局

- 节点默认宽度：180px
- 节点默认高度：80px
- 节点间距：水平 50px，垂直 50px
- 起始坐标：(50, 50)

### 3. 数据验证

- 保存前验证必填字段
- 检查连接关系完整性（fromId 和 toId 必须存在）
- 验证节点类型和配置字段的匹配性
- 检查循环依赖

### 4. 性能优化

- 使用索引文件加速列表查询
- 大规则链考虑分页加载节点
- 缓存常用规则链到内存
- 定期清理历史版本

### 5. 版本管理

- 在 `additionalInfo.updateTime` 记录修改时间
- 考虑添加 `version` 字段进行版本追踪
- 保存历史版本便于回滚

## 扩展性考虑

### 自定义节点类型

```typescript
interface CustomNodeType {
  type: string;                    // 节点类型标识
  category: string;                // 节点分类
  label: string;                   // 显示名称
  icon: string;                    // 图标URL
  fields: FormField[];             // 配置表单字段定义
  defaultConfiguration: any;        // 默认配置
}
```

### 插件机制

- 支持动态注册节点类型
- 支持自定义表单组件
- 支持扩展验证规则

### 国际化支持

- 节点名称和描述支持多语言
- 表单标签支持国际化
- 错误提示信息本地化

## 总结

RuleGo 的数据结构设计具有以下特点：

1. **清晰的分层**：RuleChain → Metadata → Nodes/Connections
2. **配置分离**：业务配置与 UI 布局分离
3. **类型丰富**：支持多种节点类型和端点类型
4. **易于扩展**：插件化设计，便于添加自定义节点
5. **前后端分离**：前端 Flow 结构与后端执行结构独立
6. **性能优化**：索引机制支持快速查询

这种设计既满足了可视化编辑的需求，又保证了规则引擎执行的高效性。
