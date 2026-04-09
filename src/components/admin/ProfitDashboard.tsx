import { useState, useMemo } from "react";
import { DollarSign, TrendingUp, BarChart3, RotateCcw, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Order } from "@/hooks/useOrders";

type TimeFilter = "today" | "week" | "month" | "year" | "all";

const ProfitDashboard = ({ orders }: { orders: Order[] }) => {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");

  const filteredOrders = useMemo(() => {
    const now = new Date();
    return orders.filter((o) => {
      if (o.status === "cancelled") return false;
      const d = new Date(o.created_at);
      switch (timeFilter) {
        case "today":
          return d.toDateString() === now.toDateString();
        case "week": {
          const weekAgo = new Date(now);
          weekAgo.setDate(weekAgo.getDate() - 7);
          return d >= weekAgo;
        }
        case "month": {
          const monthAgo = new Date(now);
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          return d >= monthAgo;
        }
        case "year": {
          const yearAgo = new Date(now);
          yearAgo.setFullYear(yearAgo.getFullYear() - 1);
          return d >= yearAgo;
        }
        default:
          return true;
      }
    });
  }, [orders, timeFilter]);

  const totalRevenue = filteredOrders.reduce((s, o) => s + Number(o.total), 0);
  const totalOrders = filteredOrders.length;
  const deliveredOrders = filteredOrders.filter((o) => o.status === "delivered");
  const deliveredRevenue = deliveredOrders.reduce((s, o) => s + Number(o.total), 0);
  const pendingRevenue = totalRevenue - deliveredRevenue;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const filterLabels: Record<TimeFilter, string> = {
    today: "Today",
    week: "This Week",
    month: "This Month",
    year: "This Year",
    all: "All Time",
  };

  return (
    <div className="space-y-4">
      {/* Time Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <Calendar className="h-4 w-4 text-muted-foreground" />
        {(Object.keys(filterLabels) as TimeFilter[]).map((f) => (
          <Button
            key={f}
            size="sm"
            variant={timeFilter === f ? "default" : "outline"}
            onClick={() => setTimeFilter(f)}
            className="text-xs"
          >
            {filterLabels[f]}
          </Button>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover-lift">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">Total Revenue</span>
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-primary" />
              </div>
            </div>
            <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">{filterLabels[timeFilter]}</p>
          </CardContent>
        </Card>

        <Card className="hover-lift">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">Delivered Revenue</span>
              <div className="w-9 h-9 bg-green-500/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-green-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-green-600">${deliveredRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">{deliveredOrders.length} completed orders</p>
          </CardContent>
        </Card>

        <Card className="hover-lift">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">Pending Revenue</span>
              <div className="w-9 h-9 bg-warning/10 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-4 w-4 text-warning" />
              </div>
            </div>
            <div className="text-2xl font-bold text-warning">${pendingRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">{totalOrders - deliveredOrders.length} pending orders</p>
          </CardContent>
        </Card>

        <Card className="hover-lift">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">Avg Order Value</span>
              <div className="w-9 h-9 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-purple-600" />
              </div>
            </div>
            <div className="text-2xl font-bold">${avgOrderValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">{totalOrders} orders {filterLabels[timeFilter].toLowerCase()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Daily breakdown for current filter */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center justify-between">
            <span>Revenue Breakdown — {filterLabels[timeFilter]}</span>
            <Badge variant="outline" className="text-xs">{totalOrders} orders</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <p className="text-center text-muted-foreground py-6 text-sm">No orders for this period</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {filteredOrders.slice(0, 20).map((o) => (
                <div key={o.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                  <div>
                    <span className="font-mono text-xs">{o.order_number}</span>
                    <span className="text-muted-foreground ml-2 text-xs">{new Date(o.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] capitalize">{o.status}</Badge>
                    <span className="font-medium">${Number(o.total).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfitDashboard;
