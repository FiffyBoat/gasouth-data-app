import React from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  Plus,
  Sparkles,
  Calendar,
  FileCheck2,
  MapPin,
  ArrowRight,
} from 'lucide-react';

export default function CollectorDailyQuota({
  stats = {},
  collectorName = '',
  selectedDate,
  onDateChange,
  loadingDate = false,
}) {
  const todayStr = new Date().toISOString().split('T')[0];
  const activeDate = selectedDate || stats.selected_date || todayStr;
  const isToday = activeDate === todayStr;

  const dayTotal = stats.today_count || 0;
  const dayImported = stats.today_imported_worked || 0;
  const dayNew = stats.today_new_captures || 0;
  const totalImportedWorked = stats.total_imported_worked || 0;
  const totalNewCaptures = stats.total_new_captures || 0;

  const target = stats.daily_target || 25;
  const pct = Math.min(Math.round((dayTotal / target) * 100), 100);
  const remaining = Math.max(target - dayTotal, 0);
  const isGoalReached = dayTotal >= target;

  const dateLabel = isToday
    ? 'today'
    : new Date(activeDate + 'T00:00:00').toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

  return (
    <div className="bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-md relative overflow-hidden border border-emerald-500/20">
      {/* Decorative ambient background glow */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left: Info & Breakdown */}
        <div className="space-y-3 max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
              <Target className="w-3 h-3 text-emerald-300" />
              Daily Field Mobilization Target
            </span>
            {isGoalReached && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                Target Exceeded
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {loadingDate ? '…' : dayTotal}{' '}
              <span className="text-emerald-300 text-base font-normal">
                / {target} units collected {isToday ? 'today' : `on ${dateLabel}`}
              </span>
            </h3>
          </div>

          {/* Breakdown Pills: Imported Worked vs New Captures */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-emerald-100">
              <FileCheck2 className="w-3.5 h-3.5 text-amber-300" />
              <span>
                Imported Worked ({isToday ? 'Today' : dateLabel}):{' '}
                <strong className="text-white">{dayImported}</strong>
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-emerald-100">
              <MapPin className="w-3.5 h-3.5 text-teal-300" />
              <span>
                New Captures ({isToday ? 'Today' : dateLabel}):{' '}
                <strong className="text-white">{dayNew}</strong>
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/25 border border-white/10 text-emerald-200/90">
              All-Time: <strong className="text-white">{totalImportedWorked}</strong> imported ·{' '}
              <strong className="text-white">{totalNewCaptures}</strong> new
            </span>
          </div>

          {/* Active Collection Dates Quick Pills */}
          {Array.isArray(stats.active_dates) && stats.active_dates.length > 0 && onDateChange && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-emerald-200/75 font-medium mr-0.5">Active days:</span>
              {stats.active_dates.slice(0, 5).map((item) => {
                const isSelected = item.date === activeDate;
                const label = new Date(item.date + 'T00:00:00').toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric',
                });
                return (
                  <button
                    key={item.date}
                    type="button"
                    onClick={() => onDateChange(item.date)}
                    className={`px-2.5 py-0.5 rounded-full font-semibold border transition-colors ${
                      isSelected
                        ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                        : 'bg-white/10 hover:bg-white/20 text-emerald-100 border-white/15'
                    }`}
                    title={`View your ${item.count} record(s) collected on ${item.date}`}
                  >
                    {label} ({item.count})
                  </button>
                );
              })}
            </div>
          )}

          {/* View records for selected day */}
          <div>
            <Link
              to={`/records?scope=mine&date=${activeDate}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-white underline underline-offset-4 transition-colors"
            >
              <span>View all data you collected on {isToday ? 'today' : dateLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right: Date Picker, Progress Bar & CTA */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex flex-col justify-center min-w-[230px] space-y-2.5">
            {onDateChange && (
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                <span className="text-[11px] text-emerald-200 font-medium flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Date:
                </span>
                <div className="flex items-center gap-1.5">
                  {!isToday && (
                    <button
                      type="button"
                      onClick={() => onDateChange(todayStr)}
                      className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-400/20 text-emerald-200 hover:bg-emerald-400/30 border border-emerald-400/30"
                    >
                      Today
                    </button>
                  )}
                  <input
                    type="date"
                    value={activeDate}
                    max={todayStr}
                    onChange={(e) => onDateChange(e.target.value)}
                    className="bg-black/30 text-white text-xs font-semibold px-2 py-1 rounded-lg border border-white/20 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-200 font-medium">Daily Quota Pace</span>
              <span className="font-bold text-white font-mono">{pct}%</span>
            </div>

            <div className="w-full bg-black/40 rounded-full h-2.5 overflow-hidden p-0.5 border border-white/10">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  isGoalReached
                    ? 'bg-gradient-to-r from-amber-400 to-emerald-400'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-300'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-emerald-200/70">
              <span>{dayTotal} completed</span>
              <span>{remaining > 0 ? `${remaining} remaining` : 'Goal achieved'}</span>
            </div>
          </div>

          <Link
            to="/capture"
            className="px-5 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Capture Next Record</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
