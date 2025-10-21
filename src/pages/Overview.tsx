import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { KpiCard } from "@/components/KpiCard";
import { MonthSelect } from "@/components/MonthSelect";
import { UtilityToggle } from "@/components/UtilityToggle";
import { BarTowerChart } from "@/components/BarTowerChart";
import { LineDailyChart } from "@/components/LineDailyChart";
import { TopUnitsTable } from "@/components/TopUnitsTable";
import { Zap, Droplet, DollarSign, Building2, Home } from "lucide-react";

interface SummaryData {
  period: string;
  complex: string;
  totalKwh: number;
  totalM3: number;
  totalCostRp: number;
  numTowers: number;
  numUnits: number;
  byTower: Array<{
    tower: number;
    kwh: number;
    m3: number;
    costRp: number;
  }>;
  daily: Array<{
    date: string;
    kwh: number;
    m3: number;
  }>;
  topUnits: Array<{
    rank: number;
    unitCode: string;
    residents: string[];
    kwh: number;
    m3: number;
    costRp: number;
  }>;
}

export default function Overview() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [periods, setPeriods] = useState<string[]>([]);
  const [data, setData] = useState<SummaryData | null>(null);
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
      await new Promise(resolve => setTimeout(resolve, 400));
      const response = await fetch(`/src/data/summary_${period}.json`);
      const summary = await response.json();
      setData(summary);
      setLoading(false);
    };
    loadData();
  }, [period]);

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
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Energy Monitoring Dashboard</h1>
          <p className="text-muted-foreground">{data.complex}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <MonthSelect value={period} onChange={handlePeriodChange} periods={periods} />
          <UtilityToggle value={utility} onChange={handleUtilityChange} />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          title="Total Electricity"
          value={formatNumber(data.totalKwh)}
          suffix="kWh"
          icon={Zap}
          iconColor="text-accent"
        />
        <KpiCard
          title="Total Water"
          value={formatNumber(data.totalM3)}
          suffix="m³"
          icon={Droplet}
          iconColor="text-primary"
        />
        <KpiCard
          title="Total Cost"
          value={formatCurrency(data.totalCostRp)}
          icon={DollarSign}
          iconColor="text-chart-3"
        />
        <KpiCard
          title="Number of Towers"
          value={data.numTowers}
          icon={Building2}
          iconColor="text-chart-4"
        />
        <KpiCard
          title="Number of Units"
          value={data.numUnits}
          icon={Home}
          iconColor="text-chart-5"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {(utility === "electricity" || utility === "both") && (
          <BarTowerChart data={data.byTower} mode="kwh" period={period} />
        )}
        {(utility === "water" || utility === "both") && (
          <BarTowerChart data={data.byTower} mode="m3" period={period} />
        )}
      </div>

      <LineDailyChart 
        data={data.daily} 
        mode={utility === "electricity" ? "kwh" : utility === "water" ? "m3" : "both"} 
      />

      {/* Top Units Table */}
      <TopUnitsTable data={data.topUnits} period={period} />
    </div>
  );
}
