import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";

export default function TestTabs() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Test Tabs</h1>
      
      <Tabs defaultValue="tab1">
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          <TabsTrigger value="tab2">Tab 2</TabsTrigger>
          <TabsTrigger value="tab3">Tab 3</TabsTrigger>
        </TabsList>
        
        <TabsContent value="tab1">
          <Card>
            <CardContent className="p-6">
              <p>This is Tab 1 content</p>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="tab2">
          <Card>
            <CardContent className="p-6">
              <p>This is Tab 2 content</p>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="tab3">
          <Card>
            <CardContent className="p-6">
              <p>This is Tab 3 content</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
