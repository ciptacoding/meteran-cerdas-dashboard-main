import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface HeatmapCell {
  floor: number;
  unit: number;
  kwhAvg: number;
  m3Avg: number;
}

interface HeatmapProps {
  data: HeatmapCell[];
  mode: "kwh" | "m3";
  period: string;
  tower: number;
}

export function Heatmap({ data, mode, period, tower }: HeatmapProps) {
  const navigate = useNavigate();

  const getColor = (value: number, mode: "kwh" | "m3") => {
    const max = mode === "kwh" ? 50 : 2;
    const ratio = Math.min(value / max, 1);
    
    if (mode === "kwh") {
      // Amber gradient
      const intensity = Math.round(ratio * 100);
      return `hsl(38, 92%, ${90 - intensity * 0.4}%)`;
    } else {
      // Blue gradient
      const intensity = Math.round(ratio * 100);
      return `hsl(217, 91%, ${90 - intensity * 0.3}%)`;
    }
  };

  const handleCellClick = (floor: number, unit: number) => {
    const unitCode = `ASN3-T${tower}-${floor}0${unit}`;
    navigate(`/unit/${unitCode}?period=${period}`);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 1
    }).format(value);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tower {tower} Usage Heatmap ({mode === "kwh" ? "kWh" : "m³"} per day)</CardTitle>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
          <div className="space-y-2">
            {/* Floor labels */}
            <div className="flex">
              <div className="w-12 text-sm font-medium text-muted-foreground">Floor</div>
              <div className="flex gap-2 flex-1 justify-center">
                {[1, 2, 3, 4, 5, 6].map(unit => (
                  <div key={unit} className="w-16 text-center text-sm font-medium text-muted-foreground">
                    U{unit}
                  </div>
                ))}
              </div>
            </div>
            
            {/* Heatmap grid */}
            {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(floor => {
              const floorData = data.filter(d => d.floor === floor);
              return (
                <div key={floor} className="flex items-center">
                  <div className="w-12 text-sm font-medium">{floor}</div>
                  <div className="flex gap-2 flex-1 justify-center">
                    {[1, 2, 3, 4, 5, 6].map(unitNum => {
                      const cell = floorData.find(d => d.unit === unitNum);
                      const value = cell ? (mode === "kwh" ? cell.kwhAvg : cell.m3Avg) : 0;
                      
                      return (
                        <Tooltip key={unitNum}>
                          <TooltipTrigger asChild>
                            <div
                              className="w-16 h-12 rounded-md cursor-pointer transition-transform hover:scale-105 flex items-center justify-center text-xs font-medium border border-border"
                              style={{ backgroundColor: getColor(value, mode) }}
                              onClick={() => handleCellClick(floor, unitNum)}
                            >
                              {formatNumber(value)}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <div className="text-sm">
                              <p className="font-medium">Floor {floor}, Unit {unitNum}</p>
                              <p>Avg: {formatNumber(value)} {mode === "kwh" ? "kWh" : "m³"}/day</p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            
            {/* Legend */}
            <div className="flex items-center justify-center gap-4 mt-6 text-sm">
              <span className="text-muted-foreground">Low</span>
              <div className="flex gap-1">
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
                  <div
                    key={i}
                    className="w-8 h-6 rounded"
                    style={{ 
                      backgroundColor: mode === "kwh" 
                        ? `hsl(38, 92%, ${90 - ratio * 40}%)`
                        : `hsl(217, 91%, ${90 - ratio * 30}%)`
                    }}
                  />
                ))}
              </div>
              <span className="text-muted-foreground">High</span>
            </div>
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
