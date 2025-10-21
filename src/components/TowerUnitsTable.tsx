import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ArrowUpDown, TrendingUp, TrendingDown } from "lucide-react";

interface UnitData {
  rank: number;
  unitCode: string;
  residents: string[];
  kwh: number;
  m3: number;
  costRp: number;
  pctVsPrev: number;
}

interface TowerUnitsTableProps {
  data: UnitData[];
  title?: string;
  period: string;
}

type SortKey = "rank" | "kwh" | "m3" | "costRp" | "pctVsPrev";

export function TowerUnitsTable({ data, title = "Units in Tower", period }: TowerUnitsTableProps) {
  const navigate = useNavigate();
  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const sortedData = [...data].sort((a, b) => {
    const aVal = a[sortKey];
    const bVal = b[sortKey];
    const multiplier = sortOrder === "asc" ? 1 : -1;
    return (aVal > bVal ? 1 : -1) * multiplier;
  });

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

  const formatPercent = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 1,
      signDisplay: 'always'
    }).format(value);
  };

  const handleRowClick = (unitCode: string) => {
    navigate(`/unit/${unitCode}?period=${period}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer" onClick={() => handleSort("rank")}>
                <div className="flex items-center gap-1">
                  Rank
                  <ArrowUpDown className="h-4 w-4" />
                </div>
              </TableHead>
              <TableHead>Unit Code</TableHead>
              <TableHead>Residents</TableHead>
              <TableHead className="cursor-pointer text-right" onClick={() => handleSort("kwh")}>
                <div className="flex items-center justify-end gap-1">
                  Electricity (kWh)
                  <ArrowUpDown className="h-4 w-4" />
                </div>
              </TableHead>
              <TableHead className="cursor-pointer text-right" onClick={() => handleSort("m3")}>
                <div className="flex items-center justify-end gap-1">
                  Water (m³)
                  <ArrowUpDown className="h-4 w-4" />
                </div>
              </TableHead>
              <TableHead className="cursor-pointer text-right" onClick={() => handleSort("costRp")}>
                <div className="flex items-center justify-end gap-1">
                  Cost
                  <ArrowUpDown className="h-4 w-4" />
                </div>
              </TableHead>
              <TableHead className="cursor-pointer text-right" onClick={() => handleSort("pctVsPrev")}>
                <div className="flex items-center justify-end gap-1">
                  vs Prev Month
                  <ArrowUpDown className="h-4 w-4" />
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.map((unit) => (
              <TableRow 
                key={unit.unitCode}
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleRowClick(unit.unitCode)}
              >
                <TableCell className="font-medium">{unit.rank}</TableCell>
                <TableCell className="font-mono text-primary">{unit.unitCode}</TableCell>
                <TableCell>{unit.residents.join(", ")}</TableCell>
                <TableCell className="text-right">{formatNumber(unit.kwh)}</TableCell>
                <TableCell className="text-right">{formatNumber(unit.m3)}</TableCell>
                <TableCell className="text-right">{formatCurrency(unit.costRp)}</TableCell>
                <TableCell className="text-right">
                  <div className={`flex items-center justify-end gap-1 ${
                    unit.pctVsPrev > 0 ? 'text-destructive' : 'text-chart-3'
                  }`}>
                    {unit.pctVsPrev > 0 ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    {formatPercent(unit.pctVsPrev)}%
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
