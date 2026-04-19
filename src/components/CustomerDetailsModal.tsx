'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  X, 
  CheckCircle, 
  CreditCard, 
  History, 
  QrCode,
  ArrowRightCircle,
  IndianRupee
} from 'lucide-react';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function CustomerDetailsModal({ customer, onClose, onUpdate, businessName }: { 
  customer: any; 
  onClose: () => void;
  onUpdate: () => void;
  businessName: string;
}) {
  const [activeTab, setActiveTab] = useState<'details' | 'payments'>('details');
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const handleMarkAsPaid = async () => {
    setLoading(true);
    const { error } = await supabase
      .from('customers')
      .update({ 
        advance_paid: customer.total_amount, 
        status: 'Paid' 
      })
      .eq('id', customer.id);
    
    if (!error) onUpdate();
    setLoading(false);
  };

  const handlePartialPayment = async () => {
    if (paymentAmount <= 0) return;
    setLoading(true);
    
    const newAdvance = customer.advance_paid + paymentAmount;
    const newStatus = newAdvance >= customer.total_amount ? 'Paid' : 'Partial';

    const { error } = await supabase
      .from('customers')
      .update({ 
        advance_paid: newAdvance, 
        status: newStatus 
      })
      .eq('id', customer.id);
    
    if (!error) {
      setPaymentAmount(0);
      onUpdate();
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-2xl overflow-hidden rounded-3xl border bg-card shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b p-6">
          <div>
            <h2 className="text-2xl font-bold">{customer.name}</h2>
            <p className="text-sm text-muted-foreground">{customer.product_name}</p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-accent ring-1 ring-border">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <button 
            onClick={() => setActiveTab('details')}
            className={cn(
              "flex-1 px-6 py-4 text-sm font-bold transition-all",
              activeTab === 'details' ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:bg-accent/50"
            )}
          >
            Details
          </button>
          <button 
            onClick={() => setActiveTab('payments')}
            className={cn(
              "flex-1 px-6 py-4 text-sm font-bold transition-all",
              activeTab === 'payments' ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:bg-accent/50"
            )}
          >
            Payment History
          </button>
        </div>

        <div className="p-6 h-[400px] overflow-y-auto no-scrollbar">
          {activeTab === 'details' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border bg-muted/30 p-4">
                  <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest mb-1">Total Bill</p>
                  <p className="text-xl font-black">{formatCurrency(customer.total_amount)}</p>
                </div>
                <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-4 dark:border-rose-900/50 dark:bg-rose-900/10">
                  <p className="text-[10px] font-bold uppercase text-rose-500 tracking-widest mb-1">Due Balance</p>
                  <p className="text-xl font-black text-rose-600">{formatCurrency(customer.remaining_amount)}</p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase text-muted-foreground tracking-wider flex items-center gap-2">
                  <CreditCard className="w-4 h-4" /> Payment Actions
                </h3>
                
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button 
                    disabled={customer.status === 'Paid' || loading}
                    onClick={handleMarkAsPaid}
                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-4 text-white font-bold hover:shadow-lg hover:shadow-emerald-500/20 transition-all disabled:opacity-50"
                  >
                    <CheckCircle className="w-5 h-5" /> Mark as Fully Paid
                  </button>
                  <button 
                    onClick={() => setShowQR(!showQR)}
                    className="flex items-center justify-center gap-2 rounded-2xl border-2 border-primary py-4 px-6 text-primary font-bold hover:bg-primary/5 transition-all"
                  >
                    <QrCode className="w-5 h-5" /> {showQR ? 'Hide QR' : 'Show QR'}
                  </button>
                </div>

                <AnimatePresence>
                  {showQR && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="flex flex-col items-center gap-4 py-4 border rounded-2xl bg-accent/30"
                    >
                      <div className="p-4 bg-white rounded-xl shadow-inner">
                        <div className="w-48 h-48 bg-slate-100 flex items-center justify-center text-slate-400 border-2 border-dashed rounded-lg">
                          {/* Placeholder for QR Code */}
                          <QrCode className="w-12 h-12" />
                          <span className="text-[10px] absolute mt-20">Your UPI QR Here</span>
                        </div>
                      </div>
                      <p className="text-xs font-medium text-center px-8">
                        Scan the QR code to pay <b>{formatCurrency(customer.remaining_amount)}</b> for {customer.name}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-3 pt-2">
                  <p className="text-xs font-bold text-muted-foreground uppercase">Partial Payment</p>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input 
                        type="number"
                        placeholder="Enter amount"
                        value={paymentAmount || ''}
                        onChange={(e) => setPaymentAmount(Number(e.target.value))}
                        className="w-full rounded-xl border-2 bg-background py-2.5 pl-9 pr-4 outline-none focus:border-primary transition-all"
                      />
                    </div>
                    <button 
                      onClick={handlePartialPayment}
                      disabled={loading || paymentAmount <= 0}
                      className="px-6 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center py-10">
              <History className="w-12 h-12 text-muted-foreground mb-4 opacity-20" />
              <p className="text-muted-foreground font-medium">No detailed payment history yet.</p>
              <p className="text-xs text-muted-foreground mt-1">Check the summary above for advance vs remaining.</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

