"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Card } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
const COLORS = ["#4f46e5", "#818cf8", "#a5b4fc", "#c7d2fe"];

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [topVendors, setTopVendors] = useState<any[]>([]);
  const [cashOutflow, setCashOutflow] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, trendsRes, vendorsRes, cashRes] = await Promise.all([
          axios.get(`${API_BASE}/stats`),
          axios.get(`${API_BASE}/invoice-trends`),
          axios.get(`${API_BASE}/vendors/top10`),
          axios.get(`${API_BASE}/cash-outflow`),
        ]);
        setStats(statsRes.data);
        setTrends(trendsRes.data);
        setTopVendors(vendorsRes.data);
        setCashOutflow(cashRes.data);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return <p className="p-8 text-center">Loading dashboard...</p>;

  return (
    <div className="space-y-8">
      {/* Overview Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-5 border rounded-lg shadow-sm bg-white">
          <h3 className="text-sm font-medium text-gray-500">Total Spend</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            €{stats?.totalSpend?.toLocaleString()}
          </p>
          <p className="text-xs text-gray-400 mt-1">YTD</p>
        </Card>
        <Card className="p-5 border rounded-lg shadow-sm bg-white">
          <h3 className="text-sm font-medium text-gray-500">
            Total Invoices Processed
          </h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {stats?.totalInvoices}
          </p>
          <p className="text-xs text-gray-400 mt-1">+4.3% from last month</p>
        </Card>
        <Card className="p-5 border rounded-lg shadow-sm bg-white">
          <h3 className="text-sm font-medium text-gray-500">
            Documents Uploaded
          </h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {stats?.docsUploaded}
          </p>
          <p className="text-xs text-gray-400 mt-1">+5.6% from last month</p>
        </Card>
        <Card className="p-5 border rounded-lg shadow-sm bg-white">
          <h3 className="text-sm font-medium text-gray-500">
            Average Invoice Value
          </h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            €{stats?.avgInvoiceValue?.toFixed(2)}
          </p>
          <p className="text-xs text-gray-400 mt-1">+3.2% from last month</p>
        </Card>
      </div>

      {/* Charts Row 1: Invoice Trends + Top Vendors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 border rounded-lg shadow-sm bg-white">
          <h3 className="text-lg font-semibold mb-2">
            Invoice Volume + Value Trend
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            Invoice count and total spend over 12 months.
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="invoice_count"
                stroke="#4f46e5"
                name="Invoices"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="total_spend"
                stroke="#818cf8"
                name="Spend (€)"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6 border rounded-lg shadow-sm bg-white">
          <h3 className="text-lg font-semibold mb-2">Spend by Vendor (Top 10)</h3>
          <p className="text-sm text-gray-500 mb-4">
            Vendors by spend and percentage contribution.
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart layout="vertical" data={topVendors}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="vendor" type="category" width={100} />
              <Tooltip />
              <Bar dataKey="spend" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Charts Row 2: Spend by Category + Cash Outflow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 border rounded-lg shadow-sm bg-white">
          <h3 className="text-lg font-semibold mb-2">Spend by Category</h3>
          <p className="text-sm text-gray-500 mb-4">
            Distribution of spend across categories.
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                dataKey="value"
                data={[
                  { name: "Operations", value: 1000 },
                  { name: "Marketing", value: 7250 },
                  { name: "Facilities", value: 1000 },
                ]}
                outerRadius={100}
                fill="#8884d8"
                label
              >
                {COLORS.map((color, index) => (
                  <Cell key={`cell-${index}`} fill={color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6 border rounded-lg shadow-sm bg-white">
          <h3 className="text-lg font-semibold mb-2">Cash Outflow Forecast</h3>
          <p className="text-sm text-gray-500 mb-4">
            Expected payment obligations grouped by date range.
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={cashOutflow}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="due_month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total_outflow" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}