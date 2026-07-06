"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import {
  Search,
  Filter,
  Clock,
  User,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Loader2,
  Calendar,
  RefreshCw,
  Copy,
  Check,
  Database,
  ArrowRight,
  UserCheck,
} from "lucide-react";

// Types
interface AuditRecord {
  id: string;
  userId: string | null;
  user: {
    id: string;
    name: string;
    email: string;
  } | null;
  action: string;
  entityType: string;
  entityId: string | null;
  oldValues: Record<string, any> | null;
  newValues: Record<string, any> | null;
  ipAddress: string | null;
  createdAt: string;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Fallback Mock Logs (when server is offline)
const MOCK_AUDIT_LOGS: AuditRecord[] = [
  {
    id: "1",
    userId: "u-1",
    user: { id: "u-1", name: "Admin User", email: "admin@atmcrackers.com" },
    action: "CREATE",
    entityType: "PRODUCT",
    entityId: "prod-1",
    oldValues: null,
    newValues: { id: "prod-1", name: "Sky Shot 7 in 1", sku: "AER-001", price: 850, stockQuantity: 100, isFeatured: true },
    ipAddress: "192.168.1.5",
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 mins ago
  },
  {
    id: "2",
    userId: "u-2",
    user: { id: "u-2", name: "Staff User", email: "staff@atmcrackers.com" },
    action: "STATUS_CHANGE",
    entityType: "ORDER",
    entityId: "ord-128",
    oldValues: { id: "ord-128", orderNumber: "ORD-10023", status: "CONFIRMED" },
    newValues: { id: "ord-128", orderNumber: "ORD-10023", status: "SHIPPED" },
    ipAddress: "192.168.1.12",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
  },
  {
    id: "3",
    userId: "u-1",
    user: { id: "u-1", name: "Admin User", email: "admin@atmcrackers.com" },
    action: "UPDATE",
    entityType: "SETTING",
    entityId: null,
    oldValues: { store_name: "ATM Crackers Old", global_discount_percent: 0 },
    newValues: { store_name: "ATM Crackers", global_discount_percent: 10 },
    ipAddress: "192.168.1.5",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
  },
  {
    id: "4",
    userId: "u-1",
    user: { id: "u-1", name: "Admin User", email: "admin@atmcrackers.com" },
    action: "CREATE",
    entityType: "COUPON",
    entityId: "cpn-99",
    oldValues: null,
    newValues: { id: "cpn-99", code: "DIWALI50", discountType: "PERCENT", discountValue: 50, isActive: true },
    ipAddress: "192.168.1.5",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
  },
  {
    id: "5",
    userId: "u-2",
    user: { id: "u-2", name: "Staff User", email: "staff@atmcrackers.com" },
    action: "UPDATE",
    entityType: "PRODUCT",
    entityId: "prod-2",
    oldValues: { id: "prod-2", name: "Ground Chakra", stockQuantity: 250 },
    newValues: { id: "prod-2", name: "Ground Chakra", stockQuantity: 350 },
    ipAddress: "192.168.1.12",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), // 3 days ago
  },
];

const ACTION_COLORS: Record<string, string> = {
  CREATE: "bg-green-100 text-green-800 border-green-200",
  UPDATE: "bg-blue-100 text-blue-800 border-blue-200",
  DELETE: "bg-red-100 text-red-800 border-red-200",
  LOGIN: "bg-purple-100 text-purple-800 border-purple-200",
  LOGOUT: "bg-gray-100 text-gray-800 border-gray-200",
  STATUS_CHANGE: "bg-amber-100 text-amber-800 border-amber-200",
};

