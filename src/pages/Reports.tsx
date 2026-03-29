import React, { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth';
import { api } from '../api';
import { useTeamStore } from '../store/teamStore';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, subDays, startOfDay, endOfDay, differenceInDays, startOfYear, eachDayOfInterval } from 'date-fns';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Download, Calendar, Filter, FileText, User } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import clsx from 'clsx';
import { useDialog } from '../components/DialogProvider';

export default function Reports() {
  const { user } = useAuth();
  const workspaceColor = 'brand';
  const reportRef = useRef<HTMLDivElement>(null);
  const [dateRange, setDateRange] = useState({
    start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    end: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
  });
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [selectedProjectIds, setSelectedProjectIds] = useState<Set<number>>(new Set());
  const [chartView, setChartView] = useState<'day' | 'week' | 'month' | 'year'>('day');
  const [isExporting, setIsExporting] = useState(false);

  const { data: clients = [] } = useQuery({ queryKey: ['clients'], queryFn: api.getClients });
  const { data: reportData, isLoading } = useQuery({
    queryKey: ['reports', dateRange, selectedClientId],
    queryFn: () => api.getReportSummary(dateRange.start, dateRange.end, selectedClientId || undefined),
  });

  // Initialize selected projects when data loads
  React.useEffect(() => {
    if (reportData?.projectBreakdown) {
      setSelectedProjectIds(new Set(reportData.projectBreakdown.map((p: any) => p.project_id)));
    }
  }, [reportData]);

  const COLORS = ['#0ea5e9', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const toggleProjectSelection = (id: number) => {
    const newSelection = new Set(selectedProjectIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedProjectIds(newSelection);
  };

  const toggleAllProjects = () => {
    if (!reportData) return;
    if (selectedProjectIds.size === reportData.projectBreakdown.length) {
      setSelectedProjectIds(new Set());
    } else {
      setSelectedProjectIds(new Set(reportData.projectBreakdown.map((p: any) => p.project_id)));
    }
  };

  const exportToCSV = () => {
    if (!reportData) return;
    const filteredBreakdown = reportData.projectBreakdown.filter((p: any) => selectedProjectIds.has(p.project_id));
    const headers = ['Project', 'Client', 'Status', 'Minutes', 'Earnings (€)'];
    const rows = filteredBreakdown.map((p: any) => [
      p.name, 
      p.client_name, 
      p.status, 
      p.minutes, 
      p.billing_type === 'fixed' 
        ? `${p.earnings?.toFixed(2) || '0.00'} (Fixed Prize)` 
        : p.earnings?.toFixed(2) || '0.00'
    ]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `report_${dateRange.start}_to_${dateRange.end}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const { showAlert, showSuccess } = useDialog();

  const exportToPDF = async () => {
    if (!reportData || !user) return;
    
    try {
      setIsExporting(true);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();

      // Logo
      try {
        const response = await fetch('/images/logo.svg');
        const svgText = await response.text();
        
        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 270;
        
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgText)))}`;
        
        await new Promise((resolve, reject) => {
          img.onload = () => {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(null);
          };
          img.onerror = reject;
        });
        
        const pngData = canvas.toDataURL('image/png');
        
        const maxWidth = 35;
        const maxHeight = 31;
        pdf.addImage(pngData, 'PNG', 14, 5, maxWidth, maxHeight);
        
      } catch (e) {
        console.error('Logo load failed:', e);
        pdf.setFontSize(20);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(14, 165, 233); // Updated to brand accent
        pdf.text('ProjectTick', 14, 20);
      }

      // Company Details (Left Side)
      pdf.setFontSize(10);
      pdf.setTextColor(0);
      let y = 45;
      const leftX = 14;
      
      pdf.setFont('helvetica', 'bold');
      pdf.text('DODÁVATEĽ:', leftX, y);
      pdf.setFont('helvetica', 'normal');
      pdf.text(user.company_name || user.name, leftX, y + 5);
      if (user.address) pdf.text(user.address, leftX, y + 10);
      if (user.ico) pdf.text(`IČO: ${user.ico}`, leftX, y + 15);
      if (user.dic) pdf.text(`DIČ: ${user.dic}`, leftX, y + 20);
      if (user.name) pdf.text(`Report vystavil: ${user.name}`, leftX, y + 30);
      
      // Report Info (Right Side)
      const rightX = pageWidth - 14;
      pdf.setFont('helvetica', 'bold');
      pdf.text('PRACovNÝ REPORT:', rightX, y, { align: 'right' });
      pdf.setFont('helvetica', 'normal');
      
      pdf.text(`Obdobie: ${dateRange.start} - ${dateRange.end}`, rightX, y + 5, { align: 'right' });
      pdf.text(`Dátum exportu: ${format(new Date(), 'dd.MM.yyyy HH:mm')}`, rightX, y + 10, { align: 'right' });
      
      y += 35;

      // Summary Box
      pdf.setFillColor(240, 249, 255); // Very light brand bg
      pdf.rect(14, y, pageWidth - 28, 25, 'F');
      pdf.setDrawColor(14, 165, 233); // Brand border
      pdf.rect(14, y, pageWidth - 28, 25, 'S');
      
      const filteredBreakdown = reportData.projectBreakdown.filter((p: any) => selectedProjectIds.has(p.project_id));
      const totalMinutes = filteredBreakdown.reduce((acc: number, p: any) => acc + p.minutes, 0);
      const totalEarnings = filteredBreakdown.reduce((acc: number, p: any) => acc + (p.earnings || 0), 0);
      
      pdf.setFontSize(9);
      pdf.setTextColor(100);
      pdf.text('CELKOVÝ ČAS', 20, y + 10);
      pdf.text('CELKOVÝ ZÁROBOK', pageWidth / 2, y + 10);
      
      pdf.setFontSize(14);
      pdf.setTextColor(0);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`, 20, y + 18);
      pdf.text(`€${totalEarnings.toFixed(2)}`, pageWidth / 2, y + 18);
      
      y += 35;

      // Table
      const tableData = filteredBreakdown.map((p: any) => [
        p.name,
        p.client_name,
        p.status === 'active' ? 'Aktívny' : 'Archivovaný',
        `${Math.floor(p.minutes / 60)}h ${p.minutes % 60}m`,
        p.billing_type === 'fixed' 
          ? `€${p.earnings?.toFixed(2) || '0.00'} (Fix)`
          : `€${p.earnings?.toFixed(2) || '0.00'}`
      ]);

      autoTable(pdf, {
        startY: y,
        head: [['Projekt', 'Klient', 'Stav', 'Trvanie', 'Suma']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [14, 165, 233], textColor: 255 },
        styles: { fontSize: 9, cellPadding: 4 },
        columnStyles: {
          3: { halign: 'right' },
          4: { halign: 'right' }
        }
      });

      // Footer
      const pageCount = (pdf as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        const pageHeight = pdf.internal.pageSize.height;
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150);
        pdf.text(
          `Strana ${i} z ${pageCount} | Generované v ProjectTick. Copyright © 2026 renders s.r.o.`,
          pdf.internal.pageSize.width / 2,
          pageHeight - 10,
          { align: 'center' }
        );
      }

      pdf.save(`report_${dateRange.start}_to_${dateRange.end}.pdf`);
      showSuccess('PDF report bol úspešne vygenerovaný.');
    } catch (error) {
      console.error("PDF Export failed:", error);
      showAlert('Nepodarilo sa vygenerovať PDF report. Skúste to znova.', 'Chyba exportu');
    } finally {
      setIsExporting(false);
    }
  };

  const summary = reportData?.summary || { billable_minutes: 0, non_billable_minutes: 0, total_earnings: 0 };
  const projectBreakdown = reportData?.projectBreakdown || [];
  const filteredBreakdown = projectBreakdown.filter((p: any) => selectedProjectIds.has(p.project_id));

  const totalMinutes = filteredBreakdown.reduce((acc: number, p: any) => acc + p.minutes, 0);
  const totalEarnings = filteredBreakdown.reduce((acc: number, p: any) => acc + (p.earnings || 0), 0);
  
  const daysInRange = Math.max(1, differenceInDays(new Date(dateRange.end), new Date(dateRange.start)) + 1);
  const avgMinutesPerDay = Math.round(totalMinutes / daysInRange);

  const transformedActivity = React.useMemo(() => {
    if (!reportData?.dailyActivity) return [];
    
    const filtered = reportData.dailyActivity.filter((a: any) => selectedProjectIds.has(a.project_id));
    
    if (chartView === 'week' || chartView === 'day') {
      // Ensure full week Monday-Sunday based on the start of the selected range
      const start = startOfWeek(new Date(dateRange.start), { weekStartsOn: 1 });
      const end = endOfWeek(start, { weekStartsOn: 1 });
      const days = eachDayOfInterval({ start, end });
      
      return days.map(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const dayData: any = { date: dateStr };
        filtered.forEach((a: any) => {
          if (a.date === dateStr) {
            dayData[a.project_name] = (dayData[a.project_name] || 0) + a.minutes;
          }
        });
        return dayData;
      });
    }

    if (chartView === 'month') {
      // Ensure full month based on the start of the selected range
      const start = startOfMonth(new Date(dateRange.start));
      const end = endOfMonth(start);
      const days = eachDayOfInterval({ start, end });
      
      return days.map(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const dayData: any = { date: dateStr };
        filtered.forEach((a: any) => {
          if (a.date === dateStr) {
            dayData[a.project_name] = (dayData[a.project_name] || 0) + a.minutes;
          }
        });
        return dayData;
      });
    }

    // Default grouping logic for other views
    return filtered.reduce((acc: any[], curr: any) => {
      let groupKey = curr.date;
      if (chartView === 'year') groupKey = format(startOfYear(new Date(curr.date)), 'yyyy-MM-dd');

      const existing = acc.find(a => a.date === groupKey);
      if (existing) {
        existing[curr.project_name] = (existing[curr.project_name] || 0) + curr.minutes;
      } else {
        acc.push({ date: groupKey, [curr.project_name]: curr.minutes });
      }
      return acc;
    }, []);
  }, [reportData?.dailyActivity, selectedProjectIds, chartView, dateRange.start]);

  const uniqueProjects = Array.from(new Set(
    projectBreakdown
      .filter((p: any) => selectedProjectIds.has(p.project_id))
      .map((p: any) => p.name)
  )) as string[];

  if (isLoading) return <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400 font-medium italic">Načítavam reporty...</div>;

    const safeFormat = (dateStr: string, formatStr: string) => {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return 'N/A';
      return format(d, formatStr);
    };

    return (
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            <button 
              onClick={() => {
                setDateRange({ 
                  start: format(new Date(), 'yyyy-MM-dd'), 
                  end: format(new Date(), 'yyyy-MM-dd') 
                });
                setChartView('day');
              }}
              className={clsx(
                "flex-1 sm:flex-none px-5 py-2.5 text-[10px] font-black border rounded-2xl transition-all shadow-sm uppercase tracking-widest",
                dateRange.start === format(new Date(), 'yyyy-MM-dd') && dateRange.end === format(new Date(), 'yyyy-MM-dd')
                  ? "text-white border-transparent bg-brand shadow-brand/10"
                  : "bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
              )}
            >
              Dnes
            </button>
            <button 
              onClick={() => {
                setDateRange({ 
                  start: format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd'), 
                  end: format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd') 
                });
                setChartView('week');
              }}
              className={clsx(
                "flex-1 sm:flex-none px-5 py-2.5 text-[10px] font-black border rounded-2xl transition-all shadow-sm uppercase tracking-widest",
                dateRange.start === format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd')
                  ? "text-white border-transparent bg-brand shadow-brand/10"
                  : "bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
              )}
            >
              Týždeň
            </button>
            <button 
              onClick={() => {
                setDateRange({ 
                  start: format(startOfMonth(new Date()), 'yyyy-MM-dd'), 
                  end: format(endOfMonth(new Date()), 'yyyy-MM-dd') 
                });
                setChartView('month');
              }}
              className={clsx(
                "flex-1 sm:flex-none px-5 py-2.5 text-[10px] font-black border rounded-2xl transition-all shadow-sm uppercase tracking-widest",
                dateRange.start === format(startOfMonth(new Date()), 'yyyy-MM-dd')
                  ? "text-white border-transparent bg-brand shadow-brand/10"
                  : "bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
              )}
            >
              Mesiac
            </button>
            <div className="flex items-center gap-3 bg-white dark:bg-gray-900 px-5 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm w-full sm:w-auto overflow-hidden focus-within:border-brand focus-within:ring-1 focus-within:ring-brand/20 transition-all">
              <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
              <input 
                type="date" 
                className="text-[10px] font-black uppercase tracking-widest focus:outline-none bg-transparent w-full text-gray-900 dark:text-white dark:[color-scheme:dark] cursor-pointer" 
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              />
              <span className="text-gray-300 dark:text-gray-800 text-xs font-black">—</span>
              <input 
                type="date" 
                className="text-[10px] font-black uppercase tracking-widest focus:outline-none bg-transparent w-full text-gray-900 dark:text-white dark:[color-scheme:dark] cursor-pointer" 
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              />
            </div>
            <div className="flex items-center gap-3 bg-white dark:bg-gray-900 px-5 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm w-full sm:w-auto focus-within:border-brand focus-within:ring-1 focus-within:ring-brand/20 transition-all">
              <Filter className="w-4 h-4 text-gray-400 shrink-0" />
              <select 
                className="text-[10px] font-black uppercase tracking-widest focus:outline-none bg-transparent cursor-pointer w-full text-gray-900 dark:text-white appearance-none"
                value={selectedClientId || ''}
                onChange={(e) => setSelectedClientId(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="" className="bg-white dark:bg-gray-900">Všetci klienti</option>
                {clients.map(c => <option key={c.id} value={c.id} className="bg-white dark:bg-gray-900">{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full xl:w-auto">
            <button 
              onClick={exportToCSV}
              className="flex-1 xl:flex-none flex items-center justify-center gap-3 px-6 py-2.5 text-[10px] font-black border rounded-2xl transition-all shadow-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white uppercase tracking-widest"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
            <button 
              onClick={exportToPDF}
              className="flex-1 xl:flex-none flex items-center justify-center gap-3 px-6 py-2.5 text-[10px] font-black text-white rounded-2xl transition-all shadow-lg bg-brand hover:bg-brand-600 shadow-brand/10 uppercase tracking-widest"
            >
              <FileText className="w-4 h-4" />
              PDF
            </button>
          </div>
        </div>
  
        <div ref={reportRef} className="space-y-8 p-8 bg-white dark:bg-gray-900/50 rounded-[2.5rem] border border-gray-200 dark:border-gray-800/50 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-2 px-2">
            <div>
              <h2 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-none">Pracovný report</h2>
              <div className="flex flex-wrap items-center gap-3 text-gray-500 mt-4">
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-800">
                  <User className="w-3.5 h-3.5 text-brand" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-700 dark:text-gray-300">{user?.name}</span>
                </div>
                <span className="hidden sm:inline text-gray-200 dark:text-gray-800">/</span>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">{safeFormat(dateRange.start, 'd. MMM yyyy')} — {safeFormat(dateRange.end, 'd. MMM yyyy')}</p>
              </div>
            </div>
            <div className="sm:text-right bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-xl shadow-gray-200/50 dark:shadow-black/20">
               <p className="text-[10px] font-black text-brand uppercase tracking-widest mb-1">Celkový zárobok</p>
               <p className="text-4xl font-black text-gray-900 dark:text-white font-mono">€{totalEarnings.toFixed(2)}</p>
            </div>
          </div>
  
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-200 dark:border-gray-800 shadow-sm group hover:border-brand/30 transition-colors">
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Priemer na deň</p>
              <p className="text-5xl font-black text-gray-900 dark:text-white font-mono group-hover:text-brand transition-colors">
                {Math.floor(avgMinutesPerDay / 60)}<span className="text-2xl text-gray-400 dark:text-gray-600 ml-1 mr-2">h</span>{avgMinutesPerDay % 60}<span className="text-2xl text-gray-400 dark:text-gray-600 ml-1">m</span>
              </p>
            </div>
            <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-200 dark:border-gray-800 shadow-sm group hover:border-brand/30 transition-colors">
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Celkový čas</p>
              <p className="text-5xl font-black text-gray-900 dark:text-white font-mono group-hover:text-brand transition-colors">
                {Math.floor(totalMinutes / 60)}<span className="text-2xl text-gray-400 dark:text-gray-600 ml-1 mr-2">h</span>{totalMinutes % 60}<span className="text-2xl text-gray-400 dark:text-gray-600 ml-1">m</span>
              </p>
            </div>
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8">
                <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">Prehľad aktivity</h3>
                <div className="flex bg-gray-50 dark:bg-gray-950 p-1.5 rounded-2xl w-full sm:w-auto overflow-x-auto border border-gray-200 dark:border-gray-800">
                  {(['day', 'week', 'month', 'year'] as const).map((view) => (
                    <button
                      key={view}
                      onClick={() => setChartView(view)}
                      className={clsx("flex-1 sm:flex-none px-4 py-2 text-[10px] font-black rounded-xl transition-all uppercase tracking-widest whitespace-nowrap", 
                        chartView === view 
                          ? "bg-white dark:bg-gray-900 shadow-sm text-brand"
                          : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                      )}
                    >
                      {view === 'day' ? 'Deň' : view === 'week' ? 'Týždeň' : view === 'month' ? 'Mesiac' : 'Rok'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={transformedActivity}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-gray-200 dark:text-gray-800" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(val) => {
                        const d = new Date(val);
                        if (isNaN(d.getTime())) return val;
                        if (chartView === 'day' || chartView === 'week') return format(d, 'EEE'); // Mon, Tue...
                        if (chartView === 'month') return format(d, 'd'); // 1, 2, 3...
                        return format(d, 'yyyy');
                      }}
                      tick={{ fontSize: 10, fill: 'currentColor', fontWeight: 700 }}
                      className="text-gray-400 dark:text-gray-600"
                      axisLine={{ stroke: 'currentColor' }}
                    />
                    <YAxis 
                      tick={{ fontSize: 10, fill: 'currentColor', fontWeight: 700 }} 
                      className="text-gray-400 dark:text-gray-600"
                      tickFormatter={(val) => (val / 60).toFixed(1)}
                      axisLine={{ stroke: 'currentColor' }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--tooltip-bg, #ffffff)', border: '1px solid var(--tooltip-border, #e5e7eb)', borderRadius: '1rem', color: 'var(--tooltip-text, #111827)' }}
                      itemStyle={{ fontSize: '12px', fontWeight: 700 }}
                      labelStyle={{ fontSize: '12px', fontWeight: 900, marginBottom: '4px', textTransform: 'uppercase' }}
                      labelFormatter={(val) => {
                        const d = new Date(val);
                        if (isNaN(d.getTime())) return val;
                        return format(d, 'MMMM d, yyyy');
                      }}
                      formatter={(val: number, name: string) => [`${Math.floor(val / 60)}h ${val % 60}m`, name]}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', paddingTop: '20px' }} />
                    {uniqueProjects.map((project, index) => (
                      <Bar 
                        key={project} 
                        dataKey={project} 
                        stackId="a"
                        fill={COLORS[index % COLORS.length]} 
                        radius={[4, 4, 0, 0]} 
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
  
            <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-200 dark:border-gray-800 shadow-sm">
              <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight mb-8">Rozdelenie podľa projektov</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={projectBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={8}
                      dataKey="minutes"
                      stroke="none"
                    >
                      {projectBreakdown.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                       contentStyle={{ backgroundColor: 'var(--tooltip-bg, #ffffff)', border: '1px solid var(--tooltip-border, #e5e7eb)', borderRadius: '1rem', color: 'var(--tooltip-text, #111827)' }}
                       itemStyle={{ fontSize: '12px', fontWeight: 700 }}
                       formatter={(value: number) => [`${Math.floor(value / 60)}h ${value % 60}m`, 'Trvanie']}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', paddingTop: '20px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
  
          <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-gray-200 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-900/30">
              <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">Súhrn projektov</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[800px]">
                <thead className="bg-gray-50/80 dark:bg-gray-950/80 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10 backdrop-blur-md">
                  <tr>
                    {!isExporting && (
                      <th className="px-8 py-6 w-10">
                        <input 
                          type="checkbox" 
                          className="rounded-md border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-brand focus:ring-brand/20 w-4 h-4 cursor-pointer"
                          checked={projectBreakdown.length > 0 && selectedProjectIds.size === projectBreakdown.length}
                          onChange={toggleAllProjects}
                        />
                      </th>
                    )}
                    <th className="px-8 py-6 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Projekt</th>
                    <th className="px-8 py-6 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Klient</th>
                    <th className="px-8 py-6 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Stav</th>
                    <th className="px-8 py-6 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Vytvorené</th>
                    <th className="px-8 py-6 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest text-right">Trvanie</th>
                    <th className="px-8 py-6 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest text-right">Zárobok</th>
                    <th className="px-8 py-6 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest text-right">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {projectBreakdown
                    .filter((p: any) => !isExporting || selectedProjectIds.has(p.project_id))
                    .map((p: any, index: number) => (
                    <tr 
                      key={p.project_id}
                      className={clsx(
                        "transition-all group",
                        selectedProjectIds.has(p.project_id) ? "hover:bg-brand/5" : "opacity-40 grayscale hover:opacity-60 hover:bg-gray-50 dark:hover:bg-gray-800/30",
                        isExporting && !selectedProjectIds.has(p.project_id) && "hidden"
                      )}
                    >
                      {!isExporting && (
                        <td className="px-8 py-5">
                          <input 
                            type="checkbox" 
                            className="rounded border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-brand focus:ring-brand/20"
                            checked={selectedProjectIds.has(p.project_id)}
                            onChange={() => toggleProjectSelection(p.project_id)}
                          />
                        </td>
                      )}
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-3 h-3 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                          <span className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[200px] uppercase tracking-tight">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-xs font-bold text-gray-400 dark:text-gray-500 truncate max-w-[150px] uppercase tracking-widest">{p.client_name}</span>
                      </td>
                      <td className="px-8 py-5">
                        <span className={clsx(
                          "inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest",
                          p.status === 'active' ? "bg-brand/10 text-brand" : "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
                        )}>
                          {p.status === 'active' ? 'Aktívny' : 'Archivovaný'}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-xs font-bold text-gray-400 dark:text-gray-500">
                          {p.created_at ? safeFormat(p.created_at, 'dd.MM.yyyy') : '-'}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-sm font-black text-gray-700 dark:text-gray-300 text-right font-mono tracking-tighter">
                        {Math.floor(p.minutes / 60)}h {p.minutes % 60}m
                      </td>
                      <td className="px-8 py-5 text-sm text-brand text-right font-black whitespace-nowrap font-mono">
                        €{p.earnings?.toFixed(2) || '0.00'}
                        {p.billing_type === 'fixed' && (
                          <span className="ml-2 text-[9px] text-gray-400 dark:text-gray-600 font-black uppercase tracking-widest">
                            (Fix)
                          </span>
                        )}
                      </td>
                      <td className="px-8 py-5 text-xs font-black text-gray-400 dark:text-gray-600 text-right font-mono">
                        {totalMinutes > 0 ? Math.round((p.minutes / totalMinutes) * 100) : 0}%
                      </td>
                    </tr>
                  ))}
                  {projectBreakdown.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-8 py-20 text-center text-gray-500 dark:text-gray-400 font-medium italic">
                        Žiadne dáta pre vybrané obdobie.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
}
