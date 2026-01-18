
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useTranslation, WithYouLogo } from '../App';
import { 
  ChevronLeft, ChevronRight, Printer, Calendar as CalendarIcon, 
  MapPin, Flag, Clock, CheckSquare, Search, Plus, Save, Trash2, X,
  Globe, RefreshCw
} from 'lucide-react';
import { ScheduleEvent } from '../types';

const KZ_HOLIDAYS: Record<string, { ko: string; ru: string; kz: string }> = {
  '01-01': { ko: '신정', ru: 'Новый год', kz: 'Жаңа жыл' },
  '01-02': { ko: '신정 연휴', ru: 'Новый год', kz: 'Жаңа жыл' },
  '01-07': { ko: '정교회 크리스마스', ru: 'Рождество Христово', kz: 'Рождество' },
  '03-08': { ko: '국제 여성의 날', ru: 'Международный женский день', kz: 'Халықаралық әйелдер күні' },
  '03-21': { ko: '나우르즈', ru: 'Наурыз мейрамы', kz: 'Наурыз мейрамы' },
  '03-22': { ko: '나우르즈', ru: 'Наурыз мейрамы', kz: 'Наурыз 메йрамы' },
  '03-23': { ko: '나우르즈 연휴', ru: 'Наурыз мейрамы', kz: 'Наурыз мейрамы' },
  '05-01': { ko: '단결의 날', ru: 'День единства народа Казахстана', kz: 'Қазақстан халқының бірлігі мерекесі' },
  '05-07': { ko: '조국 수호자의 날', ru: 'День защитника Отечества', kz: 'Отан қорғаушылар күні' },
  '05-09': { ko: '승리의 날', ru: 'День Победы', kz: 'Жеңіс күні' },
  '07-06': { ko: '수도의 날', ru: 'День Столицы', kz: 'Астана күні' },
  '08-30': { ko: '헌법의 날', ru: 'День Конституции РК', kz: 'ҚР Конституциясы күні' },
  '10-25': { ko: '공화국의 날', ru: 'День Республики', kz: 'Республика күні' },
  '12-16': { ko: '독립 기념일', ru: 'День Независимости', kz: 'Тәуелсіздік күні' },
};

