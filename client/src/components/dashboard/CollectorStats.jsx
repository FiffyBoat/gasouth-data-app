import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Calendar, ExternalLink } from 'lucide-react';

export default function CollectorStats({
  collectors = [],
  activeDates = [],
  selectedDate,
  onDateChange,
  loadingDate = false,
}) {
  const todayStr = new Date().toISOString().split('T')[0];
  const activeDate = selectedDate || todayStr;
  const isToday = activeDate === todayStr;

  const dateLabel = isToday
    ? 'Today'
    : new Date(activeDate + 'T00:00:00').toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
      });

  const dayGrandTotal = collectors.reduce((s, c) => s + (c.records_on_date ?? c.records_today ?? 0), 0);
  const dayImpTotal = collectors.reduce((s, c) => s + (c.imported_on_date ?? 0), 0);
  const dayNewTotal = collectors.reduce((s, c) => s + (c.new_on_date ?? 0), 0);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-primary-600" />
            Field Officer Daily &amp; Overall Productivity
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Imported bills worked vs. brand-new captures per collector
          </p>
        </div>

        {onDateChange && (
          <div className="flex items-center gap-1.5 text-xs">
            {!isToday && (
              <button
                type="button"
                onClick={() => onDateChange(todayStr)}
                className="px-2.5 py-1 rounded-xl bg-primary-50 text-primary-700 hover:bg-primary-100 font-semibold border border-primary-200 transition-colors"
              >
                Today
              </button>
            )}
            <Calendar className="w-3.5 h-3.5 text-gray-400" />
            <input
              type="date"
              value={activeDate}
              max={todayStr}
              onChange={(e) => onDateChange(e.target.value)}
              className="px-2.5 py-1 border border-gray-200 rounded-xl bg-gray-50 text-gray-700 font-semibold focus:outline-none focus:ring-1 focus:ring-primary-500"
              title="Inspect collector activity for a specific day"
            />
          </div>
        )}
      </div>

      {/* Daily summary & Active Collection Dates Quick Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 text-[11px]">
        <div className="font-semibold text-gray-700">
          {dateLabel} Total:{' '}
          <span className={dayGrandTotal > 0 ? 'text-emerald-700 font-bold' : 'text-gray-500'}>
            {dayGrandTotal}
          </span>
          <span className="text-gray-400 font-normal ml-1.5">
            ({dayImpTotal} imported · {dayNewTotal} new)
          </span>
        </div>

        {Array.isArray(activeDates) && activeDates.length > 0 && onDateChange && (
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-gray-400 mr-0.5">Active days:</span>
            {activeDates.slice(0, 5).map((item) => {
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
                  className={`px-2 py-0.5 rounded-full font-semibold border transition-colors ${
                    isSelected
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white hover:bg-gray-100 text-gray-700 border-gray-200'
                  }`}
                >
                  {label} ({item.count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
        <table className="min-w-full text-left text-xs divide-y divide-gray-100">
          <thead className="sticky top-0 bg-white z-10">
            <tr className="text-gray-400 font-semibold uppercase text-[10px] whitespace-nowrap">
              <th className="py-2 pr-3">Collector</th>
              <th className="py-2 pr-3">Zone</th>
              <th className="py-2 px-2 text-center">{dateLabel} (Imp / New)</th>
              <th className="py-2 px-2 text-center">All-Time (Imp / New)</th>
              <th className="py-2 px-2 text-center">Accuracy</th>
              <th className="py-2 pl-2 text-right">Reject</th>
            </tr>
          </thead>
          <tbody className={`divide-y divide-gray-50 ${loadingDate ? 'opacity-60' : ''}`}>
            {collectors.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-6 text-center text-gray-400">
                  No active field collectors found.
                </td>
              </tr>
            ) : (
              collectors.map((c) => {
                const dayCount = c.records_on_date ?? c.records_today ?? 0;
                const dayImp = c.imported_on_date ?? 0;
                const dayNew = c.new_on_date ?? 0;
                const totImp = c.total_imported_worked ?? 0;
                const totNew = c.total_new_captures ?? 0;

                return (
                  <tr key={c.user_id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-2.5 font-medium text-gray-900">
                      <Link
                        to={`/records?created_by=${c.user_id}&date=${activeDate}`}
                        className="hover:text-primary-600 inline-flex items-center gap-1"
                        title={`View records collected by ${c.full_name} on ${activeDate}`}
                      >
                        <span>{c.full_name}</span>
                        <ExternalLink className="w-3 h-3 text-gray-300" />
                      </Link>
                    </td>
                    <td className="py-2.5 text-gray-500">{c.assigned_zone_name || 'Unassigned'}</td>
                    <td className="py-2.5 text-center">
                      <Link
                        to={`/records?created_by=${c.user_id}&date=${activeDate}`}
                        className="inline-flex flex-col items-center hover:underline"
                      >
                        <span className={`font-bold ${dayCount > 0 ? 'text-emerald-600' : 'text-gray-400'}`}>
                          {dayCount > 0 ? `+${dayCount}` : '0'}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {dayImp} imp · {dayNew} new
                        </span>
                      </Link>
                    </td>
                    <td className="py-2.5 text-center">
                      <Link
                        to={`/records?created_by=${c.user_id}`}
                        className="inline-flex flex-col items-center hover:underline"
                      >
                        <span className="font-semibold text-gray-800">{c.total_records}</span>
                        <span className="text-[10px] text-gray-400">
                          {totImp} imp · {totNew} new
                        </span>
                      </Link>
                    </td>
                    <td className="py-2.5 text-center font-mono text-gray-600">
                      {c.avg_accuracy_m ? `±${c.avg_accuracy_m}m` : '—'}
                    </td>
                    <td className="py-2.5 text-right">
                      <Link
                        to={`/records?created_by=${c.user_id}&status=rejected`}
                        className={`font-semibold hover:underline ${
                          c.rejection_rate_pct > 15
                            ? 'text-rose-600'
                            : c.rejection_rate_pct > 5
                            ? 'text-amber-600'
                            : 'text-gray-600'
                        }`}
                        title={`View rejected records for ${c.full_name}`}
                      >
                        {c.rejection_rate_pct}%
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
