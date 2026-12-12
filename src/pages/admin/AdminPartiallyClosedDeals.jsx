import { useState, useEffect, useCallback } from 'react';
import { getPartiallyClosedDeals } from '../../api/afterlogin-admin';
import { formatINR } from '../../utils/currency';

/* ── Palette ─────────────────────────────────────────────────────────────── */
const C = {
  orange : '#f97316',
  indigo : '#6366f1',
  green  : '#10b981',
  red    : '#ef4444',
  amber  : '#f59e0b',
  purple : '#a855f7',
  blue   : '#818cf8',
};

/* ── Icons ───────────────────────────────────────────────────────────────── */
const Ico = {
  Refresh : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
  Split   : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><line x1="6" y1="9" x2="6" y2="21"/></svg>,
  Users   : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Coins   : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/></svg>,
  Check   : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
  Clock   : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Cal     : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Bank    : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 10v11M12 10v11M16 10v11"/></svg>,
  Phone   : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.56 1.1h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 8.9a16 16 0 0 0 5.09 5.09l1.26-1.26a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21 15c.03.42.03.84 0 1.26v-.34z"/></svg>,
  Chevron : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><polyline points="6 9 12 15 18 9"/></svg>,
  Search  : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  Deals   : () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>,
};

/* ── Helpers ─────────────────────────────────────────────────────────────── */
const fmtINR  = n => formatINR(n ?? 0);
const fmtDate = raw => {
  if (!raw) return '—';
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) return raw;
  const d = new Date(raw);
  return isNaN(d) ? raw : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

