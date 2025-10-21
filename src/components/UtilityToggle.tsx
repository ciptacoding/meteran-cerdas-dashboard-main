import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Zap, Droplet } from "lucide-react";

interface UtilityToggleProps {
  value: string;
  onChange: (value: string) => void;
}

export function UtilityToggle({ value, onChange }: UtilityToggleProps) {
  return (
    <Tabs value={value} onValueChange={onChange}>
      <TabsList>
        <TabsTrigger value="electricity" className="gap-2">
          <Zap className="h-4 w-4" />
          Electricity
        </TabsTrigger>
        <TabsTrigger value="water" className="gap-2">
          <Droplet className="h-4 w-4" />
          Water
        </TabsTrigger>
        <TabsTrigger value="both" className="gap-2">
          Both
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
