
import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation, WithYouLogo } from '../App';
import { 
  MapPin, CheckCircle, Clock, Power, 
  ChevronLeft, ChevronRight, Calendar, 
  Users, ShieldCheck, Fingerprint, History, 
  Sun, Cloud, RefreshCw, Thermometer, MapPinned, UserCheck, Edit3, Save,
  ArrowRightLeft, Briefcase, Palmtree, Timer, Check, Globe, LogIn
} from 'lucide-react';
import { Employee } from '../types';

type DailyStatusType = 'normal' | 'late' | 'vacation' | 'absent' | 'trip';

interface DailyAttendance {
  type: DailyStatusType;
  in?: string;
  out?: string;
}

const KZ_HOLIDAYS: Record<string, string> = {
  '01-01': 'New Year',
  '01-02': 'New Year',
  '01-07': 'Orthodox Christmas',
  '03-08': 'International Women\'s Day',
  '03-21': 'Nauryz',
  '03-22': 'Nauryz',
  '03-23': 'Nauryz',
  '05-01': 'Unity Day',
  '05-07': 'Defender Day',
  '05-09': 'Victory Day',
  '07-06': 'Capital City Day',
  '08-30': 'Constitution Day',
  '10-25': 'Republic Day',
  '12-16': 'Independence Day',
};

// 카자흐스탄 키질로르다 시간을 가져오는 헬퍼 함수
const getKzTime = () => {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Qyzylorda" }));
};

