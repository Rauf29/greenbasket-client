"use client";

export interface OrderStatusEvent {
  status: string;
  changedAt: string;
}

export function formatOrderDateTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function OrderStatusTimeline({
  currentStatus,
  history,
  fallbackUpdatedAt,
}: {
  currentStatus: string;
  history?: OrderStatusEvent[];
  fallbackUpdatedAt?: string;
}) {
  const formattedStatus = currentStatus.replace(/_/g, " ");

  if (!history || history.length === 0) {
    return (
      <div className="space-y-0.5">
        <span className="inline-block rounded-[4px] bg-secondary px-2 py-0.5 text-[12px] font-semibold capitalize text-foreground">
          {formattedStatus}
        </span>
        {fallbackUpdatedAt && (
          <div className="text-[11px] text-muted-foreground">
            {formatOrderDateTime(fallbackUpdatedAt)}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <span className="inline-block rounded-[4px] bg-secondary px-2 py-0.5 text-[12px] font-semibold capitalize text-foreground">
        {formattedStatus}
      </span>
      <ul className="space-y-0.5 text-[11px] text-muted-foreground">
        {history.map((ev, idx) => (
          <li key={`${ev.status}-${ev.changedAt}-${idx}`}>
            <span className="capitalize font-medium text-foreground">
              {ev.status.replace(/_/g, " ")}
            </span>
            : {formatOrderDateTime(ev.changedAt)}
          </li>
        ))}
      </ul>
    </div>
  );
}
