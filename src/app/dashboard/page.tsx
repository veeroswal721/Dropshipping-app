'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Users, 
  Wallet, 
  Clock, 
  TrendingUp,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import StatsCard from '@/components/StatsCard';
import { cn, formatCurrency } from '@/lib/utils';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    pendingPayments: 0,
    receivedPayments: 0,
    overdueCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentCustomers, setRecentCustomers] = useState<any[]>([]);

  useEffect(() => {
    async function fetchStats() {
      const { data: customers } = await supabase
        .from('customers')
        .select('*');

      if (customers) {
        const pending = customers.reduce((acc, c) => acc + (c.status !== 'Paid' ? c.remaining_amount : 0), 0);
        const received = customers.reduce((acc, c) => acc + c.advance_paid, 0);
        const overdue = customers.filter(c => c.status === 'Overdue').length;

        setStats({
          totalCustomers: customers.length,
          pendingPayments: pending,
          receivedPayments: received,
          overdueCount: overdue,
        });

        setRecentCustomers(customers.slice(0, 5).sort((a, b) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ));
      }
      setLoading(false);
    }

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Business Overview</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening with your dropshipping store.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Customers"
          value={stats.totalCustomers}
          icon={Users}
          description="Total active customers"
        />
        <StatsCard
          title="Pending Payments"
          value={formatCurrency(stats.pendingPayments)}
          icon={Clock}
          description="Awaiting receipt"
          className="border-amber-200/50 dark:border-amber-900/50"
        />
        <StatsCard
          title="Received Payments"
          value={formatCurrency(stats.receivedPayments)}
          icon={Wallet}
          description="Total revenue collected"
          className="border-emerald-200/50 dark:border-emerald-900/50"
        />
        <StatsCard
          title="Overdue Payments"
          value={stats.overdueCount}
          icon={AlertCircle}
          description="Action required"
          trend={stats.overdueCount > 0 ? { value: stats.overdueCount, isPositive: false } : undefined}
          className={stats.overdueCount > 0 ? "border-rose-200/50 dark:border-rose-900/50 animate-pulse" : ""}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Recent Orders */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Recent Customers</h2>
            <Link href="/dashboard/customers" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="rounded-2xl border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/50 text-muted-foreground font-medium">
                  <tr>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recentCustomers.length > 0 ? recentCustomers.map((customer, idx) => (
                    <motion.tr 
                      key={customer.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium">{customer.name}</td>
                      <td className="px-6 py-4 text-muted-foreground">{customer.product_name}</td>
                      <td className="px-6 py-4">{formatCurrency(customer.total_amount)}</td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium",
                          customer.status === 'Paid' ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                          customer.status === 'Overdue' ? "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" :
                          "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                        )}>
                          {customer.status}
                        </span>
                      </td>
                    </motion.tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                        No customers found. Start by adding one!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Quick Actions / Tips */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Quick Actions</h2>
          <div className="grid gap-3">
            <Link href="/dashboard/customers?add=true" className="flex items-center gap-3 p-4 rounded-2xl border bg-card hover:bg-accent transition-all group">
              <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm">Add New Order</p>
                <p className="text-xs text-muted-foreground">Register a new customer sale</p>
              </div>
            </Link>
            <div className="p-4 rounded-2xl border bg-card space-y-3">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-primary" />
                Business Tip
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Always collect at least 30% advance for dropshipping to cover shipping costs. It reduces return risks significantly!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
