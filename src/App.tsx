import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  Search, 
  Award, 
  Sparkles, 
  Filter, 
  ArrowUpDown, 
  HelpCircle,
  TrendingUp,
  RefreshCw,
  Hash,
  ChevronLeft,
  ChevronRight,
  BookmarkCheck
} from 'lucide-react';
import { Draw, DATA, DOW_TH, MONTH_TH } from './data';

export default function App() {
  // Filter States
  const [selDate, setSelDate] = useState<string>('all');
  const [selDow, setSelDow] = useState<string>('all');
  const [selMonth, setSelMonth] = useState<string>('all');

  // Search Combination State
  const [searchNum, setSearchNum] = useState<string>('');

  // Sorting mode for digit grids: 'frequency' (most frequent first) or 'digit' (0-9 order)
  const [sortMode, setSortMode] = useState<'frequency' | 'digit'>('frequency');

  // Pagination for historic results
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 12;

  // Reset filters
  const handleResetFilters = () => {
    setSelDate('all');
    setSelDow('all');
    setSelMonth('all');
    setCurrentPage(1);
  };

  // Filtered draws
  const filteredDraws = useMemo(() => {
    return DATA.filter(r => {
      if (selDate !== 'all' && r.day !== Number(selDate)) return false;
      if (selDow !== 'all' && r.dow !== Number(selDow)) return false;
      if (selMonth !== 'all' && r.month !== Number(selMonth)) return false;
      return true;
    });
  }, [selDate, selDow, selMonth]);

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [selDate, selDow, selMonth]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredDraws.length / itemsPerPage) || 1;
  const paginatedDraws = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredDraws.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredDraws, currentPage]);

  // Tally functions
  // tallyCombined tallying digits 0-9 in both positions
  const topCombinedTally = useMemo(() => {
    const counts = new Array(10).fill(0);
    filteredDraws.forEach(r => {
      counts[Number(r.top2[0])]++;
      counts[Number(r.top2[1])]++;
    });
    return counts;
  }, [filteredDraws]);

  const botCombinedTally = useMemo(() => {
    const counts = new Array(10).fill(0);
    filteredDraws.forEach(r => {
      counts[Number(r.bot2[0])]++;
      counts[Number(r.bot2[1])]++;
    });
    return counts;
  }, [filteredDraws]);

  // Positional tally (0 = tens, 1 = units)
  const topTensTally = useMemo(() => {
    const counts = new Array(10).fill(0);
    filteredDraws.forEach(r => { counts[Number(r.top2[0])]++; });
    return counts;
  }, [filteredDraws]);

  const topUnitsTally = useMemo(() => {
    const counts = new Array(10).fill(0);
    filteredDraws.forEach(r => { counts[Number(r.top2[1])]++; });
    return counts;
  }, [filteredDraws]);

  const botTensTally = useMemo(() => {
    const counts = new Array(10).fill(0);
    filteredDraws.forEach(r => { counts[Number(r.bot2[0])]++; });
    return counts;
  }, [filteredDraws]);

  const botUnitsTally = useMemo(() => {
    const counts = new Array(10).fill(0);
    filteredDraws.forEach(r => { counts[Number(r.bot2[1])]++; });
    return counts;
  }, [filteredDraws]);

  // Helper to structure digit details for grid rendering
  const getSortedDigits = (tallyArray: number[], totalCount: number) => {
    const structured = tallyArray.map((count, digit) => ({
      digit,
      count,
      pct: totalCount > 0 ? ((count / totalCount) * 100).toFixed(1) : '0.0'
    }));

    if (sortMode === 'frequency') {
      // Sort by count descending, then by digit ascending
      return [...structured].sort((a, b) => b.count - a.count || a.digit - b.digit);
    }
    return structured; // naturally sorted 0-9
  };

  // Lucky Number Checker Stats
  const combinationStats = useMemo(() => {
    if (!searchNum || searchNum.length !== 2 || isNaN(Number(searchNum))) {
      return null;
    }
    let topCount = 0;
    let botCount = 0;
    let lastDrawnIso = '';

    DATA.forEach(r => {
      if (r.top2 === searchNum) {
        topCount++;
        if (!lastDrawnIso || r.isoDate > lastDrawnIso) lastDrawnIso = r.isoDate;
      }
      if (r.bot2 === searchNum) {
        botCount++;
        if (!lastDrawnIso || r.isoDate > lastDrawnIso) lastDrawnIso = r.isoDate;
      }
    });

    let lastDrawnFormatted = 'ไม่เคยออกรางวัล';
    if (lastDrawnIso) {
      const [y, m, d] = lastDrawnIso.split('-').map(Number);
      lastDrawnFormatted = `${d} ${MONTH_TH[m]} ${y + 543}`;
    }

    return {
      topCount,
      botCount,
      total: topCount + botCount,
      lastDrawn: lastDrawnFormatted
    };
  }, [searchNum]);

  // Render Digit Cards component instead of boring linear progress bars!
  const renderDigitCards = (tallyArray: number[], type: 'top' | 'bottom', title: string, subtitle: string) => {
    const totalDigits = filteredDraws.length * (type === 'top' || type === 'bottom' ? 2 : 1);
    const sortedDigits = getSortedDigits(tallyArray, totalDigits);
    const maxCount = Math.max(...tallyArray, 1);

    // Find the rank position in sorted list for absolute coloring
    const rankMap = new Map<number, number>();
    const tempSorted = tallyArray.map((c, d) => ({ d, c })).sort((a, b) => b.c - a.c);
    tempSorted.forEach((item, idx) => {
      rankMap.set(item.d, idx + 1);
    });

    const isTop = type === 'top';

    return (
      <div className="bg-gradient-to-br from-[#2A1410] to-[#1F0D0B] border border-gold/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-display font-bold text-xl text-gold-bright flex items-center gap-2 drop-shadow">
              <span className={`w-3.5 h-3.5 rounded-full ${isTop ? 'bg-red-bright shadow-[0_0_10px_rgba(224,48,58,0.8)]' : 'bg-jade-bright shadow-[0_0_10px_rgba(63,145,102,0.8)]'}`} />
              {title}
            </h3>
            <p className="text-xs text-cream/80 font-medium mt-1">{subtitle}</p>
          </div>
          <div className="bg-gold/15 px-3 py-1.5 rounded-lg text-xs text-gold-bright font-mono font-bold border border-gold/35 shadow-sm">
            สูงสุด: {maxCount} ครั้ง
          </div>
        </div>

        {filteredDraws.length === 0 ? (
          <div className="text-center py-12 text-cream/80 text-sm font-semibold">
            ไม่มีข้อมูลที่ตรงเงื่อนไขการค้นหา
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
            {sortedDigits.map(({ digit, count, pct }) => {
              const rank = rankMap.get(digit) || 10;
              const ratio = count / maxCount;
              
              // Styles based on ranking with high contrast and vivid colors
              let rankBadgeColor = 'bg-black/85 text-[#FDFBF7] font-bold border-gold/40 shadow-sm';
              let cardBorderColor = 'border-gold/20 hover:border-gold/55';
              let cardBg = 'from-black/35 to-black/55';
              let glowStyle = '';

              if (rank === 1) {
                rankBadgeColor = 'bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-300 text-black font-black border-yellow-200 shadow-[0_0_12px_rgba(250,204,21,0.6)]';
                cardBorderColor = 'border-gold/80 hover:border-gold';
                cardBg = 'from-gold/10 via-black/40 to-gold/10';
                glowStyle = 'shadow-[0_0_14px_rgba(232,184,75,0.15)]';
              } else if (rank === 2) {
                rankBadgeColor = 'bg-gradient-to-r from-slate-100 via-white to-slate-200 text-black font-black border-white shadow-[0_0_10px_rgba(255,255,255,0.5)]';
                cardBorderColor = 'border-gold/50 hover:border-gold/75';
              } else if (rank === 3) {
                rankBadgeColor = 'bg-gradient-to-r from-orange-500 via-amber-600 to-orange-600 text-white font-black border-orange-300 shadow-[0_0_10px_rgba(249,115,22,0.4)]';
                cardBorderColor = 'border-gold/40 hover:border-gold/65';
              }

              return (
                <motion.div
                  key={digit}
                  layoutId={`${type}-${title}-${digit}`}
                  className={`bg-gradient-to-b ${cardBg} border ${cardBorderColor} ${glowStyle} rounded-xl p-3 flex flex-col justify-between items-center text-center transition-all duration-300 relative group overflow-hidden cursor-pointer`}
                  whileHover={{ y: -3, scale: 1.02 }}
                >
                  {/* Decorative faint grid lines in background */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(232,184,75,0.06)_0%,transparent_70%)]" />

                  <div className="w-full flex justify-between items-center gap-1.5">
                    <span className={`text-[11px] sm:text-xs px-2.5 py-0.5 rounded-full border ${rankBadgeColor} font-sans tracking-wide shrink-0`}>
                      อันดับ {rank}
                    </span>
                    <span className="text-[11.5px] text-cream font-mono font-bold drop-shadow">
                      {pct}%
                    </span>
                  </div>

                  <div className="my-2 relative">
                    <span className={`text-4xl font-mono font-extrabold block transition-all group-hover:scale-110 duration-300 ${
                      rank === 1 ? 'text-gold-bright drop-shadow-[0_2px_5px_rgba(0,0,0,0.65)]' : 'text-white'
                    }`}>
                      {digit}
                    </span>
                  </div>

                  <div className="w-full mt-1">
                    <div className="text-sm font-extrabold text-white font-mono">{count} <span className="text-[11px] text-cream/80 font-semibold">ครั้ง</span></div>
                    {/* Visual filled horizontal gauge line at bottom of individual card */}
                    <div className="w-full bg-black/70 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${isTop ? 'bg-gradient-to-r from-gold to-red-bright' : 'bg-gradient-to-r from-gold to-jade-bright'}`}
                        style={{ width: `${ratio * 100}%` }}
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#120504] bg-radial-gradient from-[#23100D] via-[#120504] to-[#0A0202] text-cream selection:bg-gold selection:text-red-deep py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* UPPER BORDER TICKET PATTERN / HEADER */}
        <div className="relative bg-gradient-to-r from-red-deep via-red-bright to-red-deep border-2 border-gold rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden">
          {/* Decorative overlay grids & frames */}
          <div className="absolute inset-1 border border-gold-bright/30 rounded-2xl pointer-events-none" />
          <div className="absolute -top-12 -left-12 w-48 h-48 bg-gold/5 rounded-full blur-2xl" />
          <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-red-bright/10 rounded-full blur-2xl" />
          
          <div className="relative flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-center md:text-left space-y-2">
              <div className="flex items-center justify-center md:justify-start gap-2 text-gold-bright font-mono text-xs font-bold tracking-[0.25em] uppercase">
                <Sparkles className="w-4 h-4 animate-pulse" />
                สลากกินแบ่งรัฐบาล • ย้อนหลัง 33 ปี
              </div>
              <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-gold-bright tracking-tight drop-shadow-md">
                วิเคราะห์สถิติหวยไทย
              </h1>
              <p className="text-sm text-white/95 max-w-xl font-normal leading-relaxed">
                เครื่องมือเจาะลึกสถิติตัวเลขเพื่อคอหวยตัวจริง ปรับเปลี่ยนการแสดงผลจาก <b className="text-gold-bright font-extrabold underline decoration-gold/30">กราฟแท่งแบบเดิม</b> สู่ <b className="text-gold-bright font-extrabold underline decoration-gold/30">การ์ดสถิติตัวเลขรายหลัก (0-9)</b> ที่อ่านง่ายและสวยงามที่สุด
              </p>
            </div>
            
            {/* Quick Stat Pill */}
            <div className="bg-black/45 border border-gold/40 rounded-2xl p-4 text-center md:text-right min-w-[200px] backdrop-blur-md">
              <div className="text-xs text-gold font-mono tracking-widest uppercase font-bold">งวดในฐานข้อมูล</div>
              <div className="text-3xl sm:text-4xl font-mono font-bold text-gold-bright mt-1">
                {DATA.length}
              </div>
              <div className="text-xs text-cream/80 mt-1.5 font-medium">ตั้งแต่ปี พ.ศ. 2533 ถึง ปัจจุบัน</div>
            </div>
          </div>
        </div>

        {/* CONTROLS & FILTER PANEL */}
        <div className="bg-gradient-to-b from-[#25100D] to-[#1C0A08] border border-gold/35 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 border-b border-gold/20 pb-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-bright animate-ping" />
              <h2 className="font-display font-bold text-gold-bright text-xl flex items-center gap-2">
                <Filter className="w-4 h-4 text-gold" />
                เงื่อนไขการกรองสถิติ
              </h2>
            </div>
            { (selDate !== 'all' || selDow !== 'all' || selMonth !== 'all') && (
              <button 
                onClick={handleResetFilters}
                className="text-xs text-gold-bright hover:text-white flex items-center gap-1.5 transition duration-150 bg-gold/15 px-3 py-1.5 rounded-lg border border-gold/45 hover:bg-gold/25 font-bold shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Reset ตัวกรองทั้งหมด
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Date Select */}
            <div className="space-y-1.5">
              <label className="text-xs text-cream font-bold flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-gold" /> วันที่ออกรางวัล
              </label>
              <div className="relative">
                <select 
                  value={selDate}
                  onChange={(e) => setSelDate(e.target.value)}
                  className="w-full bg-black/80 text-gold-bright font-extrabold border border-gold/40 hover:border-gold rounded-xl px-4 py-2.5 outline-none transition cursor-pointer appearance-none text-sm shadow-inner"
                >
                  <option value="all">ทุกวันที่</option>
                  <option value="1">วันที่ 1</option>
                  <option value="2">วันที่ 2</option>
                  <option value="15">วันที่ 15</option>
                  <option value="16">วันที่ 16</option>
                  <option value="17">วันที่ 17</option>
                  <option value="30">วันที่ 30</option>
                  <option value="31">วันที่ 31</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gold pointer-events-none text-xs">▼</div>
              </div>
            </div>

            {/* Day of the Week Select */}
            <div className="space-y-1.5">
              <label className="text-xs text-cream font-bold flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-gold" /> วันในสัปดาห์
              </label>
              <div className="relative">
                <select 
                  value={selDow}
                  onChange={(e) => setSelDow(e.target.value)}
                  className="w-full bg-black/80 text-gold-bright font-extrabold border border-gold/40 hover:border-gold rounded-xl px-4 py-2.5 outline-none transition cursor-pointer appearance-none text-sm shadow-inner"
                >
                  <option value="all">ทุกวันในสัปดาห์</option>
                  {DOW_TH.map((day, idx) => (
                    <option key={idx} value={idx}>{day}</option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gold pointer-events-none text-xs">▼</div>
              </div>
            </div>

            {/* Month Select */}
            <div className="space-y-1.5">
              <label className="text-xs text-cream font-bold flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-gold" /> เดือนที่ออกรางวัล
              </label>
              <div className="relative">
                <select 
                  value={selMonth}
                  onChange={(e) => setSelMonth(e.target.value)}
                  className="w-full bg-black/80 text-gold-bright font-extrabold border border-gold/40 hover:border-gold rounded-xl px-4 py-2.5 outline-none transition cursor-pointer appearance-none text-sm shadow-inner"
                >
                  <option value="all">ทุกเดือน</option>
                  {MONTH_TH.map((mName, idx) => {
                    if (idx === 0) return null;
                    return <option key={idx} value={idx}>{mName}</option>;
                  })}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gold pointer-events-none text-xs">▼</div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-gold/15">
            <div className="flex items-center gap-2">
              <span className="text-xs text-cream font-bold">เรียงข้อมูลตัวเลขตาม:</span>
              <div className="inline-flex rounded-lg bg-black/60 p-0.5 border border-gold/25">
                <button
                  onClick={() => setSortMode('frequency')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                    sortMode === 'frequency' 
                      ? 'bg-gold text-red-deep' 
                      : 'text-gold-bright hover:text-white'
                  }`}
                >
                  ออกมากที่สุดก่อน
                </button>
                <button
                  onClick={() => setSortMode('digit')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                    sortMode === 'digit' 
                      ? 'bg-gold text-red-deep' 
                      : 'text-gold-bright hover:text-white'
                  }`}
                >
                  เรียงเลข 0-9
                </button>
              </div>
            </div>

            <div className="bg-gold/15 border border-gold/40 rounded-xl px-4 py-1.5 text-xs text-white font-extrabold flex items-center gap-1.5 shadow-sm shadow-gold/5">
              งวดที่ตรงเงื่อนไขของคุณ: <b className="text-gold-bright text-base font-mono font-extrabold">{filteredDraws.length}</b> งวด
            </div>
          </div>
        </div>

        {/* COMBINATION LOOKUP CHECKER / LUCKY NUMBER SEARCH */}
        <div className="bg-gradient-to-r from-[#200A08] to-[#1E0907] border border-gold/25 rounded-2xl p-5 shadow-xl">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gold/15 border border-gold/30 rounded-xl text-gold-bright shadow-inner">
                <Search className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-gold-bright text-lg">เครื่องมือค้นหาเลขสองตัว (เลขเด็ดของคุณ)</h3>
                <p className="text-xs text-cream/90 font-medium mt-1">พิมพ์เลขสองตัวที่คุณสนใจเพื่อดูประวัติความถี่ที่เคยออกรางวัลทั้งหมด</p>
              </div>
            </div>

            <div className="w-full md:w-auto flex items-center gap-2">
              <div className="relative flex-1 md:w-32">
                <input 
                  type="text" 
                  maxLength={2}
                  placeholder="เช่น 96"
                  value={searchNum}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, '');
                    setSearchNum(val);
                  }}
                  className="w-full text-center bg-black/80 border-2 border-gold/50 text-xl font-mono font-extrabold text-gold-bright placeholder-gold/50 rounded-xl py-2 focus:outline-none focus:border-gold-bright transition-all shadow-inner shadow-gold/5"
                />
              </div>
              {searchNum.length === 2 && (
                <button 
                  onClick={() => setSearchNum('')}
                  className="text-xs text-cream hover:text-white bg-black/50 hover:bg-black/70 px-3 py-2.5 rounded-xl border border-gold/30 transition font-bold shadow-sm"
                >
                  ล้างค่า
                </button>
              )}
            </div>
          </div>

          {/* Checker results card */}
          <AnimatePresence mode="wait">
            {combinationStats && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-4 bg-black/60 border border-gold/35 rounded-xl p-5 shadow-inner"
              >
                <div className="text-center sm:text-left">
                  <div className="text-xs text-cream font-bold">ผลการวิเคราะห์เลข</div>
                  <div className="text-3xl font-mono font-bold text-gold-bright mt-0.5">{searchNum}</div>
                </div>
                
                <div className="text-center border-t sm:border-t-0 sm:border-l border-gold/15 pt-3 sm:pt-0 sm:pl-4">
                  <div className="text-xs text-cream font-bold">รวมออกทั้งหมด</div>
                  <div className="text-2xl font-mono font-extrabold text-white mt-0.5">{combinationStats.total} <span className="text-xs font-semibold text-cream">ครั้ง</span></div>
                </div>

                <div className="text-center border-t sm:border-t-0 sm:border-l border-gold/15 pt-3 sm:pt-0 sm:pl-4">
                  <div className="text-xs text-cream font-bold flex items-center justify-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-bright shadow-[0_0_6px_rgba(224,48,58,0.5)]" /> บน / ล่าง
                  </div>
                  <div className="text-lg font-mono font-extrabold text-white mt-1">
                    <span className="text-red-bright font-extrabold drop-shadow">{combinationStats.topCount}</span> บน • <span className="text-jade-bright font-extrabold drop-shadow">{combinationStats.botCount}</span> ล่าง
                  </div>
                </div>

                <div className="text-center border-t sm:border-t-0 sm:border-l border-gold/15 pt-3 sm:pt-0 sm:pl-4">
                  <div className="text-xs text-cream font-bold">ออกงวดล่าสุดเมื่อ</div>
                  <div className="text-base font-bold text-gold-bright mt-2 font-display drop-shadow">{combinationStats.lastDrawn}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* SECTION 1: COMBINED DIGITS FREQUENCY CARDS (0-9) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-gold-bright" />
            <h2 className="font-display font-bold text-xl text-gold-bright">
              สถิติความถี่ตัวเลขหลัก (นับรวมทุกหลัก)
            </h2>
            <span className="text-xs bg-gold/10 text-gold-bright border border-gold/20 px-2.5 py-0.5 rounded-full">
              สรุป 0-9
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {renderDigitCards(topCombinedTally, 'top', '2 ตัวบน (ทุกตำแหน่ง)', 'ความถี่การออกเลข 0-9 รวมทั้งหลักสิบและหลักหน่วย')}
            {renderDigitCards(botCombinedTally, 'bottom', '2 ตัวล่าง (ทุกตำแหน่ง)', 'ความถี่การออกเลข 0-9 รวมทั้งหลักสิบและหลักหน่วย')}
          </div>
        </div>

        {/* SECTION 2: SEPARATE POSITIONAL CARDS (TENS vs UNITS) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-gold-bright" />
            <h2 className="font-display font-bold text-xl text-gold-bright">
              สถิติตัวเลขรายหลักแยกตำแหน่ง (สิบ & หน่วย)
            </h2>
            <span className="text-xs bg-gold/10 text-gold-bright border border-gold/20 px-2.5 py-0.5 rounded-full">
              การ์ดสถิติความถี่
            </span>
          </div>

          {/* Top 2 digits position breakdown */}
          <div className="space-y-4">
            <div className="bg-red-deep/15 border border-red-bright/20 rounded-xl px-4 py-2 text-xs text-red-bright inline-flex items-center gap-1.5 font-bold">
              <span className="w-2 h-2 rounded-full bg-red-bright animate-pulse" /> เลขรางวัล 2 ตัวบน
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {renderDigitCards(topTensTally, 'top', 'หลักสิบ (บน)', 'วิเคราะห์เลขตัวหน้าสุดที่ออกรางวัล 2 ตัวบน')}
              {renderDigitCards(topUnitsTally, 'top', 'หลักหน่วย (บน)', 'วิเคราะห์เลขตัวหลังสุดที่ออกรางวัล 2 ตัวบน')}
            </div>
          </div>

          {/* Bottom 2 digits position breakdown */}
          <div className="space-y-4 pt-2">
            <div className="bg-jade/15 border border-jade-bright/20 rounded-xl px-4 py-2 text-xs text-jade-bright inline-flex items-center gap-1.5 font-bold">
              <span className="w-2 h-2 rounded-full bg-jade-bright animate-pulse" /> เลขรางวัล 2 ตัวล่าง
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {renderDigitCards(botTensTally, 'bottom', 'หลักสิบ (ล่าง)', 'วิเคราะห์เลขตัวหน้าสุดที่ออกรางวัล 2 ตัวล่าง')}
              {renderDigitCards(botUnitsTally, 'bottom', 'หลักหน่วย (ล่าง)', 'วิเคราะห์เลขตัวหลังสุดที่ออกรางวัล 2 ตัวล่าง')}
            </div>
          </div>
        </div>

        {/* HISTORIC DRAWING LOG TABLE */}
        <div className="space-y-3 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gold-bright" />
              <h2 className="font-display font-bold text-xl text-gold-bright">ผลการออกรางวัลย้อนหลัง</h2>
              <span className="text-xs bg-gold/20 text-gold-bright border border-gold/45 px-2.5 py-1 rounded-full font-mono font-bold shadow-sm">
                {filteredDraws.length} งวดที่ตรงเงื่อนไข
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-b from-[#2A1410] to-[#1F0D0B] border border-gold/25 rounded-2xl overflow-hidden shadow-2xl">
            {filteredDraws.length === 0 ? (
              <div className="text-center py-16 text-cream/80">
                <HelpCircle className="w-12 h-12 mx-auto text-gold-deep/50 mb-3" />
                <p className="text-lg font-bold text-gold-bright">ไม่พบงวดรางวัลตามเงื่อนไขที่เลือก</p>
                <p className="text-xs text-cream/70 mt-1 font-medium">กรุณาลองเปลี่ยนวันที่ วันในสัปดาห์ หรือเดือนตัวกรองด้านบน</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-red-deep border-b-2 border-gold text-gold-bright font-display text-sm tracking-wide font-bold">
                        <th className="py-4 px-6 font-bold">วันที่ออกสลากรางวัล</th>
                        <th className="py-4 px-6 font-bold">วันในสัปดาห์</th>
                        <th className="py-4 px-6 font-bold text-center">รางวัล 2 ตัวบน</th>
                        <th className="py-4 px-6 font-bold text-center">รางวัล 2 ตัวล่าง</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold/15 font-sans">
                      {paginatedDraws.map((row, index) => {
                        const thaiYear = row.year + 543;
                        const formattedDate = `${row.day} ${MONTH_TH[row.month]} ${thaiYear}`;
                        const dayOfWeekName = DOW_TH[row.dow];

                        return (
                          <motion.tr 
                            key={row.isoDate} 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: index * 0.03 }}
                            className="hover:bg-white/5 transition duration-150 group"
                          >
                            <td className="py-4 px-6 font-bold text-white group-hover:text-gold-bright transition text-sm sm:text-base">
                              {formattedDate}
                            </td>
                            <td className="py-4 px-6">
                              <span className="text-xs sm:text-sm bg-black/60 border border-gold/30 text-white rounded-lg px-3 py-1 font-bold font-sans">
                                วัน{dayOfWeekName}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="inline-block bg-gradient-to-r from-red-deep to-red-bright border border-gold-bright text-white font-mono font-extrabold text-base tracking-widest rounded-xl px-4 py-1.5 shadow-lg">
                                {row.top2}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="inline-block bg-gradient-to-r from-[#1b3f2e] to-jade-bright border border-gold text-white font-mono font-extrabold text-base tracking-widest rounded-xl px-4 py-1.5 shadow-lg">
                                {row.bot2}
                              </span>
                            </td>
                          </motion.tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* PAGINATION CONTROLS */}
                {totalPages > 1 && (
                  <div className="bg-black/55 border-t border-gold/20 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span className="text-xs sm:text-sm text-cream font-bold">
                      แสดงหน้าที่ <b className="text-gold-bright font-mono font-bold">{currentPage}</b> จากทั้งหมด <b className="text-gold-bright font-mono font-bold">{totalPages}</b> หน้า
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="p-2 bg-gold/15 border border-gold/45 hover:bg-gold/25 text-gold-bright disabled:opacity-30 disabled:pointer-events-none rounded-xl transition shadow-sm font-bold"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                          let pageNum = i + 1;
                          if (currentPage > 3 && totalPages > 5) {
                            pageNum = currentPage - 3 + i;
                            if (pageNum + (4 - i) > totalPages) {
                              pageNum = totalPages - 4 + i;
                            }
                          }
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setCurrentPage(pageNum)}
                              className={`w-9 h-9 font-mono text-sm font-extrabold rounded-lg border transition ${
                                currentPage === pageNum 
                                  ? 'bg-gold border-gold text-red-deep shadow-md' 
                                  : 'bg-gold/15 border-gold/30 text-gold-bright hover:bg-gold/25'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="p-2 bg-gold/15 border border-gold/45 hover:bg-gold/25 text-gold-bright disabled:opacity-30 disabled:pointer-events-none rounded-xl transition shadow-sm font-bold"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <footer className="text-center text-xs text-cream/70 font-medium space-y-2 pt-6 border-t border-gold/20">
          <p>จัดทำสถิติขึ้นเพื่อการศึกษาความน่าจะเป็นทางคณิตศาสตร์จากผลสลากกินแบ่งรัฐบาลไทยย้อนหลัง 33 ปี (2533 - 2024)</p>
          <p>© สงวนลิขสิทธิ์ระบบโปรแกรมวิเคราะห์ข้อมูลการ์ดสถิติหวยไทย</p>
        </footer>

      </div>
    </div>
  );
}
