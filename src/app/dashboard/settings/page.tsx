'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Building2, 
  QrCode, 
  Bell, 
  Database, 
  Save, 
  Upload,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import StatsCard from '@/components/StatsCard';

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    business_name: 'My Dropshipping Store',
    qr_code_url: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (data) setProfile(data);
      }
    }
    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        ...profile,
        updated_at: new Date().toISOString(),
      });
      
      if (!error) {
        setMessage('Settings saved successfully!');
        setTimeout(() => setMessage(null), 3000);
      }
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your business profile and app preferences.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Business Settings */}
        <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" /> Business Configuration
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-muted-foreground uppercase">Business Name</label>
              <input 
                value={profile.business_name}
                onChange={(e) => setProfile({...profile, business_name: e.target.value})}
                className="rounded-xl border bg-background px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Ex: Singh Dropshipping"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-muted-foreground uppercase">UPI QR Code URL (or ID)</label>
              <input 
                value={profile.qr_code_url}
                onChange={(e) => setProfile({...profile, qr_code_url: e.target.value})}
                className="rounded-xl border bg-background px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="UPI ID or image URL"
              />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4 opacity-75">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" /> Notifications
          </h2>
          <div className="flex items-center justify-between p-4 rounded-xl bg-accent/30 border">
            <div>
              <p className="font-semibold text-sm">Payment Due Reminders</p>
              <p className="text-xs text-muted-foreground">Notify me when a payment becomes overdue</p>
            </div>
            <div className="h-6 w-11 rounded-full bg-primary relative cursor-not-allowed">
              <div className="absolute right-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-all shadow-sm" />
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Database className="w-5 h-5 text-primary" /> Backup & Security
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" className="flex items-center gap-3 p-4 rounded-xl border bg-background hover:bg-accent transition-all text-left">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <div>
                <p className="text-sm font-semibold">Security Check</p>
                <p className="text-xs text-muted-foreground">Ensure your data is safe</p>
              </div>
            </button>
            <button type="button" className="flex items-center gap-3 p-4 rounded-xl border bg-background hover:bg-accent transition-all text-left">
              <Smartphone className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm font-semibold">PWA Installation</p>
                <p className="text-xs text-muted-foreground">Install app on your phone</p>
              </div>
            </button>
          </div>
        </div>

        {message && (
          <div className="p-3 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-xl text-sm font-bold text-center">
            {message}
          </div>
        )}

        <button 
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
        >
          <Save className="w-5 h-5" />
          {loading ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