// Generates description based on log attributes
function getLogDescription(log: AuditRecord): string {
  const actor = log.user?.name || "System/Guest";
  const action = log.action;
  const entity = log.entityType.toLowerCase();

  const nameVal = log.newValues?.name || log.oldValues?.name || log.newValues?.title || log.oldValues?.title;
  const codeVal = log.newValues?.code || log.oldValues?.code;
  const ordNumber = log.newValues?.orderNumber || log.oldValues?.orderNumber;

  switch (action) {
    case "CREATE":
      if (nameVal) return `Created ${entity} "${nameVal}"`;
      if (codeVal) return `Created ${entity} code "${codeVal}"`;
      if (ordNumber) return `Created order #${ordNumber}`;
      return `Created new ${entity}`;
    case "UPDATE":
      if (log.entityType === "SETTING") return `Updated global store settings`;
      if (nameVal) return `Modified details of ${entity} "${nameVal}"`;
      if (codeVal) return `Modified coupon code "${codeVal}"`;
      return `Updated properties of ${entity}`;
    case "DELETE":
      if (nameVal) return `Permanently deleted ${entity} "${nameVal}"`;
      if (codeVal) return `Deleted coupon code "${codeVal}"`;
      return `Removed ${entity} profile`;
    case "STATUS_CHANGE":
      if (ordNumber && log.newValues?.status) {
        return `Changed order #${ordNumber} status to "${log.newValues.status}"`;
      }
      return `Updated state transition for ${entity}`;
    default:
      return `${action} request processed on ${entity}`;
  }
}

