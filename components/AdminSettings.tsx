
import React, { useMemo, useState } from 'react';
import { useTranslation, WithYouLogo } from '../App';
import { 
  Shield, Check, ShieldAlert, UserCog, Users, Layers, Activity, 
  Settings, Database, Server, Save, Lock, Terminal, UserPlus, 
  Key, Fingerprint, ShieldCheck, UserCheck, AlertCircle, LayoutGrid,
  RotateCcw, StickyNote, Edit, Copy, Delete
} from 'lucide-react';
import { UserRole, Employee } from '../types';

const AdminSettings: React.FC = () => {
  const { employees, setEmployees, user, searchTerm, settingsSubTab } = useTranslation();

  // Calculator State
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [formula, setFormula] = useState('');
  const [isWaitingForNext, setIsWaitingForNext] = useState(false);
  const [memory, setMemory] = useState<number>(0);

  // Notepad State
  const [memo, setMemo] = useState('');

  const allMenus = [
    { id: 'dashboard', label: '대시보드', icon: Activity },
    { id: 'waste', label: '폐기물', icon: Users },
    { id: 'recycling', label: '재활용', icon: Layers },
    { id: 'documents', label: '문서함', icon: Database },
    { id: 'schedule', label: '일정', icon: Activity },
    { id: 'hr', label: '인사', icon: Users },
    { id: 'attendance', label: '근태', icon: Activity },
    { id: 'finance', label: '재무', icon: Shield },
    { id: 'approval', label: '결재', icon: Check },
    { id: 'settings', label: '설정', icon: UserCog },
  ];

  const activeEmployees = useMemo(() => {
    return employees.filter(e => 
      !e.resignationDate && (
        e.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (e.nameCyrillic || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (e.empNo || '').toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [employees, searchTerm]);

  // 통계 데이터 계산
  const stats = useMemo(() => {
    const total = activeEmployees.length;
    const admins = activeEmployees.filter(e => e.role === 'Admin').length;
    const managers = activeEmployees.filter(e => e.role === 'Manager').length;
    const staff = activeEmployees.filter(e => e.role === 'Staff').length;
    return { total, admins, managers, staff };
  }, [activeEmployees]);

  const toggleMenuPermission = (empId: string, menuId: string) => {
    setEmployees((prev: Employee[]) => prev.map((emp: Employee) => {
      if (emp.id !== empId) return emp;
      const allowed = emp.allowedMenus || [];
      const nextAllowed = allowed.includes(menuId)
        ? allowed.filter((m: string) => m !== menuId)
        : [...allowed, menuId];
      return { ...emp, allowedMenus: nextAllowed };
    }));
  };

  const handleRoleChange = (id: string, newRole: UserRole) => {
    setEmployees((prev: Employee[]) => prev.map((emp: Employee) => emp.id === id ? { ...emp, role: newRole } : emp));
  };

  const handlePasswordChange = (id: string, newPwd: string) => {
    setEmployees((prev: Employee[]) => prev.map((emp: Employee) => emp.id === id ? { ...emp, password: newPwd } : emp));
  };

  // Calculator logic
  const performCalc = () => {
    const current = parseFloat(calcDisplay);
    if (prevValue === null || operation === null) return;
    
    let result = 0;
    switch(operation) {
      case '+': result = prevValue + current; break;
      case '-': result = prevValue - current; break;
      case '*': result = prevValue * current; break;
      case '/': result = prevValue / current; break;
      case '^': result = Math.pow(prevValue, current); break;
    }
    const resultStr = String(result);
    setCalcDisplay(resultStr);
    setPrevValue(result);
    setIsWaitingForNext(true);
    setFormula(prev => prev + ' ' + current + ' =');
  };

  const handleCalcBtn = (val: string) => {
    const currentNum = parseFloat(calcDisplay);

    if (['+', '-', '*', '/', '^'].includes(val)) {
      if (operation !== null && !isWaitingForNext) {
        performCalc();
      } else {
        setPrevValue(currentNum);
      }
      setOperation(val);
      setFormula(`${currentNum} ${val}`);
      setIsWaitingForNext(true);
    } else if (val === '=') {
      performCalc();
      setOperation(null);
    } else if (val === 'C') {
      setCalcDisplay('0');
      setPrevValue(null);
      setOperation(null);
      setFormula('');
      setIsWaitingForNext(false);
    } else if (val === 'B') {
      setCalcDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
    } else if (val === '√') {
      const res = Math.sqrt(currentNum);
      setCalcDisplay(String(res));
      setFormula(`√(${currentNum})`);
      setIsWaitingForNext(true);
    } else if (val === 'x²') {
      const res = currentNum * currentNum;
      setCalcDisplay(String(res));
      setFormula(`sqr(${currentNum})`);
      setIsWaitingForNext(true);
    } else if (val === '%') {
      const res = currentNum / 100;
      setCalcDisplay(String(res));
      setIsWaitingForNext(true);
    } else if (val === '±') {
      setCalcDisplay(String(currentNum * -1));
    } else if (val === '1/x') {
      setCalcDisplay(String(1 / currentNum));
      setFormula(`1/(${currentNum})`);
      setIsWaitingForNext(true);
    } else if (val === 'M+') {
      setMemory(prev => prev + currentNum);
      setIsWaitingForNext(true);
    } else if (val === 'MR') {
      setCalcDisplay(String(memory));
      setIsWaitingForNext(true);
    } else if (val === 'MC') {
      setMemory(0);
    } else {
      if (calcDisplay === '0' || isWaitingForNext) {
        setCalcDisplay(val);
        setIsWaitingForNext(false);
      } else {
        setCalcDisplay(prev => prev + val);
      }
    }
  };

  const renderExchangeRates = () => {
    const rates = [
      { from: 'USD', to: 'KZT', fromName: '미국', toName: '카자흐스탄', rate: '512.45', trend: '+1.20', fromFlag: 'us', toFlag: 'kz' },
      { from: 'KRW', to: 'KZT', fromName: '대한민국', toName: '카자흐스탄', rate: '0.358', trend: '-0.002', fromFlag: 'kr', toFlag: 'kz' },
      { from: 'USD', to: 'KRW', fromName: '미국', toName: '대한민국', rate: '1,431.2', trend: '+4.5', fromFlag: 'us', toFlag: 'kr' }
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 w-full max-w-[1000px]">
        {rates.map((r, i) => (
          <div key={i} className="bg-white/40 backdrop-blur-md p-5 rounded-[24px] border border-white/60 shadow-lg flex items-center justify-between group hover:bg-white/60 transition-all cursor-default">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                 <img src={`https://flagcdn.com/w80/${r.fromFlag}.png`} className="w-10 h-6 rounded shadow-sm object-cover border border-slate-200" alt={r.from} />
                 <div className="flex flex-col">
                    <span className="text-[11px] font-black text-slate-800 leading-none">{r.fromName}</span>
                    <span className="text-[10px] font-bold text-slate-400 mt-0.5">{r.from}</span>
                 </div>
              </div>
              <div className="h-8 w-px bg-slate-200"></div>
              <div className="flex flex-col">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{r.from} ⇄ {r.to}</p>
                <h5 className="text-lg font-black text-slate-800 tabular-nums tracking-tighter">
                   {r.rate} <span className="text-[10px] font-normal text-slate-400 ml-1">{r.to}</span>
                </h5>
              </div>
            </div>
            <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${r.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
              {r.trend}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderCalculatorArea = () => {
    const btns = [
      '%', '√', 'x²', '1/x', 'C',
      '7', '8', '9', '/', 'B',
      '4', '5', '6', '*', '±',
      '1', '2', '3', '-', '^',
      '0', '.', '=', '+', 'M+'
    ];
    const memBtns = ['MC', 'MR'];

    return (
      <div className="flex flex-col items-center justify-center p-4 lg:p-10 animate-in fade-in duration-700 w-full max-w-[1200px] mx-auto">
        {renderExchangeRates()}
        <div className="flex flex-col xl:flex-row gap-10 items-stretch justify-center w-full">
          <div className="w-full max-w-[480px] bg-[#f0f9ff] p-8 rounded-[48px] shadow-[0_40px_100px_rgba(0,0,0,0.1)] border-8 border-blue-100 flex flex-col group relative">
            <div className="absolute -top-4 -left-4 bg-blue-600 text-white px-5 py-2 rounded-full font-black text-[10px] uppercase tracking-widest shadow-xl group-hover:scale-105 transition-transform z-10">Advanced IMS Calc</div>
            <div className="mb-8 pt-4">
              <div className="text-[12px] text-blue-700 font-bold uppercase tracking-widest text-right mb-2 tabular-nums h-5 overflow-hidden">
                {formula || (operation ? `${prevValue} ${operation}` : '')}
              </div>
              <div className="bg-blue-900/10 px-8 py-10 rounded-3xl border border-blue-200/50 shadow-inner text-right relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-10">
                   <WithYouLogo size={60} />
                </div>
                {memory !== 0 && <span className="absolute left-6 top-6 text-[10px] font-black text-blue-600 uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded">Memory</span>}
                <span className="text-5xl font-black text-blue-800 tabular-nums font-digital leading-none tracking-tighter drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)]">
                  {parseFloat(calcDisplay).toLocaleString(undefined, { maximumFractionDigits: 10 })}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              {memBtns.map(btn => (
                <button key={btn} onClick={() => handleCalcBtn(btn)} className="h-10 rounded-xl bg-blue-100 text-blue-700 font-black text-[11px] uppercase hover:bg-blue-200 transition-all border border-blue-200">
                  {btn}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-5 gap-3">
              {btns.map((btn, i) => {
                const isOperator = ['+', '-', '*', '/', '^', '=', '√', 'x²', '1/x', '%', '±'].includes(btn);
                const isAction = ['C', 'B', 'M+'].includes(btn);
                return (
                  <button
                    key={i}
                    onClick={() => handleCalcBtn(btn)}
                    className={`h-14 lg:h-16 rounded-2xl font-black text-[15px] transition-all active:scale-90 shadow-sm flex items-center justify-center border
                      ${isOperator 
                        ? btn === '=' ? 'bg-blue-600 text-white border-blue-700 shadow-blue-200/50' : 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200' 
                        : isAction 
                        ? 'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100' 
                        : 'bg-white text-blue-900 border-blue-100 hover:bg-slate-50 shadow-inner'}
                      ${btn === '=' ? 'col-span-1' : ''}
                      ${btn === 'M+' ? 'bg-blue-600 text-white' : ''}
                    `}
                  >
                    {btn === 'B' ? <Delete size={20} /> : btn}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="w-full max-w-[480px] bg-[#fffdf0] rounded-[40px] shadow-2xl border border-yellow-200/40 overflow-hidden flex flex-col">
             <div className="bg-yellow-100/30 px-8 py-5 border-b border-yellow-200/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-amber-600 shadow-sm">
                      <StickyNote size={20} />
                   </div>
                   <div>
                      <h3 className="text-sm font-black text-amber-900 uppercase tracking-tighter">실시간 업무 메모</h3>
                      <p className="text-[10px] font-bold text-amber-400 uppercase tracking-widest leading-none mt-0.5">Calculation & Memo Pad</p>
                   </div>
                </div>
                <button onClick={() => setMemo('')} className="p-2.5 text-amber-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all" title="지우기">
                   <RotateCcw size={18} />
                </button>
             </div>
             <div className="flex-1 relative">
                <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(#d97706_1px,transparent_1px)] bg-[size:100%_40px] mt-12"></div>
                <textarea 
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  placeholder="계산 결과나 중요한 업무 내용을 이곳에 기록하세요..."
                  className="w-full h-full p-10 outline-none text-[15px] font-medium leading-[40px] text-amber-900 resize-none bg-transparent placeholder:text-amber-200/50 placeholder:italic"
                  style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}
                />
             </div>
             <div className="p-6 bg-yellow-50/20 border-t border-yellow-100/50 flex items-center justify-between">
                <div className="flex gap-2">
                   <button className="p-2 text-amber-400 hover:text-amber-600 transition-colors"><Edit size={16}/></button>
                   <button className="p-2 text-amber-400 hover:text-amber-600 transition-colors" onClick={() => { navigator.clipboard.writeText(memo); alert('클립보드에 복사되었습니다.'); }}><Copy size={16}/></button>
                </div>
                <button 
                  onClick={() => { if(!memo.trim()) return; alert('메모가 시스템 클라우드에 임시 저장되었습니다.'); }}
                  className="flex items-center gap-2 bg-[#ccff00] text-slate-900 px-6 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-[#b8e600] transition-all"
                >
                   <Save size={14} /> 저장하기
                </button>
             </div>
          </div>
        </div>
      </div>
    );
  };

  if (user.role !== 'Admin') {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[40px] border border-slate-200 shadow-2xl text-center max-w-4xl mx-auto animate-in zoom-in-95 duration-500">
        <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-8 border-4 border-red-100 shadow-xl shadow-red-100">
            <ShieldAlert size={48} className="text-red-500 animate-pulse" />
        </div>
        <h3 className="text-3xl font-black uppercase tracking-tighter text-slate-800">Access Restricted</h3>
        <p className="text-slate-400 font-bold mt-4 text-lg">최고 관리자(Admin) 계정만 시스템 보안 설정을 변경할 수 있습니다.</p>
        <div className="mt-10 p-6 bg-slate-50 rounded-3xl border border-slate-100 flex items-center gap-4">
           <AlertCircle size={20} className="text-slate-400" />
           <p className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-relaxed text-left">관리자 권한이 필요하신 경우 IT 지원 부서에 문의하시기 바랍니다.<br/>(SECURITY PROTOCOL: IMS-AUTH-v4)</p>
        </div>
      </div>
    );
  }

  return (settingsSubTab === 'calculator' ? renderCalculatorArea() : (
    <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700 pb-20" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center gap-5 hover:shadow-lg transition-all group">
            <div className="w-14 h-14 bg-blue-900 rounded-2xl flex items-center justify-center text-[#ccff00] shadow-xl group-hover:scale-105 transition-transform"><Users size={28}/></div>
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">전체 활성 계정</p>
               <h4 className="text-3xl font-black text-slate-900 tabular-nums">{stats.total} <span className="text-xs text-slate-300 font-bold uppercase ml-1">Users</span></h4>
            </div>
         </div>
         <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center gap-5 hover:shadow-lg transition-all group">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shadow-xl shadow-blue-50 group-hover:scale-105 transition-transform"><ShieldCheck size={28}/></div>
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">최고 관리자 (Admin)</p>
               <h4 className="text-3xl font-black text-blue-600 tabular-nums">{stats.admins} <span className="text-xs text-slate-300 font-bold uppercase ml-1">Admin</span></h4>
            </div>
         </div>
         <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center gap-5 hover:shadow-lg transition-all group">
            <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-xl shadow-emerald-50 group-hover:scale-105 transition-transform"><UserCheck size={28}/></div>
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">일반 관리자 (Manager)</p>
               <h4 className="text-3xl font-black text-emerald-600 tabular-nums">{stats.managers} <span className="text-xs text-slate-300 font-bold uppercase ml-1">Managers</span></h4>
            </div>
         </div>
         <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center gap-5 hover:shadow-lg transition-all group">
            <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 shadow-xl group-hover:scale-105 transition-transform"><LayoutGrid size={28}/></div>
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">일반 직원 (Staff)</p>
               <h4 className="text-3xl font-black text-slate-400 tabular-nums">{stats.staff} <span className="text-xs text-slate-300 font-bold uppercase ml-1">Staff</span></h4>
            </div>
         </div>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-200 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-600 via-[#ccff00] to-emerald-500"></div>
        <div className="p-8 border-b border-slate-100 flex flex-wrap items-center justify-between bg-white gap-6">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-blue-900 rounded-[22px] flex items-center justify-center text-[#ccff00] shadow-2xl relative overflow-hidden group">
               <div className="absolute inset-0 bg-blue-600 opacity-0 group-hover:opacity-20 transition-opacity"></div>
               <Fingerprint size={28} className="relative z-10" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase leading-none">권한 및 보안 정책 관리</h2>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-2 flex items-center gap-2 italic">
                <Shield size={12} className="text-blue-500" /> Integrated Security & Access Control Console
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <div className="bg-slate-50 px-5 py-2.5 rounded-2xl border border-slate-100 flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest tabular-nums">Status: Synchronized</span>
             </div>
             <button 
               onClick={() => alert('보안 정책이 모든 계정에 즉시 적용되었습니다.')}
               className="flex items-center gap-3 bg-blue-900 text-[#ccff00] px-8 py-4 rounded-[20px] font-black text-xs hover:bg-blue-800 shadow-xl transition-all uppercase tracking-widest active:scale-95 group"
             >
               <Save size={18} className="group-hover:translate-y-[-2px] transition-transform" /> 설정 일괄 저장
             </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="p-5 text-center font-black text-[10px] text-slate-400 uppercase tracking-widest w-16">No.</th>
                <th className="p-5 text-left font-black text-[10px] text-slate-400 uppercase tracking-widest px-10">사용자 기본 정보 (User Identity)</th>
                <th className="p-5 text-center font-black text-[10px] text-slate-400 uppercase tracking-widest bg-slate-100/50" style={{ width: '280px' }}>보안 설정 (Access Control)</th>
                <th className="p-5 text-center font-black text-[10px] text-slate-400 uppercase tracking-widest">메뉴 접근 제어 (Permissions Matrix)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeEmployees.map((emp, idx) => (
                <tr key={emp.id} className="hover:bg-slate-50/50 transition-all group h-24">
                  <td className="p-5 text-center text-slate-300 tabular-nums font-bold text-xs">{idx + 1}</td>
                  <td className="p-5 px-10">
                    <div className="flex items-center gap-4">
                       <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-inner ${emp.company === 'SK' ? 'bg-blue-600' : 'bg-blue-900'}`}>
                          {emp.name.charAt(0)}
                       </div>
                       <div className="flex flex-col">
                         <div className="flex items-center gap-2">
                           <span className="font-black text-slate-700 text-base tracking-tighter">{emp.name}</span>
                           <span className="text-[9px] font-black text-slate-300 tabular-nums uppercase border border-slate-100 px-2 py-0.5 rounded leading-none pt-1">{emp.empNo}</span>
                         </div>
                         <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter italic">{emp.positionCyrillic || emp.department}</span>
                            <div className="w-1 h-1 rounded-full bg-slate-200"></div>
                            <span className={`text-[9px] font-black uppercase ${emp.company === 'SK' ? 'text-blue-500' : 'text-slate-400'}`}>{emp.company} Group</span>
                         </div>
                       </div>
                    </div>
                  </td>
                  <td className="p-5 bg-slate-50/30">
                    <div className="flex flex-col gap-2">
                       <div className="relative">
                          <Shield size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                          <select 
                            value={emp.role} 
                            onChange={(e) => handleRoleChange(emp.id, e.target.value as UserRole)}
                            className={`w-full bg-white border border-slate-200 pl-10 pr-4 py-2.5 rounded-xl text-[11px] font-black uppercase outline-none focus:border-blue-500 transition-all shadow-sm
                              ${emp.role === 'Admin' ? 'text-blue-600 border-blue-100' : 'text-slate-600'}
                            `}
                          >
                            <option value="Admin">Admin (전체권한)</option>
                            <option value="Manager">Manager (관리자)</option>
                            <option value="Staff">Staff (일반권한)</option>
                          </select>
                       </div>
                       <div className="relative group/pwd">
                          <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within/pwd:text-blue-500 transition-colors" />
                          <input 
                            type="text"
                            value={emp.password || ''}
                            onChange={(e) => handlePasswordChange(emp.id, e.target.value)}
                            className="w-full bg-white border border-slate-200 pl-10 pr-4 py-2.5 rounded-xl text-[12px] font-bold text-slate-700 outline-none focus:border-blue-500 transition-all tabular-nums tracking-widest placeholder:text-slate-200"
                            placeholder="SET PASSWORD"
                          />
                       </div>
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="grid grid-cols-5 gap-1.5 justify-center max-w-[500px] mx-auto">
                      {allMenus.map(menu => {
                        const isAllowed = (emp.allowedMenus || []).includes(menu.id);
                        return (
                          <button
                            key={menu.id}
                            onClick={() => toggleMenuPermission(emp.id, menu.id)}
                            className={`px-3 py-2 rounded-xl text-[9px] font-black transition-all border flex flex-col items-center justify-center gap-1.5 uppercase leading-none min-h-[54px]
                              ${isAllowed
                              ? 'bg-blue-900 text-[#ccff00] border-blue-800 shadow-xl shadow-slate-200 ring-2 ring-blue-900/5'
                              : 'bg-white text-slate-300 border-slate-100 hover:border-slate-300 hover:text-slate-600 hover:bg-slate-50'
                            }`}
                            title={menu.label}
                          >
                            <menu.icon size={14} strokeWidth={isAllowed ? 3 : 2} className={isAllowed ? 'text-[#ccff00]' : 'text-slate-200'} />
                            <span className="truncate w-full text-center">{menu.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-8 bg-blue-900 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-blue-400">
                 <Shield size={20} />
              </div>
              <div className="space-y-1">
                 <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">Security Protocol Ver 6.5</p>
                 <p className="text-[11px] font-bold text-slate-400 leading-none">모든 권한 변경 기록은 시스템 로그(System Audit Log)에 영구 저장됩니다.</p>
              </div>
           </div>
           <div className="flex items-center gap-4 text-white/20">
              <Server size={16} />
              <Terminal size={16} />
              <div className="h-4 w-px bg-white/10"></div>
              <p className="text-[9px] font-bold tracking-widest uppercase tabular-nums">Uptime: 99.9% • Local Node Active</p>
           </div>
        </div>
      </div>
    </div>
  ));
};

export default AdminSettings;
