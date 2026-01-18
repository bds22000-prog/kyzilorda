
import React, { useState } from 'react';
import { useTranslation, WithYouLogo } from '../App';
import { Printer, Save, ChevronLeft, ChevronRight, FileText, CheckCircle2 } from 'lucide-react';

const MonthlyReport: React.FC = () => {
  const { lang, user } = useTranslation();
  const [viewDate, setViewDate] = useState(new Date(2026, 0, 1)); 
  
  // 보고서 데이터를 관리하는 상태값
  const [reportData, setReportData] = useState<Record<string, string>>({});

  const handleInputChange = (id: string, value: string) => {
    setReportData(prev => ({
      ...prev,
      [id]: value
    }));
  };

  const handleDateChange = (offset: number) => {
    const next = new Date(viewDate);
    next.setMonth(next.getMonth() + offset);
    setViewDate(next);
  };

  const currentMonthNum = viewDate.getMonth() + 1;
  const year = viewDate.getFullYear();

  // 스타일 정의
  const thStyle = "border border-slate-400 bg-slate-50 text-slate-800 p-2 font-bold text-center text-[12px] h-[45px]";
  const tdStyle = "border border-slate-400 p-0 text-[13px] h-[40px] text-center font-medium text-slate-700 bg-white";
  const labelStyle = "border border-slate-400 bg-slate-50/50 p-2 text-center font-bold text-[12px] text-slate-800 shrink-0";
  const indentLabelStyle = "border border-slate-400 bg-white p-2 text-left px-6 text-[12px] font-bold text-slate-700";
  const inputStyle = "w-full h-full border-none outline-none px-2 text-center bg-transparent focus:bg-yellow-50 transition-colors tabular-nums font-medium text-slate-800";

  // 입력 필드 렌더러 헬퍼
  const renderInput = (id: string, placeholder = "") => (
    <input 
      type="text" 
      className={inputStyle}
      value={reportData[id] || ''}
      onChange={(e) => handleInputChange(id, e.target.value)}
      placeholder={placeholder}
    />
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-20" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
      
      {/* 컨트롤 바 (인쇄 제외) */}
      <div className="bg-white p-4 border border-slate-200 shadow-sm no-print flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-50 p-1 border border-slate-200 shadow-sm">
              <button onClick={() => handleDateChange(-1)} className="p-2 hover:bg-white rounded transition-all text-slate-400 hover:text-slate-900"><ChevronLeft size={18}/></button>
              <div className="px-6 flex items-center gap-3 min-w-[220px] justify-center">
                <FileText size={16} className="text-blue-900" />
                <span className="font-bold text-slate-800 text-sm tracking-tight">{year}년 {currentMonthNum}월 월간 리포트</span>
              </div>
              <button onClick={() => handleDateChange(1)} className="p-2 hover:bg-white rounded transition-all text-slate-400 hover:text-slate-900"><ChevronRight size={18}/></button>
            </div>
          </div>
          <div className="flex gap-2">
             <button onClick={() => alert('입력한 내용이 시스템에 임시 저장되었습니다.')} className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-2 font-bold text-[11px] hover:bg-emerald-700 transition-all shadow-md uppercase tracking-widest">
               <Save size={14} /> 데이터 저장
             </button>
             <button onClick={() => window.print()} className="flex items-center gap-2 bg-blue-900 text-white px-6 py-2 font-bold text-[11px] hover:bg-black transition-all shadow-md uppercase tracking-widest">
               <Printer size={14} /> 보고서 인쇄
             </button>
          </div>
      </div>

      <div className="max-w-[1100px] mx-auto bg-white p-10 lg:p-14 shadow-2xl border border-slate-200 rounded-none print:p-0 print:shadow-none print:border-none overflow-hidden text-slate-900">
        
        {/* 타이틀 영역 */}
        <div className="text-left mb-8 flex justify-between items-end border-b-2 border-slate-900 pb-4">
          <div>
            <h1 className="text-[24px] font-extrabold text-slate-900 tracking-tight mb-1">🇰🇿 키질로르다 매립장 통합 관리 시스템 구성안</h1>
            <p className="text-[12px] text-slate-400 font-bold uppercase tracking-widest">Kyzylorda Landfill Integrated Management Report</p>
          </div>
          <div className="text-right tabular-nums text-slate-400 font-bold text-xs">
            작성일: {new Date().toLocaleDateString()} | 작성자: {user.name}
          </div>
        </div>

        {/* 1. 매립운영 현황 */}
        <section className="mb-12">
          <h2 className="text-[16px] font-black mb-4 flex items-center gap-2 text-blue-900">
            <CheckCircle2 size={18} className="text-blue-600" /> 1. 매립운영 현황
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-50">
                  <th className={thStyle} style={{ width: '18%' }}>분류</th>
                  <th className={thStyle} style={{ width: '10%' }}>단위</th>
                  <th className={thStyle} style={{ width: '18%' }}>당월실적</th>
                  <th className={thStyle} style={{ width: '18%' }}>전월실적</th>
                  <th className={thStyle} style={{ width: '18%' }}>전월 대비 증감</th>
                  <th className={thStyle}>비고</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { id: 'total', label: '총반입량', unit: 'TON' },
                  { id: 'city', label: '크즐로르다 시 길거리', unit: 'TON' },
                  { id: 'tasboget', label: '타스보겟 길거리', unit: 'TON' },
                  { id: 'tazalik', label: '타질리크 일반업체들', unit: 'TON' },
                  { id: 'others', label: '기타 업체들', unit: 'TON' },
                ].map((row) => (
                  <tr key={row.id}>
                    <td className={labelStyle}>{row.label}</td>
                    <td className={tdStyle}>{row.unit}</td>
                    <td className={tdStyle}>{renderInput(`op_${row.id}_curr`)}</td>
                    <td className={tdStyle}>{renderInput(`op_${row.id}_prev`)}</td>
                    <td className={tdStyle}>{renderInput(`op_${row.id}_var`)}</td>
                    <td className={tdStyle}>{renderInput(`op_${row.id}_rem`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 2. 재무/회계 현황 */}
        <section className="mb-12">
          <h2 className="text-[16px] font-black mb-4 flex items-center gap-2 text-blue-900">
            <CheckCircle2 size={18} className="text-blue-600" /> 2. 재무/회계 현황
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-50">
                  <th className={thStyle} style={{ width: '12%' }}>구분</th>
                  <th className={thStyle} style={{ width: '20%' }}>계정과목</th>
                  <th className={thStyle} style={{ width: '17%' }}>당월 금액</th>
                  <th className={thStyle} style={{ width: '17%' }}>전월금액</th>
                  <th className={thStyle} style={{ width: '17%' }}>전월 대비 증감</th>
                  <th className={thStyle}>비고</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td rowSpan={6} className={labelStyle}>매출액<br/>(수익)</td>
                  <td className={indentLabelStyle}>폐기물(매립)</td>
                  <td className={tdStyle}>{renderInput('fin_rev_landfill_curr')}</td>
                  <td className={tdStyle}>{renderInput('fin_rev_landfill_prev')}</td>
                  <td className={tdStyle}>{renderInput('fin_rev_landfill_var')}</td>
                  <td className={tdStyle}>{renderInput('fin_rev_landfill_rem')}</td>
                </tr>
                {[
                  { id: 'pet', label: 'PET 판매수익' },
                  { id: 'paper', label: '종이 판매수익' },
                  { id: 'can', label: '캔 판매수익' },
                  { id: 'glass', label: '병 판매수익' },
                  { id: 'others', label: '기타 판매수익' },
                ].map(item => (
                  <tr key={item.id}>
                    <td className={indentLabelStyle}>{item.label}</td>
                    <td className={tdStyle}>{renderInput(`fin_rev_${item.id}_curr`)}</td>
                    <td className={tdStyle}>{renderInput(`fin_rev_${item.id}_prev`)}</td>
                    <td className={tdStyle}>{renderInput(`fin_rev_${item.id}_var`)}</td>
                    <td className={tdStyle}>{renderInput(`fin_rev_${item.id}_rem`)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={2} className={labelStyle}>매출채권(미수금)</td>
                  <td className={tdStyle}>{renderInput('fin_ar_curr')}</td>
                  <td className={tdStyle}>{renderInput('fin_ar_prev')}</td>
                  <td className={tdStyle}>{renderInput('fin_ar_var')}</td>
                  <td className={tdStyle}>{renderInput('fin_ar_rem')}</td>
                </tr>
                <tr>
                  <td colSpan={2} className={labelStyle}>비용(원가 및 판관비)</td>
                  <td className={tdStyle}>{renderInput('fin_exp_curr')}</td>
                  <td className={tdStyle}>{renderInput('fin_exp_prev')}</td>
                  <td className={tdStyle}>{renderInput('fin_exp_var')}</td>
                  <td className={tdStyle}>{renderInput('fin_exp_rem')}</td>
                </tr>
                <tr>
                  <td rowSpan={3} className={labelStyle}>인건비</td>
                  <td className={indentLabelStyle}>급 여</td>
                  <td className={tdStyle}>{renderInput('fin_hr_sal_curr')}</td>
                  <td className={tdStyle}>{renderInput('fin_hr_sal_prev')}</td>
                  <td className={tdStyle}>{renderInput('fin_hr_sal_var')}</td>
                  <td className={tdStyle}>{renderInput('fin_hr_sal_rem')}</td>
                </tr>
                <tr>
                  <td className={indentLabelStyle}>세금 및 공제(개인)</td>
                  <td className={tdStyle}>{renderInput('fin_hr_tax_curr')}</td>
                  <td className={tdStyle}>{renderInput('fin_hr_tax_prev')}</td>
                  <td className={tdStyle}>{renderInput('fin_hr_tax_var')}</td>
                  <td className={tdStyle}>{renderInput('fin_hr_tax_rem')}</td>
                </tr>
                <tr>
                  <td className={indentLabelStyle}>급여 세금(법인)</td>
                  <td className={tdStyle}>{renderInput('fin_hr_corp_curr')}</td>
                  <td className={tdStyle}>{renderInput('fin_hr_corp_prev')}</td>
                  <td className={tdStyle}>{renderInput('fin_hr_corp_var')}</td>
                  <td className={tdStyle}>{renderInput('fin_hr_corp_rem')}</td>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <td colSpan={2} className={labelStyle}>당월 순이익</td>
                  <td className={`${tdStyle} bg-blue-50/50 font-black text-blue-700 text-lg`}>{renderInput('fin_net_profit_curr', 'KZT 0')}</td>
                  <td className={tdStyle}>{renderInput('fin_net_profit_prev')}</td>
                  <td className={tdStyle}>{renderInput('fin_net_profit_var')}</td>
                  <td className={tdStyle}>{renderInput('fin_net_profit_rem')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. 장비 및 인력현황 */}
        <section className="mb-10">
          <h2 className="text-[16px] font-black mb-4 flex items-center gap-2 text-blue-900">
            <CheckCircle2 size={18} className="text-blue-600" /> 3. 장비 및 인력현황
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-50">
                  <th className={thStyle} style={{ width: '25%' }}>구분</th>
                  <th className={thStyle} style={{ width: '12%' }}>현황</th>
                  <th className={thStyle} style={{ width: '18%' }}>당월</th>
                  <th className={thStyle} style={{ width: '18%' }}>전월</th>
                  <th className={thStyle} style={{ width: '12%' }}>증감</th>
                  <th className={thStyle}>비고</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className={labelStyle}>키질로르다 인원</td>
                  <td className={tdStyle}>명</td>
                  <td className={tdStyle}>{renderInput('hr_kz_curr')}</td>
                  <td className={tdStyle}>{renderInput('hr_kz_prev')}</td>
                  <td className={tdStyle}>{renderInput('hr_kz_var')}</td>
                  <td className={tdStyle}>{renderInput('hr_kz_rem')}</td>
                </tr>
                <tr>
                  <td className={labelStyle}>선별 인원</td>
                  <td className={tdStyle}>명</td>
                  <td className={tdStyle}>{renderInput('hr_sort_curr')}</td>
                  <td className={tdStyle}>{renderInput('hr_sort_prev')}</td>
                  <td className={tdStyle}>{renderInput('hr_sort_var')}</td>
                  <td className={tdStyle}>{renderInput('hr_sort_rem')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 하단 서명란 및 푸터 */}
        <div className="mt-16 flex justify-end gap-12 no-print">
            <div className="flex flex-col items-center">
                <span className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">담당자 검토</span>
                <div className="w-32 h-20 border border-slate-300 rounded flex items-center justify-center italic text-slate-200">SIGN</div>
            </div>
            <div className="flex flex-col items-center">
                <span className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">이사 최종승인</span>
                <div className="w-32 h-20 border border-slate-300 rounded flex items-center justify-center italic text-slate-200">SIGN</div>
            </div>
        </div>

        <div className="mt-20 pt-10 border-t border-slate-200 flex justify-between items-end opacity-40 grayscale">
          <div className="flex items-center gap-4">
             <WithYouLogo size={50} />
             <div>
                <p className="text-[12px] font-black tracking-widest uppercase">TOO WITH YOU E&C KYZYLORDA</p>
                <p className="text-[8px] font-bold uppercase tracking-[0.4em]">Integrated Management System platform</p>
             </div>
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.6em] tabular-nums">
            REPORT-VER-2026-A13-47
          </p>
        </div>
      </div>
    </div>
  );
};

export default MonthlyReport;
