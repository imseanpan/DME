// 组件通用类型定义

export type Color = 
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "info"
  | "warning"
  | "destructive"
  | "dark";

export type InputColor = Color;
export type TextAreaColor = Color;

export type Variant = "outline" | "soft" | "ghost";
export type InputVariant = Variant | "faded" | "bordered" | "flat" | "underlined";
export type TextAreaVariant = InputVariant;

export type Radius = "none" | "sm" | "md" | "lg" | "xl" | "full";
export type Shadow = "none" | "sm" | "md" | "lg" | "xl";

export const color = [
  "default",
  "primary",
  "secondary",
  "success",
  "info",
  "warning",
  "destructive",
  "dark",
] as const;
