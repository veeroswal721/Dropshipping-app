'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Trash2, 
  Edit, 
  Download,
  Phone,
  MapPin,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import CustomerDetailsModal from '@/components/CustomerDetailsModal';
import { generateInvoice } from '@/lib/generateInvoice';
import { exportToCSV } from '@/lib/exportData';
import { FileDown } from 'lucide-react';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [businessName, setBusinessName] = useState('My Dropshipping Store');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    product_name: '',
    total_amount: 0,
    advance_paid: 0,
    due_date: '',
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setCustomers(data);
    setLoading(false);
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        alert('You must be logged in to save customers.');
        setLoading(false);
        return;
      }

      const payload = {
        ...formData,
        user_id: user.id,
        status: formData.total_amount <= formData.advance_paid ? 'Paid' : 'Pending',
      };

      let result;
      if (editingCustomer) {
        result = await supabase.from('customers').update(payload).eq('id', editingCustomer.id);
      } else {
        result = await supabase.from('customers').insert([payload]);
      }

      if (result.error) {
        console.error('Error saving customer:', result.error);
        alert(`Error: ${result.error.message}`);
      } else {
        setIsModalOpen(false);
        setEditingCustomer(null);
        setFormData({ name: '', phone: '', address: '', product_name: '', total_amount: 0, advance_paid: 0, due_date: '' });
        await fetchCustomers();
        alert('Customer saved successfully!');
      }
    } catch (err: any) {
      console.error('Unexpected error:', err);
      alert('An unexpected error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      await supabase.from('customers').delete().eq('id', id);
      fetchCustomers();
    }
  };

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.product_name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || c.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Customers</h1>
          <p className="text-muted-foreground">Manage your orders and track payments.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => exportToCSV(customers, 'Customers_Data')}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border bg-card px-4 text-sm font-semibold text-muted-foreground hover:bg-accent transition-all"
          >
            <FileDown className="h-5 w-5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button 
            onClick={() => { setIsModalOpen(true); setEditingCustomer(null); }}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-90 active:scale-95"
          >
            <Plus className="h-5 w-5" />
            Add Customer
          </button>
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
            className="w-full rounded-xl border bg-card py-2.5 pl-10 pr-4 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 no-scrollbar">
          {['All', 'Pending', 'Paid', 'Overdue'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence>
          {filteredCustomers.map((customer) => (
            <motion.div
              key={customer.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="group relative flex flex-col rounded-2xl border bg-card p-5 shadow-sm transition-all hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-4">
                <span className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
                  customer.status === 'Paid' ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                  customer.status === 'Overdue' ? "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" :
                  "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                )}>
                  {customer.status === 'Paid' && <CheckCircle2 className="h-3 w-3" />}
                  {customer.status === 'Overdue' && <AlertCircle className="h-3 w-3" />}
                  {customer.status === 'Pending' && <Clock className="h-3 w-3" />}
                  {customer.status}
                </span>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditingCustomer(customer); setFormData(customer); setIsModalOpen(true); }} className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(customer.id)} className="p-2 rounded-lg hover:bg-rose-100 hover:text-rose-600 text-muted-foreground transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-bold group-hover:text-primary transition-colors">{customer.name}</h3>
                <p className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  {customer.product_name}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 pb-4 border-b">
                <div>
                  <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-widest">Total</p>
                  <p className="text-base font-bold">{formatCurrency(customer.total_amount)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-widest">Due</p>
                  <p className="text-base font-bold text-rose-500">{formatCurrency(customer.remaining_amount)}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{customer.phone || 'No phone'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" />
                  <span className="truncate">{customer.address || 'No address'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Due by {customer.due_date ? formatDate(customer.due_date) : 'Not set'}</span>
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <button 
                  onClick={() => generateInvoice(customer, businessName)}
                  className="flex-1 rounded-xl bg-secondary py-2.5 text-xs font-bold hover:bg-accent transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="h-3.5 w-3.5" />
                  Bill
                </button>
                <button 
                  onClick={() => setSelectedCustomer(customer)}
                  className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 text-xs font-bold hover:opacity-90 transition-colors"
                >
                  Details
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Customer Details Modal */}
      <AnimatePresence>
        {selectedCustomer && (
          <CustomerDetailsModal 
            customer={selectedCustomer}
            businessName={businessName}
            onClose={() => setSelectedCustomer(null)}
            onUpdate={() => {
              fetchCustomers();
              setSelectedCustomer(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.9 }}
              className="relative w-full max-w-lg rounded-2xl border bg-card p-6 shadow-xl"
            >
              <h2 className="text-2xl font-bold mb-6">{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</h2>
              <form onSubmit={handleSaveCustomer} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Name</label>
                    <input 
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="rounded-xl border bg-background px-4 py-2 outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Phone</label>
                    <input 
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="rounded-xl border bg-background px-4 py-2 outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Address</label>
                  <textarea 
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    className="rounded-xl border bg-background px-4 py-2 outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Product Name</label>
                  <input 
                    required
                    value={formData.product_name}
                    onChange={(e) => setFormData({...formData, product_name: e.target.value})}
                    className="rounded-xl border bg-background px-4 py-2 outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Total Amount</label>
                    <input 
                      type="number"
                      required
                      value={formData.total_amount}
                      onChange={(e) => setFormData({...formData, total_amount: Number(e.target.value)})}
                      className="rounded-xl border bg-background px-4 py-2 outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Advance Paid</label>
                    <input 
                      type="number"
                      value={formData.advance_paid}
                      onChange={(e) => setFormData({...formData, advance_paid: Number(e.target.value)})}
                      className="rounded-xl border bg-background px-4 py-2 outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Payment Due Date</label>
                  <input 
                    type="date"
                    required
                    value={formData.due_date}
                    onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                    className="rounded-xl border bg-background px-4 py-2 outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 rounded-xl border py-2.5 font-bold hover:bg-accent transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 font-bold hover:opacity-90 transition-opacity"
                  >
                    {editingCustomer ? 'Update' : 'Save Customer'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

