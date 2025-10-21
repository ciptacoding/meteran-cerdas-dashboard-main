import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface DailyData {
  date: string;
  kwh: number;
  m3: number;
}

interface LineDailyChartProps {
  data: DailyData[];
  mode: "kwh" | "m3" | "both";
  title?: string;
}

export function LineDailyChart({ data, mode, title = "Daily Usage Trend" }: LineDailyChartProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.getDate().toString();
  };

  const formatValue = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 1
    }).format(value);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="date" 
              tickFormatter={formatDate}
              tick={{ fill: 'hsl(var(--foreground))' }}
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              yAxisId="left"
              tick={{ fill: 'hsl(var(--foreground))' }}
              style={{ fontSize: '12px' }}
              tickFormatter={formatValue}
            />
            {mode === "both" && (
              <YAxis 
                yAxisId="right"
                orientation="right"
                tick={{ fill: 'hsl(var(--foreground))' }}
                style={{ fontSize: '12px' }}
                tickFormatter={formatValue}
              />
            )}
            <Tooltip 
              formatter={(value: number, name: string) => [
                `${formatValue(value)} ${name === "kwh" ? "kWh" : "m³"}`,
                name === "kwh" ? "Electricity" : "Water"
              ]}
              labelFormatter={(label) => `Date: ${label}`}
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            {mode === "both" && <Legend />}
            {(mode === "kwh" || mode === "both") && (
              <Line 
                yAxisId={mode === "both" ? "left" : "left"}
                type="monotone" 
                dataKey="kwh" 
                stroke="hsl(var(--accent))" 
                strokeWidth={2}
                dot={false}
                name="Electricity"
              />
            )}
            {(mode === "m3" || mode === "both") && (
              <Line 
                yAxisId={mode === "both" ? "right" : "left"}
                type="monotone" 
                dataKey="m3" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={false}
                name="Water"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
