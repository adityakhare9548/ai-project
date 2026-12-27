import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  BrainCircuit,
  Clock,
  Database,
  Download,
  IndianRupee,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, PEAK_HOURS_DATA, REVENUE_DATA } from '../data/seed';
import { FoodCategory } from '../types';
import { GlassCard } from '../components/ui/GlassCard';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { DatasetManagement } from '../components/admin/DatasetManagement';
import { useMlLivePrediction } from '../hooks/useMlLivePrediction';

export const AdminDashboardPage: React.FC = () => {
  const {
    orders,
    counters,
    menu,
    staff,
    students,
    updateItemStock,
    addMenuItem,
    deleteMenuItem,
    addStaffMember,
    removeStaffMember,
    toggleStaffStatus,
    showToast,
  } = useStore();

  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'Completed' && o.status !== 'Rejected'
  ).length;
  const openCountersCount = Math.max(1, counters.filter((c) => c.status !== 'Paused').length);
  const mlLive = useMlLivePrediction({
    peopleInQueue: activeOrdersCount,
    countersOpen: openCountersCount,
  });

  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [tab, setTab] = useState<'overview' | 'ml' | 'inventory' | 'people' | 'reports'>('overview');
  const [failedDishImages, setFailedDishImages] = useState<Record<string, boolean>>({});

  // New dish form
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<FoodCategory>('Fast Food');
  const [newPrice, setNewPrice] = useState(90);
  const [newPrep, setNewPrep] = useState(8);

  // New staff form
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('Counter Staff');

  const chartData = REVENUE_DATA[period];
  const periodRevenue = useMemo(
    () => chartData.reduce((acc, d) => acc + d.revenue, 0),
    [chartData]
  );
  const periodOrders = useMemo(
    () => chartData.reduce((acc, d) => acc + d.orders, 0) + orders.length,
    [chartData, orders.length]
  );
  const avgWait = useMemo(() => {
    const sum = chartData.reduce((acc, d) => acc + d.avgWait, 0);
    return Math.round((sum / chartData.length) * 10) / 10;
  }, [chartData]);

  const popularDishes = useMemo(
    () => [...menu].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 6),
    [menu]
  );

  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addMenuItem({
      name: newName.trim(),
      description: 'Freshly introduced campus canteen special.',
      category: newCat,
      price: Number(newPrice) || 80,
      prepTime: Number(newPrep) || 8,
      isVeg: true,
      available: true,
      stock: 30,
      tags: ['New'],
      accentColor: '#FF7138',
      image:
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
    });
    setNewName('');
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim()) return;
    addStaffMember({
      name: staffName.trim(),
      roleTitle: staffRole,
      counterId: 'c1',
      shift: '09:00 – 17:00',
      status: 'On Duty',
    });
    setStaffName('');
  };

  const downloadMenuTemplate = () => {
    const template =
      'name,category,price,prepTime,isVeg,stock,description,image\n' +
      'Cheese Masala Dosa,South Indian,95,9,true,30,"Crispy dosa filled with spiced potato and melted cheese",https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80\n' +
      'Chicken Roll,Snacks,115,8,false,25,"Grilled chicken wrapped in flaky paratha with mint chutney",https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=900&q=80\n';
    const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'queuebit-menu-template.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Template downloaded! Open it in Orange or Excel.', 'info');
  };

  const parseCsvLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '').replace(/\r/g, '');
      const lines = text.split('\n').filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        showToast('CSV file looks empty. Add at least one dish row.', 'warning');
        return;
      }
      const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
      const col = (name: string) => headers.indexOf(name.toLowerCase());
      const nameIdx = col('name');
      if (nameIdx === -1) {
        showToast('Missing "name" column in CSV. Download the template first.', 'warning');
        return;
      }
      let added = 0;
      for (let i = 1; i < lines.length; i++) {
        const vals = parseCsvLine(lines[i]);
        const name = vals[nameIdx]?.trim();
        if (!name) continue;
        const rawCat = vals[col('category')] || 'Snacks';
        const validCat = (CATEGORIES.find((c) => c.toLowerCase() === rawCat.toLowerCase()) ||
          'Snacks') as FoodCategory;
        const price = Math.max(10, Number(vals[col('price')]) || 70);
        const prepTime = Math.max(1, Number(vals[col('preptime')]) || 8);
        const isVegRaw = String(vals[col('isveg')] ?? 'true').toLowerCase();
        const isVeg = !['false', '0', 'no', 'non-veg', 'nonveg'].includes(isVegRaw);
        const stock = Math.max(0, Number(vals[col('stock')]) || 25);
        const description =
          vals[col('description')] || 'Imported from Orange / CSV menu database.';
        const image =
          vals[col('image')] ||
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80';

        addMenuItem({
          name,
          description,
          category: validCat,
          price,
          prepTime,
          isVeg,
          available: stock > 0,
          stock,
          tags: ['CSV Import'],
          accentColor: isVeg ? '#FF7138' : '#9166FF',
          image,
        });
        added++;
      }
      showToast(`Imported ${added} dish(es) from ${file.name}!`, 'success');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const exportCSV = () => {
    const header = 'Token,Student,StudentID,Status,Total(INR),Payment,CreatedAt\n';
    const rows = orders
      .map(
        (o) =>
          `${o.tokenNumber},"${o.studentName}",${o.studentId},"${o.status}",${o.total.toFixed(
            2
          )},"${o.paymentMethod}",${o.createdAt}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `queuebit-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Orders report exported as CSV!', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-accent uppercase tracking-[0.18em] text-[#35D8FF]">
            Operations Overview
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-white mt-1">
            Admin Analytics
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Revenue analytics, peak-hour load, inventory control, staff roster, and student reports.
          </p>
        </div>

        {/* Period Switch */}
        <div className="inline-flex p-1 rounded-xl glass border border-white/10">
          {(['daily', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-accent font-semibold capitalize transition-all ${
                period === p ? 'bg-[#9166FF] text-white shadow-glow-purple' : 'text-slate-400 hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: `${period[0].toUpperCase() + period.slice(1)} Revenue`,
            value: periodRevenue,
            prefix: '₹',
            icon: IndianRupee,
            color: '#FF7138',
          },
          {
            label: 'Total Orders',
            value: periodOrders,
            icon: ShoppingBag,
            color: '#9166FF',
          },
          {
            label: 'Active Students',
            value: 842 + students.length,
            icon: Users,
            color: '#35D8FF',
          },
          {
            label: 'Avg Wait Time',
            value: avgWait,
            decimals: 1,
            suffix: ' min',
            icon: Clock,
            color: '#22C55E',
          },
        ].map((kpi) => (
          <GlassCard key={kpi.label} neon className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400">{kpi.label}</span>
              <kpi.icon className="w-4 h-4" style={{ color: kpi.color }} />
            </div>
            <div className="font-display font-bold text-2xl sm:text-3xl text-white">
              <AnimatedCounter
                value={kpi.value}
                prefix={kpi.prefix}
                suffix={kpi.suffix}
                decimals={kpi.decimals}
              />
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Analytics Overview', icon: BarChart3 },
          { id: 'ml', label: 'Dataset Management', icon: Database },
          { id: 'inventory', label: 'Menu & Inventory', icon: Package },
          { id: 'people', label: 'Staff & Students', icon: Users },
          { id: 'reports', label: 'Order Reports', icon: Download },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-accent font-semibold border transition-all ${
              tab === t.id
                ? 'bg-gradient-to-r from-[#FF7138] to-[#FF8A4C] border-transparent text-white shadow-glow-orange'
                : 'glass border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {/* ML Model Quick Status Card */}
          <GlassCard className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#35D8FF]/25">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#9166FF]/15 border border-[#9166FF]/40 flex items-center justify-center shrink-0">
                <BrainCircuit className="w-5 h-5 text-[#9166FF]" />
              </div>
              <div>
                <div className="font-display font-bold text-base text-white">
                  {mlLive.trained
                    ? `AI Model Active • MAE ${mlLive.modelStatus?.metrics?.mae ?? '—'} min • R² ${
                        mlLive.modelStatus?.metrics?.r2 ?? '—'
                      }`
                    : mlLive.offline
                    ? 'Python ML Backend Offline'
                    : 'AI Model Not Trained Yet'}
                </div>
                <div className="text-xs text-slate-400">
                  {mlLive.trained
                    ? `${mlLive.modelStatus?.dataset_size ?? 0} dataset rows • ${
                        mlLive.modelStatus?.train_records ?? 0
                      } train rows • Live prediction: ${
                        mlLive.prediction?.estimated_wait_minutes ?? '—'
                      } min`
                    : 'Open Dataset Management to upload a CSV and train the Random Forest model.'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTab('ml')}
              className="px-4 py-2 rounded-xl bg-[#FF7138] hover:bg-[#ff814d] text-white text-xs font-accent font-semibold transition-colors self-start sm:self-center shrink-0"
            >
              Manage Dataset & ML →
            </button>
          </GlassCard>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Revenue Chart */}
            <GlassCard neon className="lg:col-span-8 p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display font-bold text-lg text-white">
                    Revenue Performance ({period})
                  </h2>
                  <p className="text-xs text-slate-400">Simulated campus sales trend in INR</p>
                </div>
              </div>
              <div className="h-[290px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF7138" stopOpacity={0.55} />
                        <stop offset="95%" stopColor="#FF7138" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        background: '#10121B',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#FF7138"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#revGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            {/* Peak Hours */}
            <GlassCard neon className="lg:col-span-4 p-6">
              <h2 className="font-display font-bold text-lg text-white mb-1">Peak Hours</h2>
              <p className="text-xs text-slate-400 mb-5">Canteen load capacity (%)</p>
              <div className="h-[290px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={PEAK_HOURS_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="hour" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        background: '#10121B',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="load" fill="#9166FF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>

          {/* Popular Dishes */}
          <GlassCard className="p-6">
            <h2 className="font-display font-bold text-lg text-white mb-4">Top Performing Dishes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {popularDishes.map((dish) => (
                <div
                  key={dish.id}
                  className="overflow-hidden rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#FF7138]/40 transition-colors flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-[#131622] overflow-hidden">
                    {!failedDishImages[dish.id] ? (
                      <img
                        src={dish.image}
                        alt={dish.name}
                        loading="lazy"
                        onError={() =>
                          setFailedDishImages((p) => ({ ...p, [dish.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-1">
                        <Package className="w-6 h-6 opacity-60" />
                        <span className="text-[11px]">{dish.name}</span>
                      </div>
                    )}
                    <span
                      className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-semibold backdrop-blur-md border ${
                        dish.isVeg
                          ? 'bg-emerald-950/75 border-emerald-500/50 text-emerald-300'
                          : 'bg-rose-950/75 border-rose-500/50 text-rose-300'
                      }`}
                    >
                      {dish.isVeg ? 'Veg' : 'Non-Veg'}
                    </span>
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-white truncate">{dish.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {dish.reviewCount > 0
                          ? `${dish.reviewCount} reviews • ★ ${dish.rating.toFixed(1)}`
                          : `${dish.category} • Stock: ${dish.stock}`}
                      </div>
                    </div>
                    <div className="font-display font-bold text-sm text-[#35D8FF] shrink-0">
                      ₹{dish.price}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* INVENTORY */}
      {tab === 'inventory' && (
        <div className="space-y-6">
          {/* Orange / Excel CSV Import */}
          <GlassCard neon className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-semibold text-base text-white">
                Import Menu Database (Orange Data Mining / CSV)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Download the template, edit in Orange or Excel, save as <code className="text-[#35D8FF]">.csv</code>, and upload here.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={downloadMenuTemplate}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-xs font-accent font-semibold text-slate-200 hover:border-white/30"
              >
                <Download className="w-3.5 h-3.5" /> Download Template
              </button>
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF7138] text-white text-xs font-accent font-semibold cursor-pointer hover:brightness-110">
                <Upload className="w-3.5 h-3.5" /> Upload CSV
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleCsvUpload}
                  className="hidden"
                />
              </label>
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <h3 className="font-display font-semibold text-base text-white mb-4">
              Add New Menu Item
            </h3>
            <form onSubmit={handleAddDish} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Dish name"
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
              />
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as FoodCategory)}
                className="px-3 py-2.5 rounded-xl bg-[#111420] border border-white/10 text-sm text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(Number(e.target.value))}
                placeholder="Price ₹"
                className="px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FF7138] text-white text-sm font-semibold hover:brightness-110"
              >
                <Plus className="w-4 h-4" /> Add Dish
              </button>
            </form>
          </GlassCard>

          <GlassCard className="p-5 overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[640px]">
              <thead className="text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-3 px-2">Dish</th>
                  <th className="py-3 px-2">Category</th>
                  <th className="py-3 px-2">Price</th>
                  <th className="py-3 px-2">Stock</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {menu.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-2 font-semibold text-white">{item.name}</td>
                    <td className="py-3 px-2 text-slate-400">{item.category}</td>
                    <td className="py-3 px-2 text-white">₹{item.price}</td>
                    <td className="py-3 px-2">
                      <input
                        type="number"
                        value={item.stock}
                        onChange={(e) => updateItemStock(item.id, Number(e.target.value))}
                        className="w-16 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-white"
                      />
                    </td>
                    <td className="py-3 px-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          item.available
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {item.available ? 'In Stock' : 'Out'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => deleteMenuItem(item.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400"
                        aria-label="Delete item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>
        </div>
      )}

      {/* STAFF & STUDENTS */}
      {tab === 'people' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-white">Staff Roster</h2>
            <form onSubmit={handleAddStaff} className="flex gap-2">
              <input
                type="text"
                required
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Staff name"
                className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white"
              />
              <input
                type="text"
                value={staffRole}
                onChange={(e) => setStaffRole(e.target.value)}
                placeholder="Role"
                className="w-32 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-[#9166FF] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" /> Add
              </button>
            </form>
            <div className="space-y-2.5">
              {staff.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{s.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {s.roleTitle} • {s.shift}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleStaffStatus(s.id)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                        s.status === 'On Duty'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : s.status === 'Break'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-600/30 text-slate-300'
                      }`}
                    >
                      {s.status}
                    </button>
                    <button
                      onClick={() => removeStaffMember(s.id)}
                      aria-label="Remove staff member"
                      className="p-1 text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-white">Top Campus Students</h2>
            <div className="space-y-2.5">
              {students.map((st) => (
                <div
                  key={st.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{st.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {st.studentId} • {st.department}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-[#35D8FF]">₹{st.totalSpent}</div>
                    <div className="text-[10px] text-slate-400">{st.totalOrders} orders</div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* DATASET MANAGEMENT & ML */}
      {tab === 'ml' && <DatasetManagement />}

      {/* REPORTS */}
      {tab === 'reports' && (
        <GlassCard className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-white">Order History Ledger</h2>
              <p className="text-xs text-slate-400">
                Complete list of local session orders ready for export.
              </p>
            </div>
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#35D8FF] text-[#08090F] text-xs font-accent font-bold hover:brightness-110"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[600px]">
              <thead className="text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-3 px-2">Token</th>
                  <th className="py-3 px-2">Student</th>
                  <th className="py-3 px-2">Items</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 px-2 font-display font-bold text-white">{o.tokenNumber}</td>
                    <td className="py-3 px-2 text-slate-300">{o.studentName}</td>
                    <td className="py-3 px-2 text-slate-400">
                      {o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </td>
                    <td className="py-3 px-2 text-[#35D8FF]">{o.status}</td>
                    <td className="py-3 px-2 text-right font-semibold text-white">
                      ₹{o.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
