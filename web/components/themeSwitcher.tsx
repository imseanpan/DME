"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { Button } from "@workspace/ui/components/button";

const themes = [
  { name: "Violet", value: "theme-violet", description: "默认紫色主题" },
  { name: "Blue", value: "theme-blue", description: "蓝色主题" },
  { name: "Green", value: "theme-green", description: "绿色主题" },
  { name: "Red", value: "theme-red", description: "红色主题" },
  { name: "Rose", value: "theme-rose", description: "玫瑰主题" },
  { name: "Orange", value: "theme-orange", description: "橙色主题" },
  { name: "Yellow", value: "theme-yellow", description: "黄色主题" },
  { name: "Zinc", value: "theme-zinc", description: "锌灰主题" },
  { name: "Slate", value: "theme-slate", description: "石板灰主题" },
  { name: "Stone", value: "theme-stone", description: "石头灰主题" },
  { name: "Gray", value: "theme-gray", description: "灰色主题" },
  { name: "Neutral", value: "theme-neutral", description: "中性灰主题" },
];

export function ThemeSwitcher() {
  const [mounted, setMounted] = React.useState(false);
  const [colorTheme, setColorTheme] = React.useState("theme-violet");
  const { theme, setTheme } = useTheme();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    // 应用颜色主题
    const root = document.documentElement;
    for (const t of themes) {
      root.classList.remove(t.value);
    }
    root.classList.add(colorTheme);
  }, [colorTheme]);

  return (
    <div className="flex items-center gap-2">
      {/* 颜色主题切换 */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            🎨 {themes.find((t) => t.value === colorTheme)?.name}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>选择颜色主题</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {themes.map((t) => (
            <DropdownMenuItem
              key={t.value}
              onClick={() => setColorTheme(t.value)}
              className={colorTheme === t.value ? "bg-accent" : ""}
            >
              <div>
                <div className="font-medium">{t.name}</div>
                <div className="text-xs text-muted-foreground">
                  {t.description}
                </div>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 深色模式切换 */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            {!mounted ? (
              "💻"
            ) : theme === "dark" ? (
              "🌙"
            ) : (
              "☀️"
            )}{" "}
            {!mounted ? "主题" : theme === "dark" ? "暗色" : theme === "light" ? "亮色" : "系统"}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setTheme("light")}>
            ☀️ 亮色模式
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme("dark")}>
            🌙 暗色模式
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme("system")}>
            💻 跟随系统
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
