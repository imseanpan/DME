/**
 * 节点类型定义
 * 参考 rulego-server/ui/src/constant/node-component-data.js
 */

export interface FieldConfig {
  label: string;
  desc?: string;
  rules?: Array<{
    required?: boolean;
    message?: string;
    type?: string;
  }>;
  component?: {
    type?: string;
    options?: Array<{ label: string; value: string | number }>;
    rows?: number;
  };
  hide?: boolean;
}

export interface NodeTypeConfig {
  label: string;
  icon?: string;
  desc?: string;
  category?: string;
  fields: Record<string, FieldConfig>;
}

/**
 * 节点类型配置映射
 */
export const NODE_TYPE_CONFIGS: Record<string, NodeTypeConfig> = {
  // ========== 过滤器 ==========
  "filter/jsFilter": {
    label: "js过滤",
    icon: "/images/jsFilter.svg",
    category: "filter",
    desc: "使用 JavaScript 脚本过滤消息",
    fields: {
      jsScript: {
        label: "JavaScript 脚本",
        desc: "function Filter(msg, metadata, msgType) { return true; }",
        rules: [{ required: true, message: "脚本是必须的" }],
        component: { type: "script", rows: 8 },
      },
    },
  },
  
  "filter/exprFilter": {
    label: "表达式过滤",
    icon: "/images/exp.svg",
    category: "filter",
    desc: "使用 expr 表达式过滤消息",
    fields: {
      expr: {
        label: "过滤表达式",
        desc: "例如: msg.temperature > 50，返回值必须是布尔类型",
        rules: [{ required: true, message: "过滤表达式是必须的" }],
        component: { type: "textarea", rows: 3 },
      },
    },
  },

  "filter/fieldFilter": {
    label: "字段过滤",
    category: "filter",
    desc: "检查消息中指定字段是否存在",
    fields: {
      checkAllKeys: {
        label: "是否满足需要所有字段key存在",
        desc: "",
        component: { type: "switch" },
      },
      dataNames: {
        label: "msg data字段key",
        desc: "多个与逗号隔开",
        component: { type: "textarea", rows: 2 },
      },
      metadataNames: {
        label: "metadata字段key",
        desc: "多个与逗号隔开",
        component: { type: "textarea", rows: 2 },
      },
    },
  },

  // ========== 转换器 ==========
  "transform/exprTransform": {
    label: "表达式转换",
    icon: "/images/exp.svg",
    category: "transform",
    desc: "使用 expr 表达式转换或创建新的 msg",
    fields: {
      expr: {
        label: "转换表达式",
        desc: "例如：msg.name。如果该字段有值则优先使用该字段。",
        component: { type: "input" },
      },
      mapping: {
        label: "字段-表达式映射列表（创建新的Msg）",
        desc: "Key:字段名，Value:表达式。如果该字段有值，根据指定的字段和转换表达式创建新的Msg",
        component: { type: "keyvalue" },
      },
    },
  },

  "transform/metadataTransform": {
    label: "元数据转换",
    icon: "/images/metadata.svg",
    category: "transform",
    desc: "使用 expr 表达式转换或创建新的元数据",
    fields: {
      mapping: {
        label: "字段-表达式映射列表",
        desc: "Key:字段名, Value:转换表达式。如果不是表达式，使用单引号，如：'xx'",
        component: { type: "keyvalue" },
        rules: [{ required: true, message: "映射列表是必须的" }],
      },
      isNew: {
        label: "是否创建新的元数据列表",
        desc: "true:创建新的元数据列表, false:更新对应的元数据key",
        component: { type: "switch" },
      },
    },
  },

  "transform/jsTransform": {
    label: "js转换",
    category: "transform",
    desc: "使用 JavaScript 脚本转换消息",
    fields: {
      jsScript: {
        label: "JavaScript 脚本",
        desc: "function Transform(msg, metadata, msgType) { return msg; }",
        rules: [{ required: true, message: "脚本是必须的" }],
        component: { type: "script", rows: 8 },
      },
    },
  },

  // ========== 路由 ==========
  "flow/jsSwitch": {
    label: "js路由",
    category: "filter",
    desc: "使用 JavaScript 脚本进行路由选择",
    fields: {
      jsScript: {
        label: "JavaScript 脚本",
        desc: "function Switch(msg, metadata, msgType) { return 'chain1'; }",
        rules: [{ required: true, message: "脚本是必须的" }],
        component: { type: "script", rows: 8 },
      },
    },
  },

  "flow/msgTypeSwitch": {
    label: "消息路由",
    icon: "/images/msgTypeSwitch.svg",
    category: "filter",
    desc: "根据消息类型进行路由",
    fields: {},
  },

  // ========== 动作 ==========
  "action/log": {
    label: "日志",
    icon: "/images/log.svg",
    category: "action",
    desc: "记录日志",
    fields: {
      jsScript: {
        label: "日志内容脚本",
        desc: "function String(msg, metadata, msgType) { return JSON.stringify(msg); }",
        component: { type: "script", rows: 5 },
      },
    },
  },

  "action/restApiCall": {
    label: "REST",
    icon: "/images/rest.svg",
    category: "action",
    desc: "调用 REST API",
    fields: {
      restEndpointUrlPattern: {
        label: "HTTP URL地址",
        rules: [{ required: true, message: "该项是必须的" }],
        desc: "可以使用 ${metadata.key} 或 ${msg.key} 变量",
        component: { type: "input" },
      },
      requestMethod: {
        label: "请求方法",
        rules: [{ required: true, message: "该项是必须的" }],
        desc: "POST/GET/DELETE/PUT/PATCH/HEAD",
        component: {
          type: "select",
          options: [
            { label: "POST", value: "POST" },
            { label: "GET", value: "GET" },
            { label: "DELETE", value: "DELETE" },
            { label: "PUT", value: "PUT" },
            { label: "PATCH", value: "PATCH" },
            { label: "HEAD", value: "HEAD" },
          ],
        },
      },
      withoutRequestBody: {
        label: "不传输request body",
        desc: "不把消息负荷传输给配置的服务地址",
        component: { type: "switch" },
      },
      headers: {
        label: "请求头",
        desc: "可以使用 ${metadata.key} 或 ${msg.key} 变量",
        component: { type: "keyvalue" },
      },
      readTimeoutMs: {
        label: "超时，单位毫秒。默认:0",
        desc: "0代表不超时",
        component: { type: "number" },
      },
    },
  },

  "action/mqttClient": {
    label: "MQTT",
    icon: "/images/mqtt.svg",
    category: "action",
    desc: "发送消息到 MQTT",
    fields: {
      topic: {
        label: "发布主题",
        rules: [{ required: true, message: "该项是必须的" }],
        desc: "可以使用 ${metadata.key} 或 ${msg.key} 变量",
        component: { type: "input" },
      },
      server: {
        label: "MQTT 服务器地址",
        rules: [{ required: true, message: "该项是必须的" }],
        desc: "示例: 127.0.0.1:1883",
        component: { type: "input" },
      },
      username: {
        label: "用户名",
        desc: "",
        component: { type: "input" },
      },
      password: {
        label: "密码",
        desc: "",
        component: { type: "password" },
      },
      qOS: {
        label: "QoS",
        desc: "",
        component: { type: "number" },
      },
    },
  },

  "action/dbClient": {
    label: "数据库",
    icon: "/images/db.svg",
    category: "action",
    desc: "执行数据库操作",
    fields: {
      sql: {
        label: "SQL语句",
        rules: [{ required: true, message: "该项是必须的" }],
        desc: "可以使用 ${metadata.key} 或 ${msg.key} 变量，SQL参数允许使用 ? 占位符",
        component: { type: "textarea", rows: 4 },
      },
      params: {
        label: "占位符参数列表",
        desc: "可以使用 ${metadata.key} 或 ${msg.key} 变量",
        component: { type: "textarea", rows: 2 },
      },
      getOne: {
        label: "返回一条记录",
        desc: "",
        component: { type: "switch" },
      },
      driverName: {
        label: "数据库驱动名称",
        rules: [{ required: true, message: "该项是必须的" }],
        desc: "mysql或postgres",
        component: {
          type: "select",
          options: [
            { label: "mysql", value: "mysql" },
            { label: "postgres", value: "postgres" },
          ],
        },
      },
      dsn: {
        label: "数据库连接",
        rules: [{ required: true, message: "该项是必须的" }],
        desc: "Mysql示例: username:password@tcp(127.0.0.1:3306)/db",
        component: { type: "input" },
      },
    },
  },

  // ========== 流程控制 ==========
  "action/delay": {
    label: "延迟",
    icon: "/images/delay.svg",
    category: "action",
    desc: "延迟处理消息",
    fields: {
      periodInSeconds: {
        label: "延迟时间(秒)",
        desc: "",
        component: { type: "number" },
      },
      maxPendingMsgs: {
        label: "最大允许挂起消息的数量",
        desc: "如果启用覆盖模式，该参数失效",
        component: { type: "number" },
      },
      overwrite: {
        label: "覆盖模式",
        desc: "如果启用，周期内只允许挂起一条消息，新消息会覆盖上一条消息",
        component: { type: "switch" },
      },
    },
  },

  "flow/subChain": {
    label: "子规则链",
    category: "flow",
    desc: "调用子规则链",
    fields: {
      targetId: {
        label: "子规则链ID",
        desc: "",
        rules: [{ required: true, message: "子规则链ID是必须的" }],
        component: { type: "input" },
      },
      extend: {
        label: "继承模式",
        desc: "如果开启，不合并子规则链输出关系和消息",
        component: { type: "switch" },
      },
    },
  },
};

/**
 * 获取节点类型配置
 */
export function getNodeTypeConfig(nodeType: string): NodeTypeConfig | undefined {
  return NODE_TYPE_CONFIGS[nodeType];
}

/**
 * 节点分类
 */
export const NODE_CATEGORIES = {
  filter: {
    label: "过滤器",
    background: "#f1e861",
  },
  transform: {
    label: "转换器",
    background: "#79cef1",
  },
  action: {
    label: "动作",
    background: "#f1928f",
  },
  flow: {
    label: "子规则链",
    background: "#E6E0F8FF",
  },
  external: {
    label: "外部的",
    background: "#fbc766",
  },
};
