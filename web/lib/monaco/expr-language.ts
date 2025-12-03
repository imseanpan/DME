/**
 * Expr Language Definition for Monaco Editor
 * 
 * Expr 是 RuleGo 使用的表达式语言
 * 文档: https://expr-lang.org/docs/language-definition
 */
import type * as Monaco from "monaco-editor";

// RuleGo 内置变量
const RULEGO_VARIABLES = [
  { name: "${id}", desc: "消息ID" },
  { name: "${ts}", desc: "消息时间戳(毫秒)" },
  { name: "${data}", desc: "消息原始内容" },
  { name: "${msg}", desc: "消息体 (JSON 可用 ${msg.field})" },
  { name: "${metadata}", desc: "消息元数据" },
  { name: "${msgType}", desc: "消息类型" },
  { name: "${dataType}", desc: "数据类型" },
];

// Expr 内置函数
const EXPR_FUNCTIONS = [
  // String Functions
  { name: "trim", signature: "trim(str[, chars])", desc: "移除字符串两端空白" },
  { name: "trimPrefix", signature: "trimPrefix(str, prefix)", desc: "移除前缀" },
  { name: "trimSuffix", signature: "trimSuffix(str, suffix)", desc: "移除后缀" },
  { name: "upper", signature: "upper(str)", desc: "转大写" },
  { name: "lower", signature: "lower(str)", desc: "转小写" },
  { name: "split", signature: "split(str, delimiter[, n])", desc: "分割字符串" },
  { name: "replace", signature: "replace(str, old, new)", desc: "替换字符串" },
  { name: "repeat", signature: "repeat(str, n)", desc: "重复字符串" },
  { name: "indexOf", signature: "indexOf(str, substring)", desc: "查找子串位置" },
  { name: "lastIndexOf", signature: "lastIndexOf(str, substring)", desc: "查找最后出现位置" },
  { name: "hasPrefix", signature: "hasPrefix(str, prefix)", desc: "是否以前缀开头" },
  { name: "hasSuffix", signature: "hasSuffix(str, suffix)", desc: "是否以后缀结尾" },
  
  // Array Functions
  { name: "len", signature: "len(v)", desc: "获取长度" },
  { name: "all", signature: "all(array, predicate)", desc: "所有元素满足条件" },
  { name: "any", signature: "any(array, predicate)", desc: "任一元素满足条件" },
  { name: "one", signature: "one(array, predicate)", desc: "恰好一个元素满足条件" },
  { name: "none", signature: "none(array, predicate)", desc: "没有元素满足条件" },
  { name: "map", signature: "map(array, predicate)", desc: "映射数组" },
  { name: "filter", signature: "filter(array, predicate)", desc: "过滤数组" },
  { name: "find", signature: "find(array, predicate)", desc: "查找元素" },
  { name: "findIndex", signature: "findIndex(array, predicate)", desc: "查找索引" },
  { name: "groupBy", signature: "groupBy(array, predicate)", desc: "分组" },
  { name: "count", signature: "count(array[, predicate])", desc: "计数" },
  { name: "concat", signature: "concat(array1, array2[, ...])", desc: "连接数组" },
  { name: "flatten", signature: "flatten(array)", desc: "展平数组" },
  { name: "uniq", signature: "uniq(array)", desc: "去重" },
  { name: "join", signature: "join(array[, delimiter])", desc: "连接为字符串" },
  { name: "reduce", signature: "reduce(array, predicate[, init])", desc: "归约" },
  { name: "sum", signature: "sum(array[, predicate])", desc: "求和" },
  { name: "mean", signature: "mean(array)", desc: "平均值" },
  { name: "median", signature: "median(array)", desc: "中位数" },
  { name: "first", signature: "first(array)", desc: "第一个元素" },
  { name: "last", signature: "last(array)", desc: "最后一个元素" },
  { name: "take", signature: "take(array, n)", desc: "取前n个" },
  { name: "reverse", signature: "reverse(array)", desc: "反转数组" },
  { name: "sort", signature: "sort(array[, order])", desc: "排序" },
  { name: "sortBy", signature: "sortBy(array[, predicate, order])", desc: "按条件排序" },
  
  // Map Functions
  { name: "keys", signature: "keys(map)", desc: "获取所有键" },
  { name: "values", signature: "values(map)", desc: "获取所有值" },
  { name: "get", signature: "get(v, index)", desc: "获取元素" },
  
  // Number Functions
  { name: "max", signature: "max(n1, n2)", desc: "最大值" },
  { name: "min", signature: "min(n1, n2)", desc: "最小值" },
  { name: "abs", signature: "abs(n)", desc: "绝对值" },
  { name: "ceil", signature: "ceil(n)", desc: "向上取整" },
  { name: "floor", signature: "floor(n)", desc: "向下取整" },
  { name: "round", signature: "round(n)", desc: "四舍五入" },
  
  // Date Functions
  { name: "now", signature: "now()", desc: "当前时间" },
  { name: "duration", signature: "duration(str)", desc: "时间间隔" },
  { name: "date", signature: "date(str[, format[, tz]])", desc: "解析日期" },
  { name: "timezone", signature: "timezone(str)", desc: "时区" },
  
  // Type Functions
  { name: "type", signature: "type(v)", desc: "获取类型" },
  { name: "int", signature: "int(v)", desc: "转整数" },
  { name: "float", signature: "float(v)", desc: "转浮点数" },
  { name: "string", signature: "string(v)", desc: "转字符串" },
  { name: "toJSON", signature: "toJSON(v)", desc: "转JSON字符串" },
  { name: "fromJSON", signature: "fromJSON(v)", desc: "解析JSON" },
  { name: "toBase64", signature: "toBase64(v)", desc: "Base64编码" },
  { name: "fromBase64", signature: "fromBase64(v)", desc: "Base64解码" },
  
  // Bitwise Functions
  { name: "bitand", signature: "bitand(int, int)", desc: "按位与" },
  { name: "bitor", signature: "bitor(int, int)", desc: "按位或" },
  { name: "bitxor", signature: "bitxor(int, int)", desc: "按位异或" },
];

