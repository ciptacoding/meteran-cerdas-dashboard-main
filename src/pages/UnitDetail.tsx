import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { KpiCard } from "@/components/KpiCard";
import { MonthSelect } from "@/components/MonthSelect";
import { LineDailyChart } from "@/components/LineDailyChart";
import { Zap, Droplet, DollarSign, TrendingUp, Calendar, ArrowLeft, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface UnitData {
  period: string;
  unitCode: string;
  residents: string[];
  kpis: {
    kwh: number;
    m3: number;
    costRp: number;
    avgKwhPerDay: number;
    avgM3PerDay: number;
    lastReadingAt: string;
  };
  daily: Array<{
    date: string;
    kwh: number;
    m3: number;
    note: string;
  }>;
}

export default function UnitDetail() {
  const { unitCode } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [periods, setPeriods] = useState<string[]>([]);
  const [data, setData] = useState<UnitData | null>(null);
  const [loading, setLoading] = useState(true);

  const period = searchParams.get("period") || "2025-09";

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
      const response = await fetch(`/src/data/unit_${period}_${unitCode}.json`);
      const unitData = await response.json();
      setData(unitData);
      setLoading(false);
    };
    loadData();
  }, [period, unitCode]);

  const handlePeriodChange = (value: string) => {
    setSearchParams({ period: value });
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

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading unit details...</p>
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
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Unit {unitCode}</h1>
            <p className="text-muted-foreground">
              {new Date(period + "-01").toLocaleDateString("id-ID", { month: "long", year: "numeric" })}
            </p>
          </div>
          <div className="flex gap-3">
            <MonthSelect value={period} onChange={handlePeriodChange} periods={periods} />
          </div>
        </div>
      </div>

      {/* Residents Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Residents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg">{data.residents.join(", ")}</p>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          title="Total Electricity"
          value={formatNumber(data.kpis.kwh)}
          suffix="kWh"
          icon={Zap}
          iconColor="text-accent"
        />
        <KpiCard
          title="Total Water"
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
          title="Avg Electricity/Day"
          value={formatNumber(data.kpis.avgKwhPerDay)}
          suffix="kWh"
          icon={TrendingUp}
          iconColor="text-accent"
        />
        <KpiCard
          title="Avg Water/Day"
          value={formatNumber(data.kpis.avgM3PerDay)}
          suffix="m³"
          icon={TrendingUp}
          iconColor="text-primary"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <LineDailyChart 
          data={data.daily} 
          mode="kwh"
          title="Daily Electricity Usage"
        />
        <LineDailyChart 
          data={data.daily} 
          mode="m3"
          title="Daily Water Usage"
        />
      </div>

      {/* Daily Readings Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Readings</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Electricity (kWh)</TableHead>
                <TableHead className="text-right">Water (m³)</TableHead>
                <TableHead className="text-right">Daily Cost</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.daily.map((reading) => {
                const dailyCost = (reading.kwh * 1500) + (reading.m3 * 5000);
                return (
                  <TableRow key={reading.date}>
                    <TableCell className="font-medium">
                      {new Date(reading.date).toLocaleDateString("id-ID")}
                    </TableCell>
                    <TableCell className="text-right">{formatNumber(reading.kwh)}</TableCell>
                    <TableCell className="text-right">{formatNumber(reading.m3)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(dailyCost)}</TableCell>
                    <TableCell>
                      {reading.note && (
                        <span className="text-sm text-muted-foreground">{reading.note}</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Last Reading Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Last Reading
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg">{formatDateTime(data.kpis.lastReadingAt)}</p>
        </CardContent>
      </Card>
    </div>
  );
}
