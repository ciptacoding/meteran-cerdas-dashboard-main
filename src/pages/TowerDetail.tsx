import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { KpiCard } from "@/components/KpiCard";
import { MonthSelect } from "@/components/MonthSelect";
import { UtilityToggle } from "@/components/UtilityToggle";
import { LineDailyChart } from "@/components/LineDailyChart";
import { Heatmap } from "@/components/Heatmap";
import { TowerUnitsTable } from "@/components/TowerUnitsTable";
import { AlertsBanner } from "@/components/AlertsBanner";
import { Zap, Droplet, DollarSign, TrendingUp, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TowerData {
  period: string;
  tower: number;
  kpis: {
    kwh: number;
    m3: number;
    costRp: number;
    peakDay: string;
    units: number;
  };
  floors: number;
  unitsPerFloor: number;
  heatmap: Array<{
    floor: number;
    unit: number;
    kwhAvg: number;
    m3Avg: number;
  }>;
  daily: Array<{
    date: string;
    kwh: number;
    m3: number;
  }>;
  units: Array<{
    rank: number;
    unitCode: string;
    residents: string[];
    kwh: number;
    m3: number;
    costRp: number;
    pctVsPrev: number;
  }>;
  alerts: Array<{
    type: "spike" | "reset";
    date: string;
    detail: string;
  }>;
}

export default function TowerDetail() {
  const { towerId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [periods, setPeriods] = useState<string[]>([]);
  const [data, setData] = useState<TowerData | null>(null);
  const [loading, setLoading] = useState(true);

  const period = searchParams.get("period") || "2025-09";
  const utility = searchParams.get("util") || "both";

  useEffect(() => {
    const loadPeriods = async () => {
      const response = await fetch("/src/data/periods.json");
      const periods = await response.json();
      setPeriods(periods);
    };
    loadPeriods();
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      const response = await fetch(`/src/data/tower_${period}_t${towerId}.json`);
      const towerData = await response.json();
      setData(towerData);
      setLoading(false);
    };
    loadData();
  }, [period, towerId]);

  const handlePeriodChange = (value: string) => {
    setSearchParams({ period: value, util: utility });
  };

  const handleUtilityChange = (value: string) => {
    setSearchParams({ period, util: value });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 1
    }).format(value);
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading tower details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <Button
          variant="ghost"
          className="w-fit"
          onClick={() => navigate(`/?period=${period}&util=${utility}`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Overview
        </Button>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Tower {towerId} Detail</h1>
            <p className="text-muted-foreground">
              {new Date(period + "-01").toLocaleDateString("id-ID", { month: "long", year: "numeric" })}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <MonthSelect value={period} onChange={handlePeriodChange} periods={periods} />
            <UtilityToggle value={utility} onChange={handleUtilityChange} />
          </div>
        </div>
      </div>

      {/* Alerts */}
      {data.alerts && data.alerts.length > 0 && (
        <AlertsBanner alerts={data.alerts} />
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          title="Tower Electricity"
          value={formatNumber(data.kpis.kwh)}
          suffix="kWh"
          icon={Zap}
          iconColor="text-accent"
        />
        <KpiCard
          title="Tower Water"
          value={formatNumber(data.kpis.m3)}
          suffix="m³"
          icon={Droplet}
          iconColor="text-primary"
        />
        <KpiCard
          title="Estimated Cost"
          value={formatCurrency(data.kpis.costRp)}
          icon={DollarSign}
          iconColor="text-chart-3"
        />
        <KpiCard
          title="Peak Day"
          value={new Date(data.kpis.peakDay).getDate()}
          icon={TrendingUp}
          iconColor="text-destructive"
        />
        <KpiCard
          title="Units in Tower"
          value={data.kpis.units}
          icon={Home}
          iconColor="text-chart-5"
        />
      </div>

      {/* Heatmap */}
      <Heatmap 
        data={data.heatmap} 
        mode={utility === "water" ? "m3" : "kwh"} 
        period={period}
        tower={data.tower}
      />

      {/* Daily Trend */}
      <LineDailyChart 
        data={data.daily} 
        mode={utility === "electricity" ? "kwh" : utility === "water" ? "m3" : "both"}
        title={`Tower ${towerId} Daily Trend`}
      />

      {/* Units Table */}
      <TowerUnitsTable 
        data={data.units} 
        title={`Units in Tower ${towerId}`}
        period={period}
      />
    </div>
  );
}