// Expr 关键字
const EXPR_KEYWORDS = [
  "true", "false", "nil",
  "in", "not", "and", "or",
  "let", "if", "else",
  "matches", "contains", "startsWith", "endsWith",
];

// Expr 操作符
const EXPR_OPERATORS = [
  "+", "-", "*", "/", "%", "^", "**",
  "==", "!=", "<", ">", "<=", ">=",
  "&&", "||", "!",
  "?:", "??",
  ".", "?.", "[]",
  "|", "..", "[:]",
];

/**
 * 注册 Expr 语言到 Monaco
 */
export function registerExprLanguage(monaco: typeof Monaco) {
  // 检查是否已注册
  const languages = monaco.languages.getLanguages();
  if (languages.some(lang => lang.id === "expr")) {
    return;
  }

  // 注册语言
  monaco.languages.register({
    id: "expr",
    extensions: [".expr"],
    aliases: ["Expr", "expr"],
  });

  // 设置语法高亮 (Monarch Tokenizer)
  monaco.languages.setMonarchTokensProvider("expr", {
    defaultToken: "",
    tokenPostfix: ".expr",

    keywords: EXPR_KEYWORDS,
    
    functions: EXPR_FUNCTIONS.map(f => f.name),

    operators: [
      "+", "-", "*", "/", "%", "^", "**",
      "==", "!=", "<", ">", "<=", ">=",
      "&&", "||", "!",
      "?", ":", "??",
      ".", "?.", "|", "..",
    ],

    symbols: /[=><!~?:&|+\-*\/\^%]+/,

    escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,

    tokenizer: {
      root: [
        // RuleGo 变量 ${...}
        [/\$\{[^}]+\}/, "variable.predefined"],
        
        // 标识符和关键字
        [/[a-zA-Z_]\w*/, {
          cases: {
            "@keywords": "keyword",
            "@functions": "predefined",
            "@default": "identifier"
          }
        }],

        // 空白
        { include: "@whitespace" },

        // 分隔符和操作符
        [/[{}()\[\]]/, "@brackets"],
        [/[<>](?!@symbols)/, "@brackets"],
        [/@symbols/, {
          cases: {
            "@operators": "operator",
            "@default": ""
          }
        }],

        // 数字
        [/\d*\.\d+([eE][\-+]?\d+)?/, "number.float"],
        [/0[xX][0-9a-fA-F]+/, "number.hex"],
        [/0[oO][0-7]+/, "number.octal"],
        [/0[bB][01]+/, "number.binary"],
        [/\d+/, "number"],

        // 分隔符
        [/[;,.]/, "delimiter"],

        // 字符串
        [/"([^"\\]|\\.)*$/, "string.invalid"],
        [/'([^'\\]|\\.)*$/, "string.invalid"],
        [/"/, "string", "@string_double"],
        [/'/, "string", "@string_single"],
        [/`/, "string", "@string_backtick"],
      ],

      whitespace: [
        [/[ \t\r\n]+/, "white"],
        [/\/\*/, "comment", "@comment"],
        [/\/\/.*$/, "comment"],
      ],

      comment: [
        [/[^\/*]+/, "comment"],
        [/\*\//, "comment", "@pop"],
        [/[\/*]/, "comment"],
      ],

      string_double: [
        [/[^\\"]+/, "string"],
        [/@escapes/, "string.escape"],
        [/\\./, "string.escape.invalid"],
        [/"/, "string", "@pop"],
      ],

      string_single: [
        [/[^\\']+/, "string"],
        [/@escapes/, "string.escape"],
        [/\\./, "string.escape.invalid"],
        [/'/, "string", "@pop"],
      ],

      string_backtick: [
        [/[^`]+/, "string"],
        [/`/, "string", "@pop"],
      ],
    },
  });

  // 设置语言配置
  monaco.languages.setLanguageConfiguration("expr", {
    comments: {
      lineComment: "//",
      blockComment: ["/*", "*/"],
    },
    brackets: [
      ["{", "}"],
      ["[", "]"],
      ["(", ")"],
    ],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
      { open: "`", close: "`" },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
      { open: "`", close: "`" },
    ],
  });

  // 注册自动补全
  monaco.languages.registerCompletionItemProvider("expr", {
    provideCompletionItems: (model, position) => {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      const suggestions: Monaco.languages.CompletionItem[] = [];

      // RuleGo 变量
      for (const v of RULEGO_VARIABLES) {
        suggestions.push({
          label: v.name,
          kind: monaco.languages.CompletionItemKind.Variable,
          insertText: v.name,
          detail: v.desc,
          documentation: `RuleGo 内置变量: ${v.desc}`,
          range,
        });
      }

      // Expr 函数
      for (const f of EXPR_FUNCTIONS) {
        suggestions.push({
          label: f.name,
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: f.name,
          detail: f.signature,
          documentation: f.desc,
          range,
        });
      }

      // 关键字
      for (const kw of EXPR_KEYWORDS) {
        suggestions.push({
          label: kw,
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: kw,
          range,
        });
      }

      return { suggestions };
    },
  });

  // 注册 Hover Provider
  monaco.languages.registerHoverProvider("expr", {
    provideHover: (model, position) => {
      const word = model.getWordAtPosition(position);
      if (!word) return null;

      const wordText = word.word;

      // 检查是否是函数
      const func = EXPR_FUNCTIONS.find((f) => f.name === wordText);
      if (func) {
        return {
          range: new monaco.Range(
            position.lineNumber,
            word.startColumn,
            position.lineNumber,
            word.endColumn
          ),
          contents: [
            { value: `**${func.signature}**` },
            { value: func.desc },
          ],
        };
      }

      // 检查是否是关键字
      if (EXPR_KEYWORDS.includes(wordText)) {
        return {
          range: new monaco.Range(
            position.lineNumber,
            word.startColumn,
            position.lineNumber,
            word.endColumn
          ),
          contents: [{ value: `**${wordText}** - Expr 关键字` }],
        };
      }

      return null;
    },
  });
}

export { RULEGO_VARIABLES, EXPR_FUNCTIONS, EXPR_KEYWORDS };
