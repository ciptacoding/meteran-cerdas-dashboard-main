# Energy Monitoring Dashboard

A responsive web dashboard for monitoring electricity (kWh) and water (m³) consumption across apartment towers and units in Rusun ASN 3.

## Features

### 📊 Overview Page
- **KPI Cards**: Total electricity, water, cost, towers, and units
- **Interactive Charts**: Tower comparisons and daily trends
- **Top 10 Units**: Sortable table with drill-down capability
- **Filters**: Month selector and utility toggle (Electricity/Water/Both)

### 🏢 Tower Detail Page
- **Tower KPIs**: Total usage, cost, peak day, and unit count
- **Usage Heatmap**: 10 floors × 6 units visual grid with color-coded consumption
- **Daily Trends**: Line charts showing consumption patterns
- **Units Ranking**: Table with comparison to previous month
- **Alert System**: Spikes and anomalies detection

### 🏠 Unit Detail Page
- **Resident Information**: Name(s) and contact details
- **Unit KPIs**: Total and average daily consumption
- **Daily Charts**: Separate electricity and water trends
- **Reading History**: Complete daily breakdown with notes
- **Last Reading**: Timestamp of latest data

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Charts**: Recharts
- **Routing**: React Router v6
- **State Management**: TanStack Query
- **Build Tool**: Vite

## Current Implementation

The dashboard currently uses **mock JSON files** located in `/src/data/`:
- `periods.json` - Available time periods
- `summary_{period}.json` - Overview data
- `tower_{period}_t{id}.json` - Tower detail data
- `unit_{period}_{unitCode}.json` - Unit detail data

## Replacing Mock Data with Real API

### Step 1: Create API Service Layer

Create a new file `src/services/api.ts`:

```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.yourdomain.com';

export const api = {
  // Get available periods
  async getPeriods(): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/periods`);
    if (!response.ok) throw new Error('Failed to fetch periods');
    return response.json();
  },

  // Get overview summary
  async getSummary(period: string) {
    const response = await fetch(`${API_BASE_URL}/summary?period=${period}`);
    if (!response.ok) throw new Error('Failed to fetch summary');
    return response.json();
  },

  // Get tower details
  async getTowerDetail(period: string, towerId: string) {
    const response = await fetch(`${API_BASE_URL}/tower/${towerId}?period=${period}`);
    if (!response.ok) throw new Error('Failed to fetch tower detail');
    return response.json();
  },

  // Get unit details
  async getUnitDetail(period: string, unitCode: string) {
    const response = await fetch(`${API_BASE_URL}/unit/${unitCode}?period=${period}`);
    if (!response.ok) throw new Error('Failed to fetch unit detail');
    return response.json();
  }
};
```

### Step 2: Update Components to Use API Service

**Overview.tsx** - Replace fetch calls:
```typescript
// Before
const response = await fetch("/src/data/periods.json");

// After
import { api } from "@/services/api";
const periods = await api.getPeriods();
```

**TowerDetail.tsx** - Replace fetch calls:
```typescript
// Before
const response = await fetch(`/src/data/tower_${period}_t${towerId}.json`);

// After
import { api } from "@/services/api";
const towerData = await api.getTowerDetail(period, towerId);
```

**UnitDetail.tsx** - Replace fetch calls:
```typescript
// Before
const response = await fetch(`/src/data/unit_${period}_${unitCode}.json`);

// After
import { api } from "@/services/api";
const unitData = await api.getUnitDetail(period, unitCode);
```

### Step 3: Add Error Handling

Wrap API calls with try-catch blocks:

```typescript
try {
  setLoading(true);
  const data = await api.getSummary(period);
  setData(data);
} catch (error) {
  console.error('Failed to load data:', error);
  toast({
    title: "Error",
    description: "Failed to load dashboard data. Please try again.",
    variant: "destructive"
  });
} finally {
  setLoading(false);
}
```

### Step 4: Configure Environment Variables

Create `.env` file:
```
VITE_API_BASE_URL=https://api.yourdomain.com
```

### Step 5: Backend API Requirements

Your backend should provide these endpoints:

#### GET /periods
Returns available time periods.
```json
["2025-08", "2025-09"]
```

#### GET /summary?period={period}
Returns overview data for the selected period.
```json
{
  "period": "2025-09",
  "complex": "Rusun ASN 3",
  "totalKwh": 482310.7,
  "totalM3": 12678.9,
  "totalCostRp": 728450000,
  "numTowers": 6,
  "numUnits": 360,
  "byTower": [...],
  "daily": [...],
  "topUnits": [...]
}
```

#### GET /tower/{towerId}?period={period}
Returns detailed data for a specific tower.
```json
{
  "period": "2025-09",
  "tower": 2,
  "kpis": {...},
  "heatmap": [...],
  "daily": [...],
  "units": [...],
  "alerts": [...]
}
```

#### GET /unit/{unitCode}?period={period}
Returns detailed data for a specific unit.
```json
{
  "period": "2025-09",
  "unitCode": "ASN3-T2-305",
  "residents": ["Alexander Hutapea"],
  "kpis": {...},
  "daily": [...]
}
```

## Cost Calculation

Current tariffs (configurable):
- **Electricity**: Rp 1,500 per kWh
- **Water**: Rp 5,000 per m³

**Formula**: `costRp = (kwh × 1500) + (m3 × 5000)`

To make tariffs configurable, create a settings panel or move to backend configuration.

## Localization

The dashboard uses Indonesian locale (`id-ID`) for:
- Currency formatting: `Rp 728.450.000`
- Number formatting: `482.310,7`
- Date formatting: `14 September 2025`

## Navigation Flow

```
Overview → Tower Detail → Unit Detail
   ↓            ↓             ↓
   └────────────┴─────────────┘
        Click any unit code
```

- Click tower bars → Tower Detail
- Click unit rows → Unit Detail
- Click heatmap cells → Unit Detail
- URL preserves filters: `?period=2025-09&util=both`

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Accessibility

- Keyboard navigation for tables
- ARIA labels on interactive charts
- High contrast text
- Focus indicators

## Future Enhancements

- [ ] CSV export for tables
- [ ] Month-to-month comparison overlay
- [ ] Configurable usage thresholds
- [ ] Email alerts for anomalies
- [ ] Filter by occupancy status
- [ ] Real-time data updates via WebSocket
- [ ] Mobile app version

## License

Proprietary - Rusun ASN 3

## Support

For technical support, contact the development team.