const Schedule: React.FC = () => {
  const { scheduleSubTab, lang, t } = useTranslation();
  const [viewDate, setViewDate] = useState(new Date(2026, 1, 1)); 

  const [events, setEvents] = useState<ScheduleEvent[]>([
    { id: 'e1', date: '2026-02-04', title: '배사장님 귀국', category: 'Other' },
    { id: 'e2', date: '2026-02-04', title: '이사님 현장 방문', category: 'Inspection' },
    { id: 'e3', date: '2026-02-10', title: '부사장님 귀국', category: 'Other' },
    { id: 'e4', date: '2026-02-10', title: '출장자 입국', category: 'Other' },
    { id: 'e5', date: '2026-02-16', title: '본사 보고', category: 'Meeting' },
    { id: 'e6', date: '2026-02-16', title: '현장 안전 점검', category: 'Inspection' },
    { id: 'e7', date: '2026-02-22', title: '중장비 수리', category: 'Maintenance' },
    { id: 'e8', date: '2026-02-28', title: '아이디어 미팅', category: 'Meeting' },
    { id: 'e9', date: '2026-02-28', title: '결산 보고', category: 'Other' },
  ]);

  const [inputValues, setInputValues] = useState<Record<number, string>>({});

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => e.date === dateStr);
  };

  const handleAddEvent = (day: number) => {
    const title = inputValues[day];
    if (!title || !title.trim()) return;

    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const newEvent: ScheduleEvent = {
      id: `e-${Date.now()}`,
      date: dateStr,
      title: title.trim(),
      category: 'Other'
    };

    setEvents(prev => [...prev, newEvent]);
    setInputValues(prev => ({ ...prev, [day]: '' }));
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  const calendarData = useMemo(() => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const prevMonthLastDate = new Date(year, month, 0).getDate();
    
    const prevDays = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      prevDays.push({ day: prevMonthLastDate - i, type: 'prev' });
    }
    
    const currentDays = [];
    for (let d = 1; d <= daysInMonth; d++) {
      currentDays.push({ day: d, type: 'current' });
    }
    
    const nextDays = [];
    const remaining = 42 - (prevDays.length + currentDays.length);
    for (let i = 1; i <= remaining; i++) {
      nextDays.push({ day: i, type: 'next' });
    }
    
    return [...prevDays, ...currentDays, ...nextDays];
  }, [year, month]);

  const miniCalendarData = useMemo(() => {
    const nextMonth = new Date(year, month + 1, 1);
    const nmYear = nextMonth.getFullYear();
    const nmMonth = nextMonth.getMonth();
    const daysInMonth = new Date(nmYear, nmMonth + 1, 0).getDate();
    const firstDay = new Date(nmYear, nmMonth, 1).getDay();
    
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length < 35) cells.push(null);
    
    return { year: nmYear, month: nmMonth + 1, cells };
  }, [year, month]);

  const renderEventBadge = (event: ScheduleEvent) => {
    let colorClass = "bg-blue-600";
    if (event.category === 'Inspection') colorClass = "bg-green-600";
    if (event.category === 'Meeting') colorClass = "bg-blue-500";
    if (event.category === 'Maintenance') colorClass = "bg-emerald-600";
    if (event.title.includes('사장') || event.title.includes('귀국')) colorClass = "bg-red-500";
    if (event.title.includes('결산')) colorClass = "bg-amber-400 text-black";

    return (
      <div key={event.id} className={`flex items-center gap-1 px-1.5 py-0.5 ${colorClass} text-white rounded-[2px] mb-1 truncate shadow-sm`}>
        <div className="w-1.5 h-1.5 bg-white/40 rounded-full shrink-0"></div>
        <span className="text-[9px] font-bold tracking-tighter leading-none truncate">{event.title}</span>
      </div>
    );
  };

  const renderMonthly = () => {
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <div className="flex flex-col xl:flex-row gap-6 items-start animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="flex-1 bg-white border border-[#ddd] shadow-2xl overflow-hidden">
          <div className="p-8 flex justify-between items-end border-b border-[#ddd] bg-white">
             <div className="flex items-baseline gap-4">
                <span className="text-8xl font-black text-slate-900 leading-none tabular-nums tracking-tighter">
                  {String(month + 1).padStart(2, '0')}
                </span>
                <div className="flex flex-col">
                   <span className="text-2xl font-black text-slate-900 uppercase">월</span>
                   <span className="text-xl font-bold text-slate-300 tabular-nums">{String(year).slice(-2)} 년</span>
                </div>
             </div>
             <div className="flex flex-col items-end">
                <div className="bg-[#003876] p-4 mb-2 shadow-xl">
                   <WithYouLogo size={60} white />
                </div>
                <span className="text-[11px] font-black text-slate-400 tracking-[0.3em] uppercase">KYZYLORDA INTEGRATED IMS</span>
             </div>
          </div>

          <div className="grid grid-cols-7 bg-[#003876] text-white">
            {dayLabels.map((label, idx) => (
              <div key={label} className={`py-3 text-center text-[12px] font-black uppercase tracking-[0.2em] border-r border-white/5 last:border-none ${idx === 0 ? 'text-red-300' : ''}`}>
                {label}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 border-l border-[#ddd]">
            {calendarData.map((item, idx) => {
              const isCurrent = item.type === 'current';
              const d = item.day;
              const dateKey = `${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
              const holiday = isCurrent ? KZ_HOLIDAYS[dateKey] : null;
              const isSun = idx % 7 === 0;
              const dayEvents = isCurrent ? getEventsForDay(d) : [];

              return (
                <div key={idx} className={`min-h-[120px] border-r border-b border-[#ddd] p-2 hover:bg-slate-50 transition-all group relative ${!isCurrent ? 'bg-slate-50/50' : isSun || holiday ? 'bg-red-50/5' : 'bg-white'}`}>
                  <div className="flex justify-between items-start mb-1">
                    <div className={`text-[12px] font-bold tabular-nums ${!isCurrent ? 'text-slate-300' : isSun || holiday ? 'text-red-500' : 'text-slate-900'}`}>
                      {d}
                    </div>
                    {holiday && (
                      <span className="text-[8px] font-black text-red-500 bg-red-100 px-1 py-0.5 rounded-sm uppercase tracking-tighter">
                        {lang === 'ko' ? holiday.ko : holiday.ru}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 mt-1">
                    {dayEvents.map(e => renderEventBadge(e))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="w-full xl:w-[200px] flex flex-col gap-6 no-print">
           <div className="bg-[#003876] text-white p-3 text-center font-black text-[12px] tracking-widest uppercase shadow-lg">
              {String(miniCalendarData.year).slice(-2)}년 {miniCalendarData.month}월
           </div>
           <div className="bg-white border border-slate-300 p-2 shadow-sm">
              <div className="grid grid-cols-7 text-[8px] font-black text-center border-b border-slate-100 pb-2 mb-2 text-slate-400">
                 {['日', '月', '火', '수', '木', '金', '土'].map(d => <span key={d}>{d}</span>)}
              </div>
              <div className="grid grid-cols-7 text-[9px] font-bold text-center gap-y-1.5 tabular-nums">
                 {miniCalendarData.cells.map((cell, i) => (
                   <span key={i} className={cell === null ? 'text-transparent' : 'text-slate-600'}>
                     {cell || ''}
                   </span>
                 ))}
              </div>
           </div>

           <div className="bg-slate-50 border border-slate-200 p-3 rounded-none shadow-inner">
              <h4 className="inline-block bg-slate-900 text-white px-2 py-1 text-[8px] font-black uppercase tracking-widest mb-3 shadow-md">
                 이번 달 연휴
              </h4>
              <div className="space-y-2">
                 {Object.entries(KZ_HOLIDAYS)
                    .filter(([key]) => key.startsWith(String(month + 1).padStart(2, '0')))
                    .map(([date, h], i) => (
                   <div key={i} className="flex items-start gap-1.5 text-[9px] border-b border-dotted border-slate-300 pb-1.5 last:border-none group">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1 shrink-0"></div>
                      <div className="flex flex-col">
                        <span className="font-black text-slate-900 tabular-nums leading-tight">{date.split('-')[1]}일</span>
                        <span className="text-slate-500 font-bold group-hover:text-red-500 transition-colors leading-tight">{lang === 'ko' ? h.ko : h.ru}</span>
                      </div>
                   </div>
                 ))}
                 {Object.entries(KZ_HOLIDAYS).filter(([key]) => key.startsWith(String(month + 1).padStart(2, '0'))).length === 0 && (
                   <div className="text-[9px] text-slate-400 italic">공휴일 없음</div>
                 )}
              </div>
           </div>
        </div>
      </div>
    );
  };

  const renderDaily = () => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    return (
      <div className="max-w-[1200px] mx-auto animate-in fade-in slide-in-from-bottom-6 duration-700">
        <div className="bg-white p-10 rounded-none border border-slate-200 shadow-2xl overflow-hidden print:p-0 print:border-none print:shadow-none">
          <div className="flex items-center justify-between mb-10 no-print">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-[#00AFCA] rounded-none flex items-center justify-center text-white shadow-2xl border-b-4 border-blue-800">
                <CalendarIcon size={32} />
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-2xl uppercase tracking-tighter leading-none">일별 세부 업무 일정 (Daily Operations)</h4>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mt-2 italic">Scheduled entries will reflect on the monthly master report</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => alert('모든 변경사항이 시스템에 동기화되었습니다.')} className="px-10 py-4 bg-[#00AFCA] text-white font-black text-[11px] uppercase rounded-none hover:bg-[#008ba3] transition-all shadow-2xl shadow-cyan-100 flex items-center gap-3"><Save size={18} /> 저장</button>
            </div>
          </div>

          <div className="border border-[#ddd] rounded-none overflow-hidden shadow-xl">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#003876] text-white">
                  <th className="border border-white/10 p-5 w-32 font-black text-[13px] text-center uppercase tracking-widest">Date</th>
                  <th className="border border-white/10 p-5 font-black text-[13px] text-center uppercase tracking-widest">일정 등록 및 관리 (Memo / Events)</th>
                </tr>
              </thead>
              <tbody>
                {days.map((day) => {
                  const dayEvents = getEventsForDay(day);
                  const isSun = new Date(year, month, day).getDay() === 0;
                  const dateKey = `${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const holiday = KZ_HOLIDAYS[dateKey];

                  return (
                    <tr key={day} className="group hover:bg-blue-50/20 transition-all min-h-[80px]">
                      <td className={`border border-slate-200 p-4 text-center font-black text-[18px] w-32 tabular-nums transition-all ${isSun || holiday ? 'text-red-500 bg-red-50/30' : 'bg-slate-50/50 text-[#475569]'}`}>
                        <div className="flex flex-col items-center">
                          <span>{day}</span>
                          <span className="text-[10px] font-bold opacity-40 uppercase">{isSun ? 'SUN' : 'DAY'}</span>
                          {holiday && <span className="text-[8px] bg-red-500 text-white px-1 mt-1 rounded-sm">{lang === 'ko' ? '공휴일' : 'Holiday'}</span>}
                        </div>
                      </td>
                      <td className="border border-slate-200 p-6 relative">
                         <div className="flex flex-col gap-3">
                            <div className="flex flex-wrap gap-2">
                               {dayEvents.map(e => (
                                 <div key={e.id} className="bg-white px-4 py-2 rounded-none text-[11px] font-bold border-l-4 border-blue-600 shadow-md flex items-center gap-4 animate-in slide-in-from-left-2">
                                    <span className="text-slate-700">{e.title}</span>
                                    <button 
                                      onClick={() => handleDeleteEvent(e.id)}
                                      className="p-1 text-slate-300 hover:text-red-500 transition-colors"
                                    >
                                       <X size={14} />
                                    </button>
                                 </div>
                               ))}
                            </div>
                            
                            <div className="flex items-center gap-3 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                               <input 
                                 type="text"
                                 value={inputValues[day] || ''}
                                 onChange={(e) => setInputValues(prev => ({ ...prev, [day]: e.target.value }))}
                                 onKeyPress={(e) => e.key === 'Enter' && handleAddEvent(day)}
                                 className="flex-1 bg-slate-50 border-b-2 border-slate-200 px-4 py-2 outline-none text-[13px] font-bold text-slate-900 focus:border-blue-500 transition-all"
                                 placeholder="새 일정을 입력하세요... (Enter)"
                               />
                               <button 
                                 onClick={() => handleAddEvent(day)}
                                 className="p-2 bg-blue-600 text-white rounded-none shadow-lg hover:bg-blue-700 transition-all active:scale-95"
                               >
                                  <Plus size={20} />
                               </button>
                            </div>
                         </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-[1500px] mx-auto pb-20 animate-in fade-in duration-500" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
      <div className="bg-white border border-slate-200 shadow-xl rounded-none overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex flex-wrap items-center justify-between no-print bg-white gap-6">
             <div className="flex items-center gap-6">
                <div className="flex bg-slate-100 p-1.5 rounded-none shadow-inner border border-slate-200">
                  <button onClick={() => setViewDate(new Date(year, month - 1, 1))} className="p-2.5 hover:bg-white rounded-none transition-all text-slate-400 hover:text-slate-900"><ChevronLeft size={22}/></button>
                  <div className="px-10 flex flex-col items-center justify-center min-w-[200px]">
                    <span className="text-lg font-black text-slate-900 tracking-tighter uppercase tabular-nums">{String(year).slice(-2)}년 {month + 1}월</span>
                  </div>
                  <button onClick={() => setViewDate(new Date(year, month + 1, 1))} className="p-2.5 hover:bg-white rounded-none transition-all text-slate-400 hover:text-slate-900"><ChevronRight size={22}/></button>
                </div>
             </div>
        </div>

        <div className={`p-10 bg-[#f4f7fa] min-h-[900px]`}>
          {scheduleSubTab === 'monthly' ? renderMonthly() : renderDaily()}
        </div>
      </div>
    </div>
  );
};

export default Schedule;
