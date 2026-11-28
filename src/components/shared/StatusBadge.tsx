import { StockStatus } from '@/types/api';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

interface StatusBadgeProps {
  status: StockStatus | string;
  showIcon?: boolean;
}

export function StatusBadge({ status, showIcon = true }: StatusBadgeProps) {
  const isAman = status === 'AMAN';

  if (isAman) {
    return (
      <Badge variant="success" className="gap-1 font-semibold">
        {showIcon && <CheckCircle2 className="h-3 w-3" />}
        AMAN
      </Badge>
    );
  }

  return (
    <Badge variant="warning" className="gap-1 font-semibold text-amber-800 bg-amber-50 border-amber-200">
      {showIcon && <AlertTriangle className="h-3 w-3 text-amber-600" />}
      RESTOCK
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  let variant: "destructive" | "warning" | "info" | "secondary" = "secondary";
  if (priority === 'Sangat Tinggi') variant = "destructive";
  else if (priority === 'Tinggi') variant = "warning";
  else if (priority === 'Sedang') variant = "info";

  return (
    <Badge variant={variant} className="font-medium">
      {priority}
    </Badge>
  );
}
