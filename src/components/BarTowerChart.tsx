import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useNavigate } from "react-router-dom";

interface TowerData {
  tower: number;
  kwh: number;
  m3: number;
  costRp: number;
}

interface BarTowerChartProps {
  data: TowerData[];
  mode: "kwh" | "m3";
  period: string;
}

export function BarTowerChart({ data, mode, period }: BarTowerChartProps) {
  const navigate = useNavigate();
  
  const chartData = data.map(item => ({
    name: `Tower ${item.tower}`,
    value: mode === "kwh" ? item.kwh : item.m3,
    tower: item.tower
  }));

  const formatValue = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 1
    }).format(value);
  };

  const handleBarClick = (data: any) => {
    if (data && data.tower) {
      navigate(`/tower/${data.tower}?period=${period}&util=${mode}`);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === "kwh" ? "Electricity" : "Water"} Usage by Tower</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="name" 
              tick={{ fill: 'hsl(var(--foreground))' }}
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              tick={{ fill: 'hsl(var(--foreground))' }}
              style={{ fontSize: '12px' }}
              tickFormatter={formatValue}
            />
            <Tooltip 
              formatter={(value: number) => [
                `${formatValue(value)} ${mode === "kwh" ? "kWh" : "m³"}`,
                mode === "kwh" ? "Electricity" : "Water"
              ]}
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Bar 
              dataKey="value" 
              fill={mode === "kwh" ? "hsl(var(--accent))" : "hsl(var(--primary))"} 
              cursor="pointer"
              onClick={handleBarClick}
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
