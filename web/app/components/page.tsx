"use client";

import { Button } from "@workspace/ui/components/button";
import { Card } from "@workspace/ui/components/card";
import { Badge } from "@workspace/ui/components/badge";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Checkbox } from "@workspace/ui/components/checkbox";
import { Switch } from "@workspace/ui/components/switch";
import { Separator } from "@workspace/ui/components/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { ThemeSwitcher } from "@/components/themeSwitcher";

export default function ComponentsPage() {
  return (
    <div className="container mx-auto p-8 space-y-12">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">组件库预览</h1>
          <p className="text-muted-foreground">
            从 dash-tail 迁移的 50+ UI 组件，使用 Tailwind v4 + OKLCH 色彩空间
          </p>
        </div>
        <ThemeSwitcher />
      </div>

      <Separator />

      {/* Buttons Section */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-1">Buttons</h2>
          <p className="text-sm text-muted-foreground">支持 8 种颜色 × 4 种变体</p>
        </div>
        
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold mb-3">Default Variant</h3>
            <div className="flex flex-wrap gap-2">
              <Button color="default">Default</Button>
              <Button color="primary">Primary</Button>
              <Button color="success">Success</Button>
              <Button color="info">Info</Button>
              <Button color="warning">Warning</Button>
              <Button color="destructive">Destructive</Button>
              <Button color="secondary">Secondary</Button>
              <Button color="dark">Dark</Button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Outline Variant</h3>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" color="default">Default</Button>
              <Button variant="outline" color="primary">Primary</Button>
              <Button variant="outline" color="success">Success</Button>
              <Button variant="outline" color="info">Info</Button>
              <Button variant="outline" color="warning">Warning</Button>
              <Button variant="outline" color="destructive">Destructive</Button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Soft Variant</h3>
            <div className="flex flex-wrap gap-2">
              <Button variant="soft" color="default">Default</Button>
              <Button variant="soft" color="primary">Primary</Button>
              <Button variant="soft" color="success">Success</Button>
              <Button variant="soft" color="info">Info</Button>
              <Button variant="soft" color="warning">Warning</Button>
              <Button variant="soft" color="destructive">Destructive</Button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Ghost Variant</h3>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" color="default">Default</Button>
              <Button variant="ghost" color="primary">Primary</Button>
              <Button variant="ghost" color="success">Success</Button>
              <Button variant="ghost" color="info">Info</Button>
              <Button variant="ghost" color="warning">Warning</Button>
              <Button variant="ghost" color="destructive">Destructive</Button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Sizes</h3>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="xs">Extra Small</Button>
              <Button size="sm">Small</Button>
              <Button size="default">Default</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button size="xl">Extra Large</Button>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Badges */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Badges</h2>
        <div className="flex flex-wrap gap-2">
          <Badge>Default</Badge>
          <Badge color="success">Success</Badge>
          <Badge color="info">Info</Badge>
          <Badge color="warning">Warning</Badge>
          <Badge color="destructive">Destructive</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="soft" color="success">Soft Success</Badge>
        </div>
      </section>

      <Separator />

      {/* Form Elements */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Form Elements</h2>
        
        <Card className="p-6 space-y-4 max-w-md">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" placeholder="Enter your name" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="Enter your email" />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox id="terms" />
            <Label htmlFor="terms" className="text-sm font-normal">
              Accept terms and conditions
            </Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch id="notifications" />
            <Label htmlFor="notifications" className="text-sm font-normal">
              Enable notifications
            </Label>
          </div>

          <Button className="w-full">Submit</Button>
        </Card>
      </section>

      <Separator />

      {/* Tabs */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Tabs</h2>
        <Tabs defaultValue="account" className="w-full max-w-md">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="password">Password</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="account" className="space-y-4">
            <Card className="p-6">
              <h3 className="font-semibold mb-2">Account Settings</h3>
              <p className="text-sm text-muted-foreground">
                Make changes to your account here.
              </p>
            </Card>
          </TabsContent>
          <TabsContent value="password" className="space-y-4">
            <Card className="p-6">
              <h3 className="font-semibold mb-2">Password Settings</h3>
              <p className="text-sm text-muted-foreground">
                Change your password here.
              </p>
            </Card>
          </TabsContent>
          <TabsContent value="settings" className="space-y-4">
            <Card className="p-6">
              <h3 className="font-semibold mb-2">General Settings</h3>
              <p className="text-sm text-muted-foreground">
                Update your general settings.
              </p>
            </Card>
          </TabsContent>
        </Tabs>
      </section>

      <Separator />

      <div className="text-center py-8 text-sm text-muted-foreground">
        <p>🎉 成功迁移了 54 个组件！</p>
        <p className="mt-2">包括：Button, Input, Card, Badge, Checkbox, Switch, Tabs, Dialog, Alert 等...</p>
      </div>
    </div>
  );
}
