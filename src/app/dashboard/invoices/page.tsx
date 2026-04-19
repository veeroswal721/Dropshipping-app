'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Receipt, 
  Search, 
  Download, 
  Filter,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { generateInvoice } from '@/lib/generateInvoice';

export default function InvoicesPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | 'Paid' | 'Pending' | 'Overdue'>('All');
  const [businessName, setBusinessName] = useState('My Dropshipping Store');

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (data) setCustomers(data);
    }
    setLoading(false);
  };

  const filteredInvoices = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.product_name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || c.status === filter;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
          <p className="text-muted-foreground">Download and manage bills for your clients.</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search by name or product..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border bg-card py-3 pl-10 pr-4 outline-none focus:ring-4 focus:ring-primary/10 transition-all"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 no-scrollbar">
          {(['All', 'Paid', 'Pending', 'Overdue'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                filter === f 
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                  : "bg-muted text-muted-foreground hover:bg-accent"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="border-b bg-muted/50 text-muted-foreground font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5">Customer</th>
                <th className="px-6 py-5">Product</th>
                <th className="px-6 py-5">Due Date</th>
                <th className="px-6 py-5 text-right">Amount</th>
                <th className="px-6 py-5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredInvoices.length > 0 ? filteredInvoices.map((invoice, idx) => (
                <motion.tr 
                  key={invoice.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="hover:bg-muted/30 transition-colors group"
                >
                  <td className="px-6 py-5 uppercase">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black ${
                      invoice.status === 'Paid' ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                      invoice.status === 'Overdue' ? "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" :
                      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                    }`}>
                      {invoice.status === 'Paid' ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <p className="font-bold text-base text-foreground group-hover:text-primary transition-colors">{invoice.name}</p>
                    <p className="text-xs text-muted-foreground">{invoice.phone || 'No phone'}</p>
                  </td>
                  <td className="px-6 py-5 font-medium text-muted-foreground">{invoice.product_name}</td>
                  <td className="px-6 py-5 text-muted-foreground">{formatDate(invoice.due_date)}</td>
                  <td className="px-6 py-5 text-right">
                    <p className="font-black text-base">{formatCurrency(invoice.total_amount)}</p>
                    {invoice.remaining_amount > 0 && (
                      <p className="text-[10px] text-rose-500 font-bold uppercase">Due: {formatCurrency(invoice.remaining_amount)}</p>
                    )}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex justify-center">
                      <button 
                        onClick={() => generateInvoice(invoice, businessName)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all shadow-sm"
                        title="Download Invoice"
                      >
                        <Download className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              )) : (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center">
                      <div className="h-16 w-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
                        <FileText className="h-8 w-8 text-muted-foreground opacity-20" />
                      </div>
                      <p className="text-muted-foreground font-bold">No invoices found.</p>
                      <p className="text-xs text-muted-foreground mt-1">Try searching for a different name or status.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
