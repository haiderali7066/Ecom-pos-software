"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  ShoppingCart,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Plus,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardStats {
  totalSales: number | null;
  totalOrders: number | null;
  totalProfit: number | null;
  pendingOrders: number | null;
  lowStockProducts: Array<{ name: string; stock: number; threshold: number }>;
  monthlyData: Array<{ month: string; sales: number; profit: number }>;
  dailyData: Array<{ date: string; sales: number; profit: number }>;
  gstCollected: number | null;
  gstLiability: number | null;
  posRevenue: number | null;
  onlineRevenue: number | null;
  pendingPayments: number | null;
  fbrStatus: string | null;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/admin/dashboard");
        if (res.ok) {
          const data = await res.json();
          setStats(data.stats);
        }
      } catch (err) {
        console.error("Dashboard fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  /** ✅ null-safe number formatter */
  const money = (v?: number | null) => `Rs. ${Number(v ?? 0).toLocaleString()}`;

  /** ✅ guaranteed-safe stats object */
  const s = {
    totalSales: stats?.totalSales ?? 0,
    totalOrders: stats?.totalOrders ?? 0,
    totalProfit: stats?.totalProfit ?? 0,
    pendingOrders: stats?.pendingOrders ?? 0,
    lowStockProducts: stats?.lowStockProducts ?? [],
    monthlyData: stats?.monthlyData ?? [],
    dailyData: stats?.dailyData ?? [],
    gstCollected: stats?.gstCollected ?? 0,
    gstLiability: stats?.gstLiability ?? 0,
    posRevenue: stats?.posRevenue ?? 0,
    onlineRevenue: stats?.onlineRevenue ?? 0,
    pendingPayments: stats?.pendingPayments ?? 0,
    fbrStatus: stats?.fbrStatus ?? "unknown",
  };

  if (isLoading) {
    return (
      <div className="text-center py-12 text-gray-600">Loading dashboard…</div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome back! Here’s your store overview.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 shadow-md">
          <p className="text-sm text-gray-600">Total Sales</p>
          <p className="text-3xl font-bold">{money(s.totalSales)}</p>
        </Card>

        <Card className="p-6 shadow-md">
          <p className="text-sm text-gray-600">Total Orders</p>
          <p className="text-3xl font-bold">{s.totalOrders}</p>
        </Card>

        <Card className="p-6 shadow-md">
          <p className="text-sm text-gray-600">Total Profit</p>
          <p className="text-3xl font-bold">{money(s.totalProfit)}</p>
        </Card>

        <Card className="p-6 shadow-md">
          <p className="text-sm text-gray-600">Pending Orders</p>
          <p className="text-3xl font-bold">{s.pendingOrders}</p>
        </Card>

        <Card className="p-6 shadow-md">
          <p className="text-sm text-gray-600">GST Collected</p>
          <p className="text-3xl font-bold">{money(s.gstCollected)}</p>
        </Card>

        <Card className="p-6 shadow-md">
          <p className="text-sm text-gray-600">Low Stock Items</p>
          <p className="text-3xl font-bold">{s.lowStockProducts.length}</p>
        </Card>

        <Card className="p-6 shadow-md">
          <p className="text-sm text-gray-600">POS Revenue</p>
          <p className="text-3xl font-bold">{money(s.posRevenue)}</p>
        </Card>

        <Card className="p-6 shadow-md">
          <p className="text-sm text-gray-600">Online Revenue</p>
          <p className="text-3xl font-bold">{money(s.onlineRevenue)}</p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 shadow-md">
          <h2 className="font-bold mb-4">Monthly Sales</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={s.monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line dataKey="sales" stroke="#16a34a" strokeWidth={2} />
              <Line dataKey="profit" stroke="#0ea5e9" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6 shadow-md">
          <h2 className="font-bold mb-4">Revenue Breakdown</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: "POS", value: s.posRevenue },
                  { name: "Online", value: s.onlineRevenue },
                ]}
                dataKey="value"
                outerRadius={80}
                label={({ name, value }) =>
                  `${name}: Rs. ${Number(value).toLocaleString()}`
                }
              >
                <Cell fill="#16a34a" />
                <Cell fill="#0ea5e9" />
              </Pie>
              <Tooltip formatter={(v) => `Rs. ${Number(v).toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="p-6 shadow-md">
        <h2 className="font-bold mb-4">Quick Actions</h2>
        <div className="space-y-2">
          <Button className="w-full justify-start">
            <Plus className="mr-2 h-4 w-4" /> Add Product
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <Zap className="mr-2 h-4 w-4" /> Process Refund
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <ShoppingCart className="mr-2 h-4 w-4" /> POS Billing
          </Button>
        </div>
      </Card>
    </div>
  );
}