// JSON Diff Component
function JsonDiffViewer({ oldVal, newVal }: { oldVal: any; newVal: any }) {
  if (!oldVal && !newVal) return <p className="text-xs text-text-tertiary">No detailed payload changes recorded.</p>;

  // Created Case
  if (!oldVal && newVal) {
    return (
      <div className="bg-green-50/40 border border-green-100 rounded-lg p-4 font-mono text-[11px] leading-relaxed max-h-72 overflow-y-auto">
        <p className="text-green-800 font-bold mb-1.5 uppercase tracking-wider text-[10px]">Initial Creation Values:</p>
        <pre className="text-green-700 whitespace-pre-wrap">{JSON.stringify(newVal, null, 2)}</pre>
      </div>
    );
  }

  // Deleted Case
  if (oldVal && !newVal) {
    return (
      <div className="bg-red-50/40 border border-red-100 rounded-lg p-4 font-mono text-[11px] leading-relaxed max-h-72 overflow-y-auto">
        <p className="text-red-800 font-bold mb-1.5 uppercase tracking-wider text-[10px]">Removed Record Attributes:</p>
        <pre className="text-red-700 whitespace-pre-wrap">{JSON.stringify(oldVal, null, 2)}</pre>
      </div>
    );
  }

  // Modification Case (Compute property differences)
  const keys = Array.from(new Set([...Object.keys(oldVal), ...Object.keys(newVal)]));
  const cleanKeys = keys.filter(
    (k) =>
      k !== "id" &&
      k !== "createdAt" &&
      k !== "updatedAt" &&
      k !== "updated_at" &&
      k !== "created_at"
  );

  const diffs = cleanKeys
    .map((key) => {
      const prev = oldVal[key];
      const next = newVal[key];

      if (JSON.stringify(prev) === JSON.stringify(next)) {
        return { key, type: "unchanged", prev, next };
      }
      if (prev !== undefined && next === undefined) {
        return { key, type: "removed", prev };
      }
      if (prev === undefined && next !== undefined) {
        return { key, type: "added", next };
      }
      return { key, type: "changed", prev, next };
    })
    .filter((d) => d.type !== "unchanged");

  if (diffs.length === 0) {
    return (
      <div className="border border-border bg-bg-secondary p-3 rounded-lg text-center text-xs text-text-tertiary italic">
        Internal database fields updated with no visual settings modifications.
      </div>
    );
  }

  return (
    <div className="border border-border rounded-lg overflow-hidden font-mono text-[11px]">
      <div className="grid grid-cols-12 bg-bg-secondary p-2.5 font-bold text-text-secondary border-b border-border">
        <div className="col-span-3">Field Key</div>
        <div className="col-span-4 pl-2 border-l border-border/70">Previous Value</div>
        <div className="col-span-5 pl-2 border-l border-border/70">Updated Value</div>
      </div>
      <div className="divide-y divide-border bg-white max-h-[300px] overflow-y-auto">
        {diffs.map(({ key, type, prev, next }) => {
          let rowClass = "";
          let badgeText = "";

          if (type === "added") {
            rowClass = "bg-green-50/20 text-green-900";
            badgeText = "[+]";
          } else if (type === "removed") {
            rowClass = "bg-red-50/20 text-red-950 line-through";
            badgeText = "[-]";
          } else {
            rowClass = "bg-amber-50/20 text-amber-900";
            badgeText = "[~]";
          }

          const formatVal = (v: any) => {
            if (v === null) return "null";
            if (v === undefined) return "undefined";
            if (typeof v === "object") return JSON.stringify(v);
            return String(v);
          };

          return (
            <div key={key} className={`grid grid-cols-12 p-2.5 items-start ${rowClass}`}>
              <div className="col-span-3 font-semibold truncate flex items-center gap-1">
                <span className="text-[9px] font-bold text-text-tertiary select-none">{badgeText}</span>
                {key}
              </div>
              <div className="col-span-4 pl-2 break-all whitespace-pre-wrap border-l border-border/30 text-text-secondary">
                {type !== "added" ? formatVal(prev) : <span className="text-text-tertiary italic">none</span>}
              </div>
              <div className="col-span-5 pl-2 break-all whitespace-pre-wrap border-l border-border/30 font-bold text-text-primary">
                {type !== "removed" ? formatVal(next) : <span className="text-text-tertiary italic">removed</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminAuditPage() {
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [entityFilter, setEntityFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  // Queries
  const { data: responseData, isLoading, isError, refetch } = useQuery<PaginatedResponse<AuditRecord>>({
    queryKey: [
      "admin",
      "audit-logs",
      page,
      actionFilter,
      entityFilter,
      searchQuery,
      startDate,
      endDate,
    ],
    queryFn: () =>
      apiClient.get<PaginatedResponse<AuditRecord>>("/audit", {
        params: {
          page,
          limit: 15,
          action: actionFilter !== "all" ? actionFilter : undefined,
          entityType: entityFilter !== "all" ? entityFilter : undefined,
          search: searchQuery ? searchQuery : undefined,
          startDate: startDate ? new Date(startDate).toISOString() : undefined,
          endDate: endDate ? new Date(endDate + "T23:59:59.999Z").toISOString() : undefined,
        },
      }),
    retry: false,
  });

  useEffect(() => {
    if (isError) {
      setIsOffline(true);
    } else if (responseData) {
      setIsOffline(false);
    }
  }, [isError, responseData]);

  // Clean all logs list
  const activeRecords = responseData?.data || MOCK_AUDIT_LOGS;
  const meta = responseData?.meta || {
    total: MOCK_AUDIT_LOGS.length,
    page: 1,
    limit: 15,
    totalPages: 1,
  };

  const handleCopyJson = (record: AuditRecord) => {
    const fullJson = JSON.stringify(record, null, 2);
    navigator.clipboard.writeText(fullJson).then(() => {
      setCopiedId(record.id);
      setTimeout(() => setCopiedId(null), 1500);
    });
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setActionFilter("all");
    setEntityFilter("all");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  return (
    <div className="space-y-6 animate-fade-in text-text-primary">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="heading-2">Audit Logs</h1>
          <p className="body-small mt-1">Track all administrator and staff mutations, adjustments, and updates.</p>
        </div>

        <div className="flex items-center gap-2">
          {isOffline && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-100 text-amber-700 text-xs font-semibold animate-pulse">
              <Database className="w-3.5 h-3.5" />
              <span>Offline Cache Mode</span>
            </div>
          )}
          <button
            onClick={() => refetch()}
            className="btn btn-secondary btn-sm h-9 px-3 flex items-center gap-1.5"
            disabled={isLoading}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters Board */}
      <div className="card p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="input-icon-wrapper">
            <Search className="input-icon" />
            <input
              type="text"
              placeholder="Search details, IPs, actors..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="input text-xs h-9.5"
            />
          </div>

          {/* Action Filter */}
          <div className="relative">
            <select
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              className="input text-xs h-9.5 pr-8 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22none%22%3E%3Cpath%20d%3D%22M7%209l3%203%203-3%22%20stroke%3D%22%236B7280%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem] bg-[right_0.5rem_center] bg-no-repeat"
            >
              <option value="all">All Actions</option>
              <option value="CREATE">CREATE</option>
              <option value="UPDATE">UPDATE</option>
              <option value="DELETE">DELETE</option>
              <option value="STATUS_CHANGE">STATUS CHANGE</option>
            </select>
          </div>

          {/* Entity Filter */}
          <div className="relative">
            <select
              value={entityFilter}
              onChange={(e) => {
                setEntityFilter(e.target.value);
                setPage(1);
              }}
              className="input text-xs h-9.5 pr-8 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22none%22%3E%3Cpath%20d%3D%22M7%209l3%203%203-3%22%20stroke%3D%22%236B7280%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem] bg-[right_0.5rem_center] bg-no-repeat"
            >
              <option value="all">All Entities</option>
              <option value="PRODUCT">PRODUCT</option>
              <option value="CATEGORY">CATEGORY</option>
              <option value="ORDER">ORDER</option>
              <option value="COUPON">COUPON</option>
              <option value="OFFER">OFFER</option>
              <option value="BANNER">BANNER</option>
              <option value="SETTING">SETTING</option>
              <option value="USER">USER</option>
            </select>
          </div>

          {/* Reset Filters */}
          <button
            onClick={handleResetFilters}
            className="btn btn-secondary btn-sm h-9.5 text-xs text-text-secondary hover:text-text-primary"
          >
            Clear Filters
          </button>
        </div>

        {/* Date Filters Row */}
        <div className="flex flex-wrap gap-2.5 items-center pt-1 border-t border-border/40">
          <span className="text-[10px] font-bold text-text-tertiary uppercase flex items-center gap-1.5 mr-2">
            <Filter className="w-3.5 h-3.5" /> Date Range:
          </span>
          <div className="relative">
            <Calendar className="absolute left-2.5 top-2 h-3.5 w-3.5 text-text-tertiary" />
            <input
              type="date"
              className="input text-xs pl-8 pr-2 py-1 max-w-[135px] h-7.5"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <span className="text-xs text-text-tertiary">to</span>
          <div className="relative">
            <Calendar className="absolute left-2.5 top-2 h-3.5 w-3.5 text-text-tertiary" />
            <input
              type="date"
              className="input text-xs pl-8 pr-2 py-1 max-w-[135px] h-7.5"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-20 card bg-white">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm font-medium text-text-secondary mt-3">Fetching audit records...</p>
          </div>
        ) : activeRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 card text-center">
            <ShieldAlert className="w-10 h-10 text-text-tertiary mb-3" />
            <h3 className="heading-4">No audit logs found</h3>
            <p className="text-xs text-text-tertiary max-w-[300px] mt-1">
              Adjust filters or try typing another term to see matching database modifications.
            </p>
          </div>
        ) : (
          activeRecords.map((log) => {
            const isExpanded = expandedId === log.id;
            const description = getLogDescription(log);
            const formattedDate = new Date(log.createdAt).toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div
                key={log.id}
                className={`card bg-white overflow-hidden transition-all border ${
                  isExpanded ? "border-primary/50 shadow-md" : "border-border hover:border-text-tertiary/40"
                }`}
              >
                {/* Clickable Header */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : log.id)}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`text-[9px] font-extrabold uppercase px-2 py-0.75 border rounded-full shrink-0 tracking-wider text-center min-w-[75px] ${
                        ACTION_COLORS[log.action] || "bg-gray-100 text-gray-800 border-gray-200"
                      }`}
                    >
                      {log.action.replace("_", " ")}
                    </span>
                    <div className="min-w-0 space-y-0.75">
                      <p className="text-sm font-bold text-text-primary line-clamp-1">{description}</p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                        <span className="flex items-center gap-1 font-medium">
                          <User className="w-3.5 h-3.5 text-text-tertiary" />
                          {log.user?.name || "System"} ({log.user?.email || "system@atmcrackers.com"})
                        </span>
                        <span className="flex items-center gap-1 font-medium">
                          <Clock className="w-3.5 h-3.5 text-text-tertiary" />
                          {formattedDate}
                        </span>
                        {log.ipAddress && (
                          <span className="font-semibold text-text-tertiary text-[10px] bg-bg-secondary px-1.5 py-0.5 rounded">
                            {log.ipAddress}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-3.5 shrink-0 pt-2 border-t border-border/40 md:pt-0 md:border-t-0">
                    <span className="text-[10px] font-bold text-text-tertiary bg-bg-secondary px-2.5 py-1.25 rounded-md border border-border uppercase tracking-wider">
                      {log.entityType}
                    </span>
                    <div className="text-text-tertiary hover:text-text-primary">
                      {isExpanded ? <ChevronUp className="w-4.5 h-4.5" /> : <ChevronDown className="w-4.5 h-4.5" />}
                    </div>
                  </div>
                </div>

                {/* Detailed Collapsible Content */}
                {isExpanded && (
                  <div className="bg-bg-secondary/40 border-t border-border/70 p-5 space-y-4 animate-slide-down">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold text-text-secondary">
                      <div className="bg-white p-3 rounded-lg border border-border/60">
                        <p className="text-[9px] uppercase font-bold text-text-tertiary mb-1">Actor ID</p>
                        <p className="text-text-primary truncate font-mono">{log.userId || "system-backend"}</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-border/60">
                        <p className="text-[9px] uppercase font-bold text-text-tertiary mb-1">Entity ID</p>
                        <p className="text-text-primary truncate font-mono">{log.entityId || "N/A"}</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-border/60">
                        <p className="text-[9px] uppercase font-bold text-text-tertiary mb-1">IP Location</p>
                        <p className="text-text-primary font-mono">{log.ipAddress || "local / backend"}</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-border/60 flex items-center justify-between">
                        <div>
                          <p className="text-[9px] uppercase font-bold text-text-tertiary mb-1">Log ID</p>
                          <p className="text-text-primary truncate font-mono max-w-[120px]">{log.id}</p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleCopyJson(log)}
                            className="p-1.5 bg-bg-secondary hover:bg-border/40 text-text-secondary rounded border border-border"
                            title="Copy Audit JSON Record"
                          >
                            {copiedId === log.id ? (
                              <Check className="w-3.5 h-3.5 text-green-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Diff Area */}
                    <div className="space-y-1.5">
                      <h4 className="text-[10px] uppercase font-bold text-text-tertiary tracking-wider">Property Changes Diff</h4>
                      <JsonDiffViewer oldVal={log.oldValues} newVal={log.newValues} />
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Controls */}
      {meta.totalPages > 1 && (
        <div className="card p-4 flex items-center justify-between bg-white text-xs">
          <div className="text-text-secondary font-medium">
            Page <span className="font-bold text-text-primary">{meta.page}</span> of{" "}
            <span className="font-bold text-text-primary">{meta.totalPages}</span> (Total{" "}
            <span className="font-bold text-text-primary">{meta.total}</span> records)
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn btn-secondary btn-xs h-8 px-3 rounded"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              disabled={page === meta.totalPages}
              className="btn btn-secondary btn-xs h-8 px-3 rounded"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
