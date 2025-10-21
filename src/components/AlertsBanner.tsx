import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Info } from "lucide-react";

interface AlertData {
  type: "spike" | "reset";
  date: string;
  detail: string;
}

interface AlertsBannerProps {
  alerts: AlertData[];
}

export function AlertsBanner({ alerts }: AlertsBannerProps) {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="space-y-2">
      {alerts.map((alert, index) => (
        <Alert key={index} variant={alert.type === "spike" ? "destructive" : "default"}>
          {alert.type === "spike" ? (
            <AlertTriangle className="h-4 w-4" />
          ) : (
            <Info className="h-4 w-4" />
          )}
          <AlertDescription>
            <strong>{alert.type === "spike" ? "Usage Spike" : "Meter Reset"}:</strong> {alert.detail} on {new Date(alert.date).toLocaleDateString("id-ID")}
          </AlertDescription>
        </Alert>
      ))}
    </div>
  );
}