/* ── Animated progress bar ───────────────────────────────────────────────── */
function ProgressBar({ value, total, color, thick = false }) {
  const pct = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div className={`w-full ${thick ? 'h-2' : 'h-1.5'} rounded-full overflow-hidden`}
      style={{ background: 'rgba(0,0,0,0.08)' }}>
      <div className="h-full rounded-full transition-all duration-700"
        style={{
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${color}bb, ${color})`,
          boxShadow: `0 0 6px ${color}66`,
        }} />
    </div>
  );
}

/* ── Stat Card ───────────────────────────────────────────────────────────── */
function StatCard({ label, value, sub, color, Icon }) {
  return (
    <div className="relative rounded-2xl p-4 overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${color}0f 0%, ${color}05 100%)`,
        border: `1px solid ${color}22`,
        boxShadow: `0 2px 16px ${color}0a`,
      }}>
      {/* Glow blob */}
      <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${color}22 0%, transparent 70%)`, filter: 'blur(12px)' }} />
      {/* Top shimmer line */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${color}40, transparent)` }} />

      <div className="relative z-10 flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color }}>{label}</p>
          <p className="text-2xl font-black leading-none tabular-nums"
            style={{ color: 'var(--text-primary)', fontFamily: "'JetBrains Mono', monospace" }}>
            {value}
          </p>
          {sub && <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
        </div>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}18`, border: `1px solid ${color}28`, color }}>
          <Icon />
        </div>
      </div>
    </div>
  );
}

/* ── KPI Column ──────────────────────────────────────────────────────────── */
function KpiCol({ label, value, sub, color, border = true }) {
  return (
    <div className={`flex flex-col items-center justify-center px-4 py-3 ${border ? 'border-l' : ''}`}
      style={{ borderColor: 'var(--border)', minWidth: 110 }}>
      <p className="text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>{label}</p>
      <p className="text-sm font-black tabular-nums leading-none"
        style={{ color, fontFamily: "'JetBrains Mono', monospace" }}>
        {value}
      </p>
      {sub && <p className="text-[10px] mt-0.5 font-semibold" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
    </div>
  );
}

/* ── User Panel Card ─────────────────────────────────────────────────────── */
function UserCard({ user, idx }) {
  const isPaid = !!user.paidDate;
  const color  = isPaid ? C.green : C.amber;
  return (
    <div className="rounded-xl p-3.5 flex flex-col gap-2.5"
      style={{
        background: `${color}08`,
        border: `1px solid ${color}22`,
      }}>
      {/* Row 1: avatar + name + badge */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-[11px] font-black"
            style={{ background: C.indigo + '20', color: C.indigo, border: `1px solid ${C.indigo}25` }}>
            {idx + 1}
          </div>
          <span className="text-sm font-black truncate" style={{ color: 'var(--text-primary)' }}>
            {user.userName ?? '—'}
          </span>
        </div>
        <span className="text-[9px] font-black px-2 py-0.5 rounded-full flex-shrink-0 uppercase tracking-wide"
          style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}>
          {isPaid ? '✓ Paid' : '⏳ Pending'}
        </span>
      </div>

      {/* Amount */}
      <p className="text-base font-black tabular-nums"
        style={{ color, fontFamily: "'JetBrains Mono', monospace" }}>
        {fmtINR(user.principalAmount)}
      </p>

      {/* Meta */}
      <div className="grid gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
        {user.mobileNumber && (
          <div className="flex items-center gap-1.5">
            <Ico.Phone /><span>{user.mobileNumber}</span>
          </div>
        )}
        {user.paidDate && (
          <div className="flex items-center gap-1.5">
            <Ico.Cal />
            <span>Paid on <strong style={{ color: 'var(--text-primary)' }}>{fmtDate(user.paidDate)}</strong></span>
          </div>
        )}
        {user.accountNumber && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <Ico.Bank />
            <span className="font-mono">{user.accountNumber}</span>
            {user.ifsc && (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold"
                style={{ background: 'var(--border)', color: 'var(--text-muted)' }}>
                {user.ifsc}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Deal Row ────────────────────────────────────────────────────────────── */
function DealRow({ deal, index }) {
  const [expanded, setExpanded] = useState(false);

  const returned = deal.principalReturnedAmount ?? 0;
  const total    = deal.totalParticipationAmount ?? 0;
  const retPct   = total ? Math.round((returned / total) * 100) : 0;
  const paidPct  = deal.totalUsers ? Math.round(((deal.paidUsers ?? 0) / deal.totalUsers) * 100) : 0;

  return (
    <div className="rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-md"
      style={{
        background: 'var(--surface-card)',
        border: '1px solid var(--border)',
        boxShadow: '0 1px 8px rgba(0,0,0,0.04)',
      }}>

      {/* ── Main row ── */}
      <div className="flex items-stretch min-h-[72px]">

        {/* Accent bar */}
        <div className="w-1 flex-shrink-0 rounded-l-2xl"
          style={{ background: `linear-gradient(180deg, ${C.orange}, ${C.amber})` }} />

        {/* Index */}
        <div className="flex items-center justify-center px-3 flex-shrink-0">
          <span className="text-xs font-black tabular-nums w-6 h-6 rounded-full flex items-center justify-center"
            style={{ background: C.orange + '15', color: C.orange }}>
            {index + 1}
          </span>
        </div>

        {/* Deal info */}
        <div className="flex-1 min-w-0 flex flex-col justify-center py-3 pr-3">
          {/* Badges */}
          <div className="flex items-center gap-1.5 flex-wrap mb-1">
            <span className="text-[9px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full"
              style={{ background: C.indigo + '15', color: C.indigo, border: `1px solid ${C.indigo}28` }}>
              {deal.globalDealType ?? '—'}
            </span>
            <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
              style={{ background: C.purple + '15', color: C.purple, border: `1px solid ${C.purple}28` }}>
              #{deal.dealNumber}
            </span>
            <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
              style={{ background: C.orange + '15', color: C.orange, border: `1px solid ${C.orange}28` }}>
              PARTIAL
            </span>
          </div>
          {/* Name */}
          <p className="text-sm font-black leading-tight" style={{ color: 'var(--text-primary)' }}>
            {deal.dealName}
          </p>
          {/* Deal size */}
          <p className="text-[11px] mt-0.5 font-semibold tabular-nums"
            style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace" }}>
            {fmtINR(deal.dealAmount)}
          </p>
        </div>

        {/* KPI divider group */}
        <div className="hidden sm:flex items-stretch divide-x"
          style={{ borderLeft: '1px solid var(--border)', borderColor: 'var(--border)' }}>
          <KpiCol label="Participation"  value={fmtINR(total)}     color={C.indigo} border={false} />
          <KpiCol label="Returned"       value={fmtINR(returned)}  color={C.green}  sub={`${retPct}%`} />
          <KpiCol label="Paid"           value={deal.paidUsers ?? 0}   color={C.green}  sub="users" />
          <KpiCol label="Pending"        value={deal.pendingUsers ?? 0} color={C.red}    sub="users" />
        </div>

        {/* Progress + expand */}
        <div className="hidden md:flex flex-col justify-center gap-2 px-4 flex-shrink-0 w-44"
          style={{ borderLeft: '1px solid var(--border)' }}>
          <div>
            <p className="text-[9px] font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              {paidPct}% users settled
            </p>
            <ProgressBar value={deal.paidUsers ?? 0} total={deal.totalUsers ?? 1} color={C.green} thick />
          </div>
          <div>
            <p className="text-[9px] font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              {retPct}% returned
            </p>
            <ProgressBar value={returned} total={total || 1} color={C.indigo} />
          </div>
        </div>

        {/* Expand button */}
        <div className="flex items-center px-3 flex-shrink-0"
          style={{ borderLeft: '1px solid var(--border)' }}>
          <button
            onClick={() => setExpanded(v => !v)}
            className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95"
            style={{
              color: C.indigo,
              background: expanded ? C.indigo + '15' : C.indigo + '0a',
              border: `1px solid ${C.indigo}${expanded ? '35' : '20'}`,
              minWidth: 72,
            }}>
            <Ico.Users />
            <span className="whitespace-nowrap">
              {expanded ? 'Hide' : `Users (${(deal.paidUsersInfo ?? []).length})`}
            </span>
            <span style={{
              display: 'inline-block',
              transform: expanded ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.2s',
            }}>
              <Ico.Chevron />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile KPI strip */}
      <div className="flex sm:hidden gap-2 px-4 pb-3 flex-wrap">
        {[
          { l: 'Participation', v: fmtINR(total),          c: C.indigo },
          { l: 'Returned',      v: `${fmtINR(returned)} (${retPct}%)`, c: C.green },
          { l: 'Paid',          v: `${deal.paidUsers ?? 0} users`,    c: C.green },
          { l: 'Pending',       v: `${deal.pendingUsers ?? 0} users`,  c: C.red   },
        ].map(k => (
          <div key={k.l} className="rounded-lg px-2.5 py-1.5"
            style={{ background: k.c + '0d', border: `1px solid ${k.c}20` }}>
            <p className="text-[9px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{k.l}</p>
            <p className="text-xs font-black tabular-nums" style={{ color: k.c, fontFamily: "'JetBrains Mono', monospace" }}>{k.v}</p>
          </div>
        ))}
        <div className="w-full mt-1">
          <p className="text-[9px] font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>{paidPct}% users settled</p>
          <ProgressBar value={deal.paidUsers ?? 0} total={deal.totalUsers ?? 1} color={C.green} thick />
        </div>
      </div>

      {/* ── Expanded user panel ── */}
      {expanded && (
        <div className="px-4 pb-4 pt-3"
          style={{ borderTop: `1px solid var(--border)`, background: 'var(--input-bg)' }}>
          <p className="text-[10px] font-black uppercase tracking-widest mb-3"
            style={{ color: 'var(--text-muted)' }}>
            Paid Users Info
          </p>
          {(deal.paidUsersInfo ?? []).length === 0 ? (
            <p className="text-xs py-4 text-center" style={{ color: 'var(--text-muted)' }}>No records</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {(deal.paidUsersInfo ?? []).map((u, i) => (
                <UserCard key={u.userId ?? i} user={u} idx={i} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Skeleton ────────────────────────────────────────────────────────────── */
function SkeletonRow() {
  return (
    <div className="rounded-2xl overflow-hidden flex items-stretch" style={{ minHeight: 72 }}>
      <div className="w-1 flex-shrink-0" style={{ background: 'var(--border)' }} />
      <div className="flex-1 shimmer-bg" />
    </div>
  );
}

/* ── Empty ───────────────────────────────────────────────────────────────── */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center rounded-2xl"
      style={{ background: 'var(--surface-card)', border: '1px solid var(--border)' }}>
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{ background: C.orange + '12', border: `1px solid ${C.orange}22`, color: C.orange }}>
        <Ico.Split />
      </div>
      <div>
        <p className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>No partially closed deals</p>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>All users have been fully settled.</p>
      </div>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────────── */
export default function AdminPartiallyClosedDeals() {
  const [deals,   setDeals]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [search,  setSearch]  = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    getPartiallyClosedDeals()
      .then(res => setDeals(res?.deals ?? (Array.isArray(res) ? res : [])))
      .catch(e  => { setError(e?.message ?? 'Failed to load.'); setDeals([]); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = deals.filter(d =>
    !search || d.dealName?.toLowerCase().includes(search.toLowerCase())
  );

  const totalParticipation = deals.reduce((s, d) => s + (d.totalParticipationAmount    ?? 0), 0);
  const totalReturned      = deals.reduce((s, d) => s + (d.principalReturnedAmount ?? 0), 0);
  const totalPending       = deals.reduce((s, d) => s + (d.pendingUsers              ?? 0), 0);
  const overallPct         = totalParticipation ? Math.round((totalReturned / totalParticipation) * 100) : 0;

  return (
    <div className="grid gap-6 w-full">

      {/* ── Page header ── */}
      <div className="relative rounded-2xl p-5 overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${C.orange}10 0%, ${C.amber}06 50%, transparent 100%)`,
          border: `1px solid ${C.orange}20`,
          boxShadow: `0 4px 24px ${C.orange}08`,
        }}>
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full pointer-events-none"
          style={{ background: `radial-gradient(circle, ${C.orange}18 0%, transparent 70%)`, filter: 'blur(20px)' }} />
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: `linear-gradient(90deg, transparent, ${C.orange}40, transparent)` }} />
        <div className="relative z-10 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: C.orange + '18', border: `1px solid ${C.orange}30`, color: C.orange }}>
              <Ico.Split />
            </div>
            <div>
              <h1 className="text-xl font-black" style={{ color: 'var(--text-primary)' }}>
                Partially Closed Deals
              </h1>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Principal partially returned · {deals.length} deal{deals.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <button
            onClick={load}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105 active:scale-95"
            style={{
              background: C.orange + '15',
              color: C.orange,
              border: `1px solid ${C.orange}30`,
              opacity: loading ? 0.5 : 1,
            }}>
            <Ico.Refresh /> Refresh
          </button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Deals"       value={loading ? '—' : deals.length}            sub={`${filtered.length} showing`}  color={C.orange} Icon={Ico.Deals}  />
        <StatCard label="Participation"     value={loading ? '—' : fmtINR(totalParticipation)} sub="across all deals"            color={C.indigo} Icon={Ico.Coins}  />
        <StatCard label="Principal Returned" value={loading ? '—' : fmtINR(totalReturned)}  sub={`${overallPct}% of total`}     color={C.green}  Icon={Ico.Check}  />
        <StatCard label="Pending Users"     value={loading ? '—' : totalPending}            sub="awaiting settlement"            color={C.red}    Icon={Ico.Clock}  />
      </div>

      {/* ── Search + count ── */}
      {!loading && deals.length > 0 && (
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
              <Ico.Search />
            </span>
            <input
              type="text"
              placeholder="Search deal name…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full text-sm font-semibold rounded-xl outline-none"
              style={{
                padding: '8px 12px 8px 36px',
                background: 'var(--input-bg)',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          {search && (
            <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              {filtered.length} result{filtered.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}

      {/* ── Error ── */}
      {!loading && error && (
        <div className="rounded-2xl px-5 py-6 flex flex-col items-center gap-3 text-center"
          style={{ background: 'var(--surface-card)', border: `1px solid ${C.red}30` }}>
          <p className="text-sm font-bold" style={{ color: C.red }}>{error}</p>
          <button onClick={load}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105"
            style={{ background: C.indigo + '12', color: C.indigo, border: `1px solid ${C.indigo}28` }}>
            <Ico.Refresh /> Retry
          </button>
        </div>
      )}

      {/* ── List ── */}
      {loading ? (
        <div className="grid gap-3">
          {[1, 2, 3].map(i => <SkeletonRow key={i} />)}
        </div>
      ) : !error && filtered.length === 0 ? (
        <EmptyState />
      ) : !error && (
        <div className="grid gap-3">
          {filtered.map((deal, i) => (
            <DealRow key={deal.dealId} deal={deal} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