const MobileAttendanceStatus: React.FC<{ viewDate: Date; setViewDate: (d: Date) => void }> = ({ viewDate, setViewDate }) => {
  const { employees } = useTranslation();
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  return (
    <div className="flex flex-col h-full bg-[#E0F7FA] animate-in fade-in duration-500">
      <div className="p-4 bg-white/80 backdrop-blur-md border-b border-sky-100 flex items-center justify-between">
        <button onClick={() => setViewDate(new Date(year, month - 1, 1))} className="p-1 hover:bg-sky-50 rounded-full"><ChevronLeft size={20} className="text-sky-700"/></button>
        <span className="font-black text-[14px] text-sky-900 tabular-nums uppercase tracking-tighter">{year}.{String(month + 1).padStart(2, '0')} HISTORY</span>
        <button onClick={() => setViewDate(new Date(year, month + 1, 1))} className="p-1 hover:bg-sky-50 rounded-full"><ChevronRight size={20} className="text-sky-700"/></button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar pb-20">
        {employees.slice(0, 15).map(emp => (
          <div key={emp.id} className="bg-white/90 p-4 rounded-[24px] border border-white shadow-sm flex justify-between items-center transition-transform active:scale-95">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-100 flex items-center justify-center text-sky-600 font-black text-xs shadow-inner">
                {emp.name.charAt(0)}
              </div>
              <div className="flex flex-col">
                <span className="text-[12px] font-black text-slate-800 tracking-tight">{emp.name}</span>
                <span className="text-[9px] text-slate-400 font-bold tabular-nums uppercase">{emp.empNo}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="flex flex-col items-end">
                <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">In</span>
                <span className="text-[11px] font-bold text-slate-700 tabular-nums">08:52</span>
              </div>
              <div className="w-px h-6 bg-slate-100 self-center"></div>
              <div className="flex flex-col items-end">
                <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest">Out</span>
                <span className="text-[11px] font-bold text-slate-700 tabular-nums">18:10</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AttendanceRegister: React.FC = () => {
  const { user } = useTranslation();
  const [time, setTime] = useState(getKzTime());
  
  useEffect(() => {
    const timer = setInterval(() => setTime(getKzTime()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleClockAction = (action: string) => {
    alert(`${action} 처리가 완료되었습니다.`);
  };

  // 카자흐스탄 국기색 기반 연한 하늘색
  const kzLightBlue = "#E0F7FA";
  // 진한 파란색 테마 컬러
  const kzDeepBlue = "#002B5B";

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative" style={{ backgroundColor: kzLightBlue }}>
      
      {/* 내부 앱 헤더 */}
      <div className="p-6 pt-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shadow-lg border border-white/50">
            <WithYouLogo size={24} />
          </div>
          <div className="flex flex-col">
            <span className="text-[14px] font-black text-slate-900 leading-none">IMS Mobile</span>
            <span className="text-[8px] font-bold text-sky-600 uppercase tracking-widest mt-1">KZ AUTHENTICATED</span>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[13px] font-black text-slate-900 tracking-tighter">{user.name}</span>
          <span className="px-2 py-0.5 bg-[#ccff00] text-slate-900 text-[8px] font-black uppercase rounded-full mt-1">
             {user.role}
          </span>
        </div>
      </div>

      {/* 메인 디지털 클락 영역 (배경을 진한 파란색으로 변경) */}
      <div className="px-6 py-2">
        <div className="rounded-[40px] p-8 text-center shadow-[0_20px_50px_rgba(0,43,91,0.4)] border-4 border-white/10 relative overflow-hidden group" style={{ backgroundColor: kzDeepBlue }}>
           <div className="absolute top-0 right-0 w-32 h-32 bg-blue-400/10 blur-3xl rounded-full pointer-events-none"></div>
           <p className="text-[9px] font-black text-sky-300 tracking-[0.5em] uppercase mb-4 animate-pulse">Kyzylorda Local Time</p>
           <h2 className="text-5xl font-black text-[#ccff00] font-digital tabular-nums tracking-widest drop-shadow-[0_0_15px_rgba(204,255,0,0.4)]">
             {time.toLocaleTimeString('ko-KR', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
           </h2>
           <p className="text-[11px] text-white/40 font-bold uppercase mt-5 tracking-[0.3em] flex items-center justify-center gap-3">
             <span className="h-px w-8 bg-white/10"></span>
             {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit' })}
             <span className="h-px w-8 bg-white/10"></span>
           </p>
        </div>
      </div>

      {/* 출퇴근 액션 버튼 */}
      <div className="flex-1 px-6 py-6 flex flex-col gap-4">
         <button 
           onClick={() => handleClockAction('출근')}
           className="w-full flex-1 bg-emerald-500 hover:bg-emerald-600 rounded-[32px] shadow-[0_15px_30px_rgba(16,185,129,0.3)] flex flex-col items-center justify-center text-white active:scale-95 transition-all group overflow-hidden relative border-b-8 border-emerald-700"
         >
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
            <LogIn size={32} strokeWidth={3} className="mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-[20px] font-black uppercase tracking-tighter">출근 인증</span>
            <span className="text-[9px] font-bold text-white/60 uppercase tracking-widest">Clock-In Protocol</span>
         </button>

         <button 
           onClick={() => handleClockAction('퇴근')}
           className="w-full flex-1 bg-rose-500 hover:bg-rose-600 rounded-[32px] shadow-[0_15px_30px_rgba(244,63,94,0.3)] flex flex-col items-center justify-center text-white active:scale-95 transition-all group overflow-hidden relative border-b-8 border-rose-700"
         >
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
            <Power size={32} strokeWidth={3} className="mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-[20px] font-black uppercase tracking-tighter">퇴근 인증</span>
            <span className="text-[9px] font-bold text-white/60 uppercase tracking-widest">Clock-Out Protocol</span>
         </button>

         <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => handleClockAction('지역외 출근')}
              className="h-20 border-2 border-white/10 rounded-[24px] flex flex-col items-center justify-center text-white active:scale-95 transition-all shadow-xl group"
              style={{ backgroundColor: kzDeepBlue }}
            >
               <MapPinned size={20} className="text-sky-400 mb-1 group-hover:rotate-12 transition-transform" />
               <span className="text-[10px] font-black uppercase">지역외 출근</span>
            </button>
            <button 
              onClick={() => handleClockAction('지역외 퇴근')}
              className="h-20 border-2 border-white/10 rounded-[24px] flex flex-col items-center justify-center text-white active:scale-95 transition-all shadow-xl group"
              style={{ backgroundColor: kzDeepBlue }}
            >
               <MapPinned size={20} className="text-rose-400 mb-1 group-hover:rotate-12 transition-transform" />
               <span className="text-[10px] font-black uppercase">지역외 퇴근</span>
            </button>
         </div>
      </div>

      {/* 하단 보안 알림 바 */}
      <div className="px-6 pb-12">
         <div className="bg-white/40 backdrop-blur-xl p-4 rounded-[28px] border border-white/60 flex items-center gap-4 shadow-lg">
            <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
               <ShieldCheck size={20} />
            </div>
            <div>
               <p className="text-[9px] font-black text-sky-800 uppercase tracking-widest leading-none mb-1">Secure ID Protected</p>
               <p className="text-[10px] font-bold text-slate-600 leading-tight">GPS 및 생체 데이터 암호화 완료</p>
            </div>
         </div>
      </div>
    </div>
  );
};

const Attendance: React.FC = () => {
  const { attendanceSubTab } = useTranslation();
  const [viewDate, setViewDate] = useState(getKzTime());
  const [time, setTime] = useState(getKzTime());

  useEffect(() => {
    const timer = setInterval(() => setTime(getKzTime()), 60000);
    return () => clearInterval(timer);
  }, []);

  const kzDeepBlue = "#002B5B";

  return (
    <div className="w-full flex flex-col items-center justify-center py-6 min-h-[800px]">
      
      {/* 50% 축소 디자인을 위한 스마트폰 목업 프레임 (배경을 진한 파란색으로 변경) */}
      <div className="relative w-[360px] h-[740px] rounded-[60px] border-[12px] border-white/5 shadow-[0_60px_120px_-20px_rgba(0,43,91,0.6)] flex flex-col overflow-hidden ring-4 ring-white/5 scale-90 md:scale-100 transition-transform" style={{ backgroundColor: kzDeepBlue }}>
        
        {/* 상태바 (노치 시뮬레이션) */}
        <div className="absolute top-0 inset-x-0 h-8 flex items-center justify-between px-10 z-50 pointer-events-none">
           <span className="text-[11px] text-sky-100/60 font-black tabular-nums">{time.getHours()}:{time.getMinutes().toString().padStart(2, '0')}</span>
           <div className="w-24 h-6 rounded-b-3xl" style={{ backgroundColor: kzDeepBlue }}></div>
           <div className="flex gap-1.5 items-center">
              <div className="w-3.5 h-3.5 bg-white/10 rounded-full flex items-center justify-center">
                 <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
              </div>
              <Globe size={10} className="text-sky-100 opacity-30" />
           </div>
        </div>

        {/* 폰 화면 캔버스 */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {attendanceSubTab === 'register' ? (
            <AttendanceRegister />
          ) : (
            <MobileAttendanceStatus viewDate={viewDate} setViewDate={setViewDate} />
          )}

          {/* 홈 인디케이터 (iPhone style) */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-black/10 rounded-full"></div>
        </div>
      </div>

      {/* 가이드 문구 (No Print) */}
      <div className="mt-8 no-print text-center px-6">
         <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">Kyzylorda Time-Sync Mobile System v4.1</p>
         <p className="text-[13px] font-bold text-slate-500">카자흐스탄 현지 시간에 맞춰 실시간 인증 프로토콜이 가동 중입니다.</p>
      </div>
    </div>
  );
};

export default Attendance;
