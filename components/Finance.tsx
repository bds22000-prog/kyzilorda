
import React, { useMemo, useState, useEffect } from 'react';
import { useTranslation, WithYouLogo } from '../App';
import { ChevronLeft, ChevronRight, Save, Printer, Calendar, User, Phone, FileText, Plus, ArrowUpRight, Users, AlertCircle, TrendingUp, RotateCcw, CheckCircle2, Download, FileSpreadsheet } from 'lucide-react';
import { Client, DebtManagementStatus } from '../types';

interface LedgerRow {
  id: number;
  date: string;
  desc: string;
  debit: number; 
  credit: number; 
  balance: number; 
  remark: string;
}

interface ProgressRow {
  id: number;
  date: string;
  content: string;
  remark: string;
}

const Finance: React.FC = () => {
  const { clients, setClients, searchTerm, financeSubTab, setFinanceSubTab, lang, user, t } = useTranslation();
  const [viewDate, setViewDate] = useState(new Date(2026, 0, 14));
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [notes, setNotes] = useState('');

  const currentMonthKey = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}`;
  const monthLabel = viewDate.toLocaleString(lang === 'ko' ? 'ko-KR' : 'ru-KZ', { year: 'numeric', month: 'long' });

  // 상단 장부 데이터 (미수금 관리 카드용)
  const [ledgerRows, setLedgerRows] = useState<LedgerRow[]>(() => {
    return [
      { id: 1, date: '01.01', desc: '전월 미수금 이월 (Balance B/F)', debit: 450000, credit: 0, balance: 450000, remark: '2025.12 이월' },
      ...Array.from({ length: 9 }, (_, i) => ({
        id: i + 2,
        date: '',
        desc: '',
        debit: 0,
        credit: 0,
        balance: 0,
        remark: ''
      }))
    ];
  });

  const [progressRows, setProgressRows] = useState<ProgressRow[]>(() => {
    return Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      date: '',
      content: '',
      remark: ''
    }));
  });

  const calculatedLedgerRows = useMemo(() => {
    let currentBalance = 0;
    return ledgerRows.map((row) => {
      currentBalance = currentBalance + (row.debit || 0) - (row.credit || 0);
      return { ...row, balance: currentBalance };
    });
  }, [ledgerRows]);

  const handleLedgerChange = (id: number, field: keyof LedgerRow, value: any) => {
    setLedgerRows(prev => prev.map(row => {
      if (row.id !== id) return row;
      let val = value;
      if (field === 'debit' || field === 'credit') {
        val = parseInt(value.toString().replace(/[^0-9]/g, '')) || 0;
      }
      return { ...row, [field]: val };
    }));
  };

  const handleProgressChange = (id: number, field: keyof ProgressRow, value: string) => {
    setProgressRows(prev => prev.map(row => row.id === id ? { ...row, [field]: value } : row));
  };

  const handleRecordChange = (clientId: string, field: 'billed' | 'paid', value: string) => {
    const num = parseInt(value.replace(/[^0-9]/g, '')) || 0;
    setClients((prev: Client[]) => prev.map((c: Client) => {
      if (c.id !== clientId) return c;
      const records = { ...c.monthlyRecords };
      records[currentMonthKey] = { ...(records[currentMonthKey] || { billed: 0, paid: 0 }), [field]: num };
      return { ...c, monthlyRecords: records };
    }));
  };

  const filteredClients = useMemo(() => {
    return clients.filter((c: Client) => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (c.nameCyrillic || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [clients, searchTerm]);

  const monthSummary = useMemo(() => {
    let billed = 0, paid = 0, debtorCount = 0;
    filteredClients.forEach((c: Client) => {
      const rec = c.monthlyRecords?.[currentMonthKey] || { billed: 0, paid: 0 };
      billed += rec.billed; paid += rec.paid;
      if (rec.billed - rec.paid > 0) debtorCount++;
    });
    return { billed, paid, ar: billed - paid, debtorCount };
  }, [filteredClients, currentMonthKey]);

  useEffect(() => {
    if (!selectedClient && filteredClients.length > 0) setSelectedClient(filteredClients[0]);
  }, [filteredClients, selectedClient]);

  // 내부 격자선 스타일
  const excelThStyle = "border border-slate-200 bg-slate-50 p-3 text-center font-bold text-[11px] text-[#475569] uppercase tracking-widest whitespace-nowrap";
  const excelTdStyle = "border border-slate-200 p-0 text-[14px] h-11 group transition-all duration-200";
  const excelInputStyle = "w-full h-full bg-transparent border-none outline-none px-4 focus:bg-blue-50/50 transition-all font-normal text-[#475569] placeholder:text-slate-200 tabular-nums";

  // Helper for rendering client names with Cyrillic priority if language is RU/KZ
  const renderClientName = (name: string, nameCyrillic: string | undefined) => {
    const isCyrillicPriority = lang === 'ru' || lang === 'kz';
    if (isCyrillicPriority) {
        return (
            <div className="flex flex-col">
                <span className="text-[#475569] font-bold">{nameCyrillic || name}</span>
                <span className="text-[10px] text-slate-400 font-normal italic">{name}</span>
            </div>
        );
    }
    return (
        <div className="flex flex-col">
            <span className="text-[#475569] font-bold">{name}</span>
            <span className="text-[10px] text-slate-400 font-normal italic">{nameCyrillic || ''}</span>
        </div>
    );
  };

  const renderReceivablesCard = () => {
    if (!selectedClient) return null;

    return (
      <div className="bg-white p-8 max-w-[1100px] mx-auto text-[#475569] border border-[#ddd] rounded-none animate-in fade-in duration-700 shadow-2xl print:shadow-none print:border-none print:p-0 font-sans mt-4" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
        <div className="flex justify-between items-start mb-6">
           <div className="flex flex-col">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tighter border-b-4 border-slate-900 pb-1 inline-block mb-4">미수금 관리 카드 (Detailed Ledger)</h2>
              <div className="flex gap-10">
                 <div className="flex flex-col">
                    <span className="text-[10px] font-normal text-slate-400 uppercase tracking-widest mb-1">업 체 명</span>
                    {renderClientName(selectedClient.name, selectedClient.nameCyrillic)}
                 </div>
                 <div className="flex flex-col">
                    <span className="text-[10px] font-normal text-slate-400 uppercase tracking-widest mb-1">작성 기준일</span>
                    <span className="text-xl font-normal text-slate-900 tabular-nums">2026.01.14</span>
                 </div>
              </div>
           </div>
        </div>

        <div className="mb-8">
          <h3 className="text-[11px] font-normal mb-2 flex items-center gap-2 uppercase tracking-tighter text-slate-500"><TrendingUp size={14}/> 1. 미수 발생 및 수납 내역 (Excel Style Sheet)</h3>
          <div className="border border-slate-200 rounded-none overflow-hidden shadow-sm">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={excelThStyle} style={{ width: '10%' }}>A. 일자</th>
                  <th className={`${excelThStyle} text-left px-4`} style={{ width: '30%' }}>B. 적요 (Details)</th>
                  <th className={`${excelThStyle} text-right px-4`} style={{ width: '15%' }}>C. 미수발생(+)</th>
                  <th className={`${excelThStyle} text-right px-4`} style={{ width: '15%' }}>D. 수납금액(-)</th>
                  <th className={`${excelThStyle} text-right px-4 bg-slate-200 text-slate-900`} style={{ width: '15%' }}>E. 미수잔액(=)</th>
                  <th className={`${excelThStyle} text-left px-4`} style={{ width: '15%' }}>F. 비고</th>
                </tr>
              </thead>
              <tbody>
                {calculatedLedgerRows.map((row, idx) => (
                  <tr key={row.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}>
                    <td className={excelTdStyle}><input className={`${excelInputStyle} text-center tabular-nums`} value={row.date} onChange={(e) => handleLedgerChange(row.id, 'date', e.target.value)} placeholder="01.01" /></td>
                    <td className={excelTdStyle}><input className={`${excelInputStyle} font-normal`} value={row.desc} onChange={(e) => handleLedgerChange(row.id, 'desc', e.target.value)} /></td>
                    <td className={excelTdStyle}><input className={`${excelInputStyle} text-right tabular-nums`} value={row.debit === 0 ? '' : row.debit.toLocaleString()} onChange={(e) => handleLedgerChange(row.id, 'debit', e.target.value)} /></td>
                    <td className={excelTdStyle}><input className={`${excelInputStyle} text-right tabular-nums text-emerald-600`} value={row.credit === 0 ? '' : row.credit.toLocaleString()} onChange={(e) => handleLedgerChange(row.id, 'credit', e.target.value)} /></td>
                    <td className={`${excelTdStyle} bg-slate-100/50 text-right px-4 font-normal tabular-nums ${row.balance > 0 ? 'text-red-600' : 'text-[#475569]'}`}>{row.balance.toLocaleString()}</td>
                    <td className={excelTdStyle}><input className={`${excelInputStyle} text-[11px] text-slate-400`} value={row.remark} onChange={(e) => handleLedgerChange(row.id, 'remark', e.target.value)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="text-[11px] font-normal mb-2 flex items-center gap-2 uppercase tracking-tighter text-slate-500"><CheckCircle2 size={14}/> 2. 진행 사항 (Progress Log)</h3>
          <div className="border border-slate-200 rounded-none overflow-hidden shadow-sm">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={excelThStyle} style={{ width: '12%' }}>일자</th>
                  <th className={`${excelThStyle} text-left px-4`} style={{ width: '68%' }}>내용 (Action Taken)</th>
                  <th className={`${excelThStyle} text-left px-4`} style={{ width: '20%' }}>비고</th>
                </tr>
              </thead>
              <tbody>
                {progressRows.map((row, idx) => (
                  <tr key={row.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}>
                    <td className={excelTdStyle}><input className={`${excelInputStyle} text-center tabular-nums`} value={row.date} onChange={(e) => handleProgressChange(row.id, 'date', e.target.value)} /></td>
                    <td className={excelTdStyle}><input className={`${excelInputStyle} text-[#475569]`} value={row.content} onChange={(e) => handleProgressChange(row.id, 'content', e.target.value)} /></td>
                    <td className={excelTdStyle}><input className={`${excelInputStyle} text-[11px] text-slate-400`} value={row.remark} onChange={(e) => handleProgressChange(row.id, 'remark', e.target.value)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderReceivablesStatus = () => {
    return (
      <div className="bg-white overflow-x-auto mt-4 animate-in fade-in duration-500 border border-[#ddd] rounded-none shadow-xl p-1" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
        <table className="w-full border-collapse">
            <thead>
                <tr>
                    <th className={excelThStyle} style={{ width: '60px' }}>No</th>
                    <th className={`${excelThStyle} text-left px-8`}>거래처명 / 원문 (VENDOR NAME / CYRILLIC)</th>
                    <th className={`${excelThStyle} text-right px-8`} style={{ width: '220px' }}>청구총액 (Total Billed)</th>
                    <th className={`${excelThStyle} text-right px-8`} style={{ width: '220px' }}>수납액 (Paid)</th>
                    <th className={`${excelThStyle} text-right px-8 bg-amber-50 text-amber-900`} style={{ width: '240px' }}>미수잔액 (Arrears)</th>
                    <th className={`${excelThStyle} no-print`} style={{ width: '60px' }}>Manage</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {filteredClients.map((c, idx) => {
                    const rec = c.monthlyRecords?.[currentMonthKey] || { billed: 0, paid: 0 };
                    const ar = rec.billed - rec.paid;
                    return (
                        <tr key={c.id} className="hover:bg-blue-50/20 group">
                            <td className="text-center text-[11px] font-normal text-slate-300 tabular-nums border border-slate-100">{idx + 1}</td>
                            <td className="border border-slate-100">
                                <div className="px-8 py-3">
                                    {renderClientName(c.name, c.nameCyrillic)}
                                </div>
                            </td>
                            <td className={excelTdStyle}>
                                <div className="w-full h-full px-4 flex items-center justify-end tabular-nums text-[16px] font-normal text-[#475569]">{rec.billed.toLocaleString()}</div>
                            </td>
                            <td className={excelTdStyle}>
                                <div className="w-full h-full px-4 flex items-center justify-end tabular-nums text-[16px] text-emerald-600 font-normal">{rec.paid.toLocaleString()}</div>
                            </td>
                            <td className={`${excelTdStyle} bg-amber-50/10 text-right px-8 font-normal text-red-600 text-[17px] tabular-nums`}>
                                {ar.toLocaleString()}
                            </td>
                            <td className="no-print text-center border border-slate-100">
                                <button onClick={() => { setSelectedClient(c); setFinanceSubTab('receivablesCard'); }} className="p-1.5 text-blue-500 hover:bg-blue-100 rounded-none transition-all"><ArrowUpRight size={18} /></button>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
      </div>
    );
  };

  const renderMonthlyPerformance = () => {
    const tableHeaderStyle = "bg-[#F4F9FF] text-blue-900 border border-slate-400 p-3 font-bold text-center text-[12px] leading-tight uppercase";
    const tableCellStyle = "border border-slate-400 p-2 text-[14px] h-12 font-medium text-[#475569] tabular-nums bg-white";
    const labelCellStyle = "bg-slate-50 text-slate-800 border border-slate-400 p-3 font-bold text-[12px] leading-tight w-56 text-center";

    return (
        <div className="bg-white p-12 lg:p-16 max-w-[1100px] mx-auto shadow-[0_40px_100px_rgba(0,0,0,0.1)] border border-[#ddd] rounded-none text-[#475569] animate-in fade-in duration-500 mt-4 relative overflow-hidden" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
            
            {/* 공식 문서 헤더 및 결재란 */}
            <div className="flex justify-between items-start mb-12 border-b-2 border-slate-900 pb-8">
              <div className="flex flex-col gap-2">
                 <WithYouLogo size={80} />
                 <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">월말 운영 및 재무 보고서</h1>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] italic tabular-nums">MONTH-END OPERATIONAL & FINANCIAL REPORT</p>
              </div>
              <div className="flex">
                <table className="border-collapse border border-slate-400 w-64 text-[10px] font-bold">
                   <thead>
                      <tr className="bg-slate-100 h-6">
                         <th className="border border-slate-400 w-1/3">담당</th>
                         <th className="border border-slate-400 w-1/3">검토</th>
                         <th className="border border-slate-400 w-1/3">승인</th>
                      </tr>
                   </thead>
                   <tbody>
                      <tr className="h-20 bg-white">
                         <td className="border border-slate-400 text-center align-middle relative">
                           <span className="text-slate-200">SIGN</span>
                         </td>
                         <td className="border border-slate-400"></td>
                         <td className="border border-slate-400"></td>
                      </tr>
                   </tbody>
                </table>
              </div>
            </div>

            <div className="mb-12">
              <div className="grid grid-cols-2 gap-10 mb-8">
                 <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Report Date / 작성일</p>
                    <p className="text-lg font-bold text-slate-900 tabular-nums">2026.01.14</p>
                 </div>
                 <div className="space-y-1 text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Period / 보고 기간</p>
                    <p className="text-lg font-bold text-slate-900 tabular-nums">{monthLabel}</p>
                 </div>
              </div>

              <h2 className="text-lg font-black mb-4 flex items-center gap-3 text-blue-900 uppercase tracking-tight">
                <div className="w-2 h-6 bg-blue-600"></div> 1. 매립 운영 통계 (OPERATIONAL DATA)
              </h2>
              <table className="w-full border-collapse border-2 border-slate-800">
                  <thead>
                      <tr>
                          <th className={tableHeaderStyle}>분류 / SECTION</th>
                          <th className={tableHeaderStyle} style={{ width: '12%' }}>UNIT</th>
                          <th className={tableHeaderStyle} style={{ width: '20%' }}>CURRENT (당월)</th>
                          <th className={tableHeaderStyle} style={{ width: '20%' }}>TOTAL (누계)</th>
                          <th className={tableHeaderStyle} style={{ width: '25%' }}>NOTE</th>
                      </tr>
                  </thead>
                  <tbody>
                      {[
                          { label: '총 반입 매립량', sub: 'Total Landfill Inbound', current: '1,420.50', total: '1,420.50' },
                          { label: '크즐오르다 시 반입', sub: 'Kyzylorda City Waste', current: '850.20', total: '850.20' },
                          { label: '일반 업체 및 기타', sub: 'Commercial & Others', current: '570.30', total: '570.30' }
                      ].map((row, i) => (
                          <tr key={i}>
                              <td className={labelCellStyle}>{row.label}<br/><span className="text-[9px] opacity-40 italic">{row.sub}</span></td>
                              <td className={`${tableCellStyle} text-center font-bold text-slate-400`}>TON</td>
                              <td className={`${tableCellStyle} text-right px-6 font-bold`}>{row.current}</td>
                              <td className={`${tableCellStyle} text-right px-6 text-blue-600 font-bold`}>{row.total}</td>
                              <td className={tableCellStyle}></td>
                          </tr>
                      ))}
                  </tbody>
              </table>
            </div>

            <div>
              <h2 className="text-lg font-black mb-4 flex items-center gap-3 text-blue-900 uppercase tracking-tight">
                <div className="w-2 h-6 bg-blue-600"></div> 2. 재무 결산 요약 (FINANCIAL RESULTS)
              </h2>
              <table className="w-full border-collapse border-2 border-slate-800">
                  <thead>
                      <tr>
                          <th className={tableHeaderStyle}>항목 / CATEGORY</th>
                          <th className={tableHeaderStyle}>당월 실적 (KZT)</th>
                          <th className={tableHeaderStyle}>전월 대비 (VAR %)</th>
                          <th className={tableHeaderStyle}>비고</th>
                      </tr>
                  </thead>
                  <tbody>
                      <tr>
                          <td className={labelCellStyle}>총 매출액 (REVENUE)</td>
                          <td className={`${tableCellStyle} text-right px-8 font-black text-slate-900`}>4,150,000</td>
                          <td className={`${tableCellStyle} text-center font-bold text-emerald-600`}>▲ 4.2%</td>
                          <td className={tableCellStyle}>매립 및 재활용 합계</td>
                      </tr>
                      <tr>
                          <td className={labelCellStyle}>총 운영비용 (EXPENSE)</td>
                          <td className={`${tableCellStyle} text-right px-8 font-bold text-red-500`}>2,850,000</td>
                          <td className={`${tableCellStyle} text-center font-bold text-red-500`}>▲ 5.5%</td>
                          <td className={tableCellStyle}>인건비, 연료비 등 포함</td>
                      </tr>
                      <tr className="bg-slate-900">
                          <td className={`${labelCellStyle} !bg-slate-900 !text-white !border-slate-700`}>월간 순이익 (EBIT)</td>
                          <td colSpan={2} className={`${tableCellStyle} !bg-slate-900 !text-[#ccff00] text-center text-3xl font-black !border-slate-700`}>KZT 1,300,000</td>
                          <td className={`${tableCellStyle} !bg-slate-900 !border-slate-700`}></td>
                      </tr>
                  </tbody>
              </table>
            </div>

            <div className="mt-20 flex justify-between items-end">
               <div className="flex flex-col gap-4">
                  <div className="h-px w-48 bg-slate-300"></div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reported by: {user.name} ({user.role})</p>
               </div>
               <div className="text-right">
                  <p className="text-[12px] font-black tracking-widest uppercase text-slate-900">TOO WITH YOU E&C KYZYLORDA</p>
                  <p className="text-[8px] font-bold uppercase tracking-[0.4em] text-slate-300 mt-2">Enterprise Resource Planning System v6.5</p>
               </div>
            </div>
        </div>
    );
  };

  const renderContent = () => {
    switch (financeSubTab) {
      case 'receivables': return renderReceivablesStatus();
      case 'receivablesCard': return renderReceivablesCard();
      case 'monthly': return renderMonthlyPerformance();
      default:
        return (
          <div className="bg-white overflow-x-auto mt-4 animate-in fade-in duration-500 border border-[#ddd] rounded-none shadow-xl p-1" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
            <table className="w-full border-collapse">
                <thead>
                    <tr className="bg-slate-50">
                        <th className={excelThStyle} style={{ width: '60px' }}>No</th>
                        <th className={`${excelThStyle} text-left px-8`}>거래처명 / 적요 (VENDOR NAME / DETAILS)</th>
                        <th className={`${excelThStyle} text-right px-8`} style={{ width: '220px' }}>청구액 (A)</th>
                        <th className={`${excelThStyle} text-right px-8`} style={{ width: '220px' }}>수납액 (B)</th>
                        <th className={`${excelThStyle} text-right px-8 bg-blue-50/50 text-blue-900`} style={{ width: '240px' }}>미수금 (A-B)</th>
                        <th className={`${excelThStyle} no-print`} style={{ width: '60px' }}></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                   {filteredClients.map((c, idx) => {
                     const rec = c.monthlyRecords?.[currentMonthKey] || { billed: 0, paid: 0 };
                     const ar = rec.billed - rec.paid;
                     return (
                       <tr key={c.id} className="hover:bg-blue-50/20 group">
                          <td className="text-center text-[11px] font-normal text-slate-300 tabular-nums border border-slate-100">{idx + 1}</td>
                          <td className="border border-slate-100">
                             <div className="px-8 py-3">
                               {renderClientName(c.name, c.nameCyrillic)}
                             </div>
                          </td>
                          <td className={excelTdStyle}>
                            <input className={`${excelInputStyle} text-right tabular-nums text-[16px]`} value={rec.billed.toLocaleString()} onChange={e => handleRecordChange(c.id, 'billed', e.target.value)} />
                          </td>
                          <td className={excelTdStyle}>
                            <input className={`${excelInputStyle} text-right tabular-nums text-[16px] text-emerald-600`} value={rec.paid.toLocaleString()} onChange={e => handleRecordChange(c.id, 'paid', e.target.value)} />
                          </td>
                          <td className={`${excelTdStyle} bg-blue-50/10 text-right px-8 font-normal text-red-600 text-[17px] tabular-nums`}>
                             {ar.toLocaleString()}
                          </td>
                          <td className="no-print text-center border border-slate-100">
                             <button className="text-slate-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"><RotateCcw size={16}/></button>
                          </td>
                       </tr>
                     );
                   })}
                </tbody>
                <tfoot>
                    <tr className="bg-blue-900 text-white font-bold h-20 shadow-2xl">
                        <td colSpan={2} className="px-12 text-xs uppercase tracking-[0.4em] opacity-40">Monthly Cumulative Summary Result</td>
                        <td className="text-right px-8 text-xl tabular-nums border-r border-white/5">{monthSummary.billed.toLocaleString()}</td>
                        <td className="text-right px-8 text-xl tabular-nums text-emerald-400 border-r border-white/5">{monthSummary.paid.toLocaleString()}</td>
                        <td className="text-right px-8 text-3xl tabular-nums text-[#FEC110] bg-black/20">{monthSummary.ar.toLocaleString()}</td>
                        <td className="no-print"></td>
                    </tr>
                </tfoot>
            </table>
          </div>
        );
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto pb-10 space-y-0" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
      <div className="bg-white rounded-none overflow-hidden shadow-[0_32px_120px_rgba(0,0,0,0.1)] animate-in fade-in duration-700">
        {/* Compact Premium Blue Header */}
        <header className="bg-gradient-to-r from-blue-800 to-blue-600 p-8 xl:p-10 text-white relative overflow-hidden">
          <div className="absolute top-[-100%] right-[-10%] w-[300px] h-[300px] bg-white/10 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
             <div className="text-center md:text-left">
                <div className="flex flex-wrap items-center gap-3 mb-2 justify-center md:justify-start">
                  <span className="inline-block px-3 py-1 bg-white/20 text-white text-[9px] font-bold rounded-none uppercase tracking-widest border border-white/30">Finance & Revenue</span>
                  <p className="text-blue-100 font-normal uppercase tracking-widest text-[10px] flex items-center gap-2">
                    <Calendar size={12} className="text-white" /> {monthLabel}
                  </p>
                </div>
                <h1 className="text-3xl xl:text-4xl font-bold tracking-tight leading-none">
                    {financeSubTab === 'clientCards' ? '매출액 (월별) 현황' : 
                     financeSubTab === 'receivables' ? '거래처별 미수금 현황' :
                     financeSubTab === 'receivablesCard' ? '미수금 상세 관리 카드' : '월말보고서'}
                </h1>
             </div>
             {/* Slim AR Widget */}
             <div className="bg-white/10 backdrop-blur-xl px-5 py-2.5 rounded-none border border-white/20 text-center md:text-right flex items-center gap-5 shadow-xl">
                <div className="flex flex-col items-end">
                    <div className="text-[9px] text-blue-200 font-normal uppercase tracking-widest">TOTAL ARREARS</div>
                    <div className="text-2xl font-bold tabular-nums text-[#FEC110]">KZT {monthSummary.ar.toLocaleString()}</div>
                </div>
                <div className="h-10 w-px bg-white/10"></div>
                <div className="flex flex-col items-end">
                    <div className="text-[9px] text-blue-200 font-normal uppercase tracking-widest">VENDORS</div>
                    <div className="text-2xl font-bold text-white tabular-nums">{filteredClients.length}</div>
                </div>
             </div>
          </div>
        </header>

        {/* Control Bar */}
        <div className="bg-white px-8 py-5 border-b flex flex-wrap justify-between items-center no-print gap-4">
           <div className="flex items-center gap-6">
              <div className="flex bg-slate-50 border border-slate-200 p-1.5 rounded-none shadow-inner">
                 <button onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1))} className="p-1.5 hover:bg-white rounded-none transition-all text-slate-400 hover:text-slate-900"><ChevronLeft size={18}/></button>
                 <div className="px-6 flex items-center justify-center min-w-[140px]"><span className="text-[14px] font-bold text-slate-900 tabular-nums uppercase">{monthLabel}</span></div>
                 <button onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1))} className="p-1.5 hover:bg-white rounded-none transition-all text-slate-400 hover:text-slate-900"><ChevronRight size={18}/></button>
              </div>
              <div className="flex flex-col">
                  <label className="text-[8px] text-slate-400 font-normal uppercase mb-0.5 ml-1">Составитель</label>
                  <input type="text" defaultValue={user.name} className="bg-slate-50 border-none outline-none font-bold text-slate-700 w-24 py-1 px-2 rounded-none text-xs" />
              </div>
           </div>
           <div className="flex gap-2">
              <button onClick={() => alert('데이터가 동기화되었습니다.')} className="text-[10px] bg-slate-50 hover:bg-slate-100 text-slate-600 px-4 py-2.5 rounded-none font-bold uppercase border border-slate-200 transition-all flex items-center gap-2">
                  <RotateCcw size={14} /> 새로고침
              </button>
              <button onClick={() => window.print()} className="text-[10px] bg-blue-900 hover:bg-blue-950 text-white px-6 py-2.5 rounded-none font-bold shadow-xl transition-all uppercase tracking-widest flex items-center gap-2 group">
                  <Printer size={14} className="group-hover:scale-110 transition-transform" /> 인쇄
              </button>
           </div>
        </div>

        {/* Content Area */}
        <div className="p-4 bg-slate-50/50">
          {renderContent()}
        </div>

        {/* Footer Area with Notes and Signs */}
        <div className="bg-white p-10 xl:p-12 border-t border-slate-100 flex flex-col md:flex-row justify-between items-start gap-8">
           <div className="w-full md:w-1/2 space-y-3">
              <h4 className="text-[10px] font-normal text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                 <AlertCircle size={14} className="text-blue-500" /> Notes & Analysis / 특이사항 및 계획
              </h4>
              <textarea 
                 className="w-full h-28 p-5 bg-slate-50 border border-slate-200 rounded-none text-[13px] font-normal text-[#475569] focus:ring-4 focus:ring-blue-500/5 outline-none transition-all placeholder:text-slate-300 resize-none" 
                 value={notes}
                 onChange={e => setNotes(e.target.value)}
                 placeholder="미수금 회수 계획 및 당월 특이사항을 상세히 입력하세요..."
              ></textarea>
           </div>

           <div className="flex flex-col items-end gap-5">
              <div className="flex border border-slate-200 rounded-none overflow-hidden shadow-sm bg-white">
                 <div className="w-28 text-center group cursor-pointer border-r border-slate-100">
                    <div className="bg-slate-50 py-1.5 text-[9px] font-normal uppercase text-slate-400 border-b border-slate-100 tracking-widest group-hover:text-slate-900 transition-all">담당</div>
                    <div className="h-16 flex items-center justify-center italic text-slate-100 font-bold group-hover:text-slate-200">SIGN</div>
                 </div>
                 <div className="w-28 text-center group cursor-pointer">
                    <div className="bg-slate-50 py-1.5 text-[9px] font-normal uppercase text-slate-400 border-b border-slate-100 tracking-widest group-hover:text-slate-900 transition-all">승인</div>
                    <div className="h-16 flex items-center justify-center italic text-slate-100 font-bold group-hover:text-slate-200">SIGN</div>
                 </div>
              </div>
              <div className="text-right">
                 <p className="text-[8px] font-normal text-slate-300 uppercase tracking-widest mb-0.5 italic tabular-nums">DOCUMENT NO: {financeSubTab.toUpperCase()}-2026-01-14</p>
                 <p className="text-[7px] font-normal text-slate-200 uppercase tracking-[0.2em] tabular-nums">INTEGRATED MS PLATFORM VER 6.4.1</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Finance;
