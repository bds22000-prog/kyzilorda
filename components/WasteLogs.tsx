
import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation, WithYouLogo } from '../App';
import { X, Check, Edit3, Trash2, Printer, Plus, Search, Save, Truck, ChevronLeft, ChevronRight, Calendar, Package, TrendingUp, Building2, FileText, Sun, Thermometer, UserCheck } from 'lucide-react';
import { WasteType, WasteEntry, Client } from '../types';

interface WorkJournal {
  date: string;
  writer: string;
  weather: 'sunny' | 'cloudy' | 'rainy' | 'snowy';
  temperature: string;
  morningWork: string;
  afternoonWork: string;
  specialNotes: string;
  equipments: {
    bulldozer: string;
    excavator: string;
    loader: string;
    trucks: string;
  };
}

const WasteLogs: React.FC = () => {
  const { clients, setClients, wasteSubTab, searchTerm, setTriggerAddModal, user, lang, t, wasteEntries, setWasteEntries } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<WasteEntry | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  
  // Get current date in Kyzylorda timezone
  const getKyzylordaNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Qyzylorda' }));
  const formatDateToYYYYMMDD = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const [viewDate, setViewDate] = useState(getKyzylordaNow());
  const selectedDateStr = useMemo(() => formatDateToYYYYMMDD(viewDate), [viewDate]);
  const selectedMonthStr = selectedDateStr.substring(0, 7);

  const [journals, setJournals] = useState<Record<string, WorkJournal>>({
    [selectedDateStr]: {
      date: selectedDateStr,
      writer: user.name,
      weather: 'sunny',
      temperature: '18',
      morningWork: '1. ',
      afternoonWork: '1. ',
      specialNotes: '1. ',
      equipments: {
        bulldozer: '정상 가동',
        excavator: '정상 가동',
        loader: '정상 가동',
        trucks: '정상 가동'
      }
    }
  });

  const [newEntry, setNewEntry] = useState({
    clientName: '',
    vehicleNumber: '',
    type: WasteType.General,
    weight: 0,
    entryDate: selectedDateStr
  });

  const [newClient, setNewClient] = useState({ name: '', nameCyrillic: '', phone: '', fee: 2200 });

  useEffect(() => {
    setTriggerAddModal(() => () => {
        if (wasteSubTab === 'logs' || wasteSubTab === 'monthly') {
            setEditingEntry(null);
            setNewEntry({
                clientName: clients[0]?.name || '',
                vehicleNumber: '',
                type: WasteType.General,
                weight: 0,
                entryDate: selectedDateStr
            });
            setIsModalOpen(true);
        } else if (wasteSubTab === 'clients') {
            setEditingClient(null);
            setNewClient({ name: '', nameCyrillic: '', phone: '', fee: 2200 });
            setIsClientModalOpen(true);
        } else {
          handleSaveJournal();
        }
    });
  }, [setTriggerAddModal, wasteSubTab, clients, selectedDateStr]);

  const handleAddOrUpdateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find(c => c.name === newEntry.clientName);
    const entry: WasteEntry = {
      id: editingEntry ? editingEntry.id : `w-${Date.now()}`,
      ...newEntry,
      clientNameCyrillic: client?.nameCyrillic || '',
      cost: (client?.defaultFeePerTon || 2200) * newEntry.weight
    };

    if (editingEntry) {
      setWasteEntries((prev: WasteEntry[]) => prev.map(en => en.id === editingEntry.id ? entry : en));
    } else {
      setWasteEntries((prev: WasteEntry[]) => [entry, ...prev]);
    }
    setIsModalOpen(false);
    setEditingEntry(null);
  };

  const handleAddOrUpdateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingClient) {
        setClients((prev: Client[]) => prev.map(c => c.id === editingClient.id ? { ...c, name: newClient.name, nameCyrillic: newClient.nameCyrillic, phone: newClient.phone, defaultFeePerTon: newClient.fee } : c));
    } else {
        const client: Client = {
          id: `c-${Date.now()}`,
          name: newClient.name,
          nameCyrillic: newClient.nameCyrillic,
          phone: newClient.phone,
          defaultFeePerTon: newClient.fee,
          registrationDate: formatDateToYYYYMMDD(getKyzylordaNow())
        };
        setClients([...clients, client]);
    }
    setIsClientModalOpen(false);
    setEditingClient(null);
  };

  const openEditEntry = (entry: WasteEntry) => {
    setEditingEntry(entry);
    setNewEntry({
      clientName: entry.clientName,
      vehicleNumber: entry.vehicleNumber,
      type: entry.type,
      weight: entry.weight,
      entryDate: entry.entryDate
    });
    setIsModalOpen(true);
  };

  const openEditClient = (client: Client) => {
    setEditingClient(client);
    setNewClient({ name: client.name, nameCyrillic: client.nameCyrillic || '', phone: client.phone || '', fee: client.defaultFeePerTon });
    setIsClientModalOpen(true);
  };

  const filteredEntries = useMemo(() => {
    return (wasteEntries || []).filter(e => 
      e.entryDate === selectedDateStr && (
        e.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        e.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [wasteEntries, searchTerm, selectedDateStr]);

  const monthlyFilteredEntries = useMemo(() => {
    return (wasteEntries || []).filter(e => 
      e.entryDate.startsWith(selectedMonthStr) && (
        e.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        e.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [wasteEntries, searchTerm, selectedMonthStr]);

  const filteredClients = useMemo(() => {
    return clients.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (c.nameCyrillic || '').toLowerCase().includes(searchTerm.toLowerCase())
    ).map(client => {
      const monthlyWeight = (wasteEntries || [])
        .filter(e => e.clientName === client.name && e.entryDate.startsWith(selectedMonthStr))
        .reduce((sum, e) => sum + e.weight, 0);
      return { ...client, monthlyWeight };
    });
  }, [clients, wasteEntries, searchTerm, selectedMonthStr]);

  const dailyTotalWeight = useMemo(() => filteredEntries.reduce((acc, curr) => acc + curr.weight, 0), [filteredEntries]);
  
  const monthlyTotalWeight = useMemo(() => {
    return (wasteEntries || [])
      .filter(e => e.entryDate.startsWith(selectedMonthStr))
      .reduce((acc, curr) => acc + curr.weight, 0);
  }, [wasteEntries, selectedMonthStr]);

  const monthlyTotalCost = useMemo(() => {
    return monthlyFilteredEntries.reduce((acc, curr) => acc + curr.cost, 0);
  }, [monthlyFilteredEntries]);

  const handleDateChange = (days: number) => {
    const next = new Date(viewDate);
    if (wasteSubTab === 'monthly') {
      next.setMonth(next.getMonth() + (days > 0 ? 1 : -1));
    } else {
      next.setDate(next.getDate() + days);
    }
    setViewDate(next);
  };

  const currentJournal: WorkJournal = useMemo(() => {
    return journals[selectedDateStr] || {
      date: selectedDateStr,
      writer: user.name,
      weather: 'sunny',
      temperature: '18',
      morningWork: '1. ',
      afternoonWork: '1. ',
      specialNotes: '1. ',
      equipments: { bulldozer: '정상 가동', excavator: '정상 가동', loader: '정상 가동', trucks: '정상 가동' }
    };
  }, [journals, selectedDateStr, user.name]);

  const handleJournalChange = (field: keyof WorkJournal, value: any) => {
    setJournals(prev => ({
      ...prev,
      [selectedDateStr]: {
        ...currentJournal,
        [field]: value
      } as WorkJournal
    }));
  };

  const handleEquipmentChange = (key: keyof WorkJournal['equipments'], value: string) => {
    setJournals(prev => ({
      ...prev,
      [selectedDateStr]: {
        ...currentJournal,
        equipments: {
          ...currentJournal.equipments,
          [key]: value
        }
      } as WorkJournal
    }));
  };

  const handleSaveJournal = () => {
    alert(`${selectedDateStr} 업무일지가 성공적으로 저장되었습니다.`);
  };

  const erpHeaderStyle = "border border-[#ddd] bg-slate-100 p-3 text-center font-normal text-[11px] uppercase tracking-tighter text-[#475569]";
  const erpCellStyle = "border border-[#ddd] p-2 h-12 text-center font-normal text-[13px] text-[#475569] bg-white";
  
  const journalLabelStyle = "bg-slate-100 border-r border-[#ddd] p-2 text-center font-normal text-[11px] uppercase tracking-tighter text-[#475569] flex flex-col items-center justify-center shrink-0 w-32";
  const journalInputStyle = "w-full h-full p-4 outline-none font-normal text-[14px] text-[#475569] leading-relaxed resize-none focus:bg-blue-50/10 transition-colors border-none";
  const innerHeaderStyle = "p-2 text-center font-normal text-[10px] text-[#475569] uppercase flex flex-col items-center justify-center border-b border-[#ddd] bg-slate-50";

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

  const renderJournal = () => {
    const isRU = lang === 'ru';
    return (
      <div className="bg-white p-12 max-w-[1000px] mx-auto shadow-2xl rounded-none border border-[#ddd] print:p-0 print:shadow-none print:border-none animate-in fade-in duration-700" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
        
        {/* Header section */}
        <div className="flex items-start justify-between mb-10">
          <div className="w-1/4">
            <WithYouLogo size={80} />
            <p className="text-[10px] font-normal text-slate-400 mt-2 uppercase tracking-tighter">TOO WITH YOU E&C KYZYLORDA</p>
          </div>
          
          <div className="flex-1 text-center self-center">
            {isRU ? (
              <>
                <h2 className="text-4xl font-bold text-slate-900 tracking-tighter uppercase leading-none border-b-4 border-slate-900 inline-block pb-1 mb-2">РАБОЧИЙ ЖУРНАЛ</h2>
                <p className="text-[11px] font-normal text-slate-400 uppercase tracking-[0.4em] italic">업 무 일 지 (OPERATIONAL DAILY LOG)</p>
              </>
            ) : (
              <>
                <h2 className="text-4xl font-bold text-slate-900 tracking-tighter uppercase leading-none border-b-4 border-slate-900 inline-block pb-1 mb-2">업 무 일 지</h2>
                <p className="text-[11px] font-normal text-slate-400 uppercase tracking-[0.4em] italic">OPERATIONAL DAILY LOG (РАБОЧИЙ ЖУРНАЛ)</p>
              </>
            )}
          </div>
          
          <div className="w-1/4 flex justify-end">
            <table className="border-collapse border border-[#ddd] bg-white w-64 rounded-none overflow-hidden">
              <thead>
                <tr className="bg-slate-100 h-8">
                  {['담당', '책임자', '이사', '대표'].map((label, idx) => (
                    <th key={idx} className="border border-[#ddd] text-[10px] font-bold text-slate-900 text-center w-1/4 uppercase tracking-tighter">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="h-20">
                  <td className="border border-[#ddd] text-center align-middle relative">
                    <span className="text-[#475569] font-normal italic text-xs">{currentJournal.writer}</span>
                  </td>
                  <td className="border border-[#ddd]"></td>
                  <td className="border border-[#ddd]"></td>
                  <td className="border border-[#ddd]"></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-[#ddd] rounded-none overflow-hidden shadow-sm">
          <div className="flex border-b border-[#ddd] h-16 bg-white">
            <div className={journalLabelStyle}>
              <span>{t('date')}</span>
              <span className="text-[8px] font-medium opacity-40">DATE</span>
            </div>
            <div className="flex-1 border-r border-[#ddd] flex items-center justify-center font-normal text-2xl tabular-nums tracking-tighter text-[#475569]">
              {currentJournal.date.split('-').map((s,i)=> i===0?s.slice(-2):s).join('.')}
            </div>
            <div className={journalLabelStyle}>
              <span>날씨 / 온도</span>
              <span className="text-[8px] font-medium opacity-40">WEATHER</span>
            </div>
            <div className="flex-1 flex items-center justify-center px-6 gap-6">
               <div className="flex items-center gap-3">
                  <Sun size={24} className="text-[#FEC110] drop-shadow-[0_0_8px_rgba(254,193,16,0.5)]" />
                  <span className="font-normal text-sm text-[#475569] uppercase tracking-widest">Sunny</span>
               </div>
               <div className="h-8 w-px bg-slate-200"></div>
               <div className="flex items-center gap-2">
                  <Thermometer size={20} className="text-red-500" />
                  <span className="font-normal text-2xl tabular-nums text-[#475569]">{currentJournal.temperature}</span>
                  <span className="text-sm font-normal text-slate-400 mt-1">°C</span>
               </div>
            </div>
          </div>

          <div className="flex border-b border-[#ddd] min-h-[160px]">
            <div className={journalLabelStyle}>
              <span>오전 작업</span>
              <span className="text-[8px] font-medium opacity-40">MORNING WORKS</span>
            </div>
            <div className="flex-1">
              <textarea 
                className={journalInputStyle} 
                value={currentJournal.morningWork} 
                onChange={e => handleJournalChange('morningWork', e.target.value)}
                placeholder="1. "
              />
            </div>
          </div>

          <div className="flex border-b border-[#ddd] min-h-[160px]">
            <div className={journalLabelStyle}>
              <span>오후 작업</span>
              <span className="text-[8px] font-medium opacity-40">AFTERNOON WORKS</span>
            </div>
            <div className="flex-1">
              <textarea 
                className={journalInputStyle} 
                value={currentJournal.afternoonWork} 
                onChange={e => handleJournalChange('afternoonWork', e.target.value)}
                placeholder="1. "
              />
            </div>
          </div>

          <div className="flex border-b border-[#ddd]">
            <div className={journalLabelStyle}>
              <span>장비 가동 현황</span>
              <span className="text-[8px] font-medium opacity-40">EQUIPMENTS</span>
            </div>
            <div className="flex-1 bg-white">
               <div className="flex border-b border-[#ddd] h-10">
                  <div className={`${innerHeaderStyle} w-1/3 border-r border-[#ddd]`}>
                    <span>장비명 (NAME)</span>
                  </div>
                  <div className={`${innerHeaderStyle} flex-1`}>
                    <span>가동 및 점검상태 (STATUS)</span>
                  </div>
               </div>
               {[
                 { key: 'bulldozer', label: 'BULLDOZER' },
                 { key: 'excavator', label: 'EXCAVATOR' },
                 { key: 'loader', label: 'LOADER' },
                 { key: 'trucks', label: 'TRUCKS' }
               ].map((equip, idx) => (
                 <div key={equip.key} className={`flex h-12 ${idx !== 3 ? 'border-b border-[#ddd]' : ''}`}>
                    <div className="w-1/3 border-r border-[#ddd] flex items-center justify-center font-normal text-[13px] text-[#475569] bg-slate-50 uppercase tracking-tighter">{equip.label}</div>
                    <div className="flex-1 p-0">
                      <input 
                        className={`w-full h-full px-8 outline-none font-normal text-[14px] focus:bg-blue-50/10 transition-all border-none text-[#475569] placeholder:text-slate-200 tabular-nums`}
                        value={(currentJournal.equipments as any)[equip.key]}
                        onChange={e => handleEquipmentChange(equip.key as any, e.target.value)}
                        placeholder="..."
                      />
                    </div>
                 </div>
               ))}
            </div>
          </div>

          <div className="flex min-h-[120px]">
            <div className={journalLabelStyle}>
              <span>특이사항 / 기타</span>
              <span className="text-[8px] font-medium opacity-40 italic">NOTES</span>
            </div>
            <div className="flex-1">
              <textarea 
                className={journalInputStyle} 
                value={currentJournal.specialNotes} 
                onChange={e => handleJournalChange('specialNotes', e.target.value)}
                placeholder="1. "
              />
            </div>
          </div>
        </div>

        <div className="mt-10 text-center">
          <p className="text-[11px] font-normal text-slate-300 uppercase tracking-[0.6em] italic">
            KYZYLORDA LANDFILL INTEGRATED IMS - WORK JOURNAL SYSTEM
          </p>
        </div>

        <div className="mt-12 flex justify-center no-print">
          <button onClick={handleSaveJournal} className="flex items-center gap-3 bg-[#00AFCA] text-white px-16 py-5 rounded-none font-bold shadow-2xl hover:bg-[#008ba3] transition-all uppercase text-sm tracking-[0.2em] group">
             <Save size={22} className="group-hover:scale-110 transition-transform" /> {t('saveJournal')}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
      
      <div className="bg-white p-6 rounded-none border border-slate-200 shadow-sm flex items-center justify-between no-print">
         <div className="flex items-center gap-6">
            <div className="flex bg-slate-50 border border-slate-200 p-1.5 rounded-none shadow-inner">
              <button onClick={() => handleDateChange(-1)} className="p-2 hover:bg-white rounded-none transition-all text-slate-400 hover:text-slate-900"><ChevronLeft size={20}/></button>
              <div className="px-6 flex items-center gap-3 min-w-[220px] justify-center">
                <Calendar size={18} className="text-[#00AFCA]" />
                <span className="font-normal text-[#475569] text-[16px] tracking-tighter uppercase tabular-nums">
                  {wasteSubTab === 'monthly' 
                    ? viewDate.toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'ru-KZ', { year: '2-digit', month: '2-digit' })
                    : viewDate.toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'ru-KZ', { year: '2-digit', month: '2-digit', day: '2-digit' })
                  }
                </span>
              </div>
              <button onClick={() => handleDateChange(1)} className="p-2 hover:bg-white rounded-none transition-all text-slate-400 hover:text-slate-900"><ChevronRight size={20}/></button>
            </div>
            
            {wasteSubTab !== 'journal' && (
              <div className="flex gap-8 pl-8 border-l border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 rounded-none flex items-center justify-center text-blue-600"><Package size={20} /></div>
                  <div>
                    <p className="text-[9px] font-normal text-slate-400 uppercase tracking-widest mb-0.5">{wasteSubTab === 'monthly' ? t('monthlyWaste') : '일일 매립량'}</p>
                    <h5 className="font-normal text-lg tabular-nums leading-none text-[#475569]">
                      {wasteSubTab === 'monthly' ? monthlyTotalWeight.toFixed(2) : dailyTotalWeight.toFixed(2)} 
                      <span className="text-[10px] text-slate-400">{t('unitTon')}</span>
                    </h5>
                  </div>
                </div>
                {wasteSubTab === 'monthly' && (
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-amber-50 rounded-none flex items-center justify-center text-amber-600"><TrendingUp size={20} /></div>
                    <div>
                      <p className="text-[9px] font-normal text-slate-400 uppercase tracking-widest mb-0.5">{t('cost')}</p>
                      <h5 className="font-normal text-lg tabular-nums leading-none text-amber-600">{monthlyTotalCost.toLocaleString()} <span className="text-[10px] text-slate-400">{t('unitKzt')}</span></h5>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-emerald-50 rounded-none flex items-center justify-center text-emerald-600"><TrendingUp size={20} /></div>
                  <div>
                    <p className="text-[9px] font-normal text-slate-400 uppercase tracking-widest mb-0.5">전체 누계량</p>
                    <h5 className="font-normal text-lg tabular-nums leading-none text-emerald-600">{monthlyTotalWeight.toFixed(2)} <span className="text-[10px] text-slate-400">{t('unitTon')}</span></h5>
                  </div>
                </div>
              </div>
            )}
         </div>

         <div className="flex gap-3">
            <button onClick={() => window.print()} className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-5 py-2.5 rounded-none font-bold text-xs hover:bg-slate-50 transition-all uppercase"><Printer size={16} /> 인쇄</button>
            <button 
              onClick={() => {
                if(wasteSubTab === 'logs' || wasteSubTab === 'monthly') { 
                    setEditingEntry(null); 
                    setNewEntry({ clientName: clients[0]?.name || '', vehicleNumber: '', type: WasteType.General, weight: 0, entryDate: selectedDateStr });
                    setIsModalOpen(true); 
                } else if (wasteSubTab === 'clients') { 
                    setEditingClient(null); 
                    setNewClient({ name: '', nameCyrillic: '', phone: '', fee: 2200 });
                    setIsClientModalOpen(true); 
                } else {
                  handleSaveJournal();
                }
              }}
              className="px-6 py-2.5 bg-[#00AFCA] text-white font-bold rounded-none hover:bg-[#008ba3] transition-all flex items-center gap-2 text-xs shadow-lg shadow-cyan-100 uppercase"
            >
              <Plus size={18} /> 
              {wasteSubTab === 'logs' || wasteSubTab === 'monthly' ? t('addWaste') : 
               wasteSubTab === 'clients' ? t('addClient') : t('saveJournal')}
            </button>
         </div>
      </div>

      <div className="bg-white p-1 overflow-hidden print:p-0">
           {wasteSubTab === 'logs' ? (
             <>
               <div className="overflow-x-auto border border-[#ddd] rounded-none">
                <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className={erpHeaderStyle} style={{ width: '12%' }}>{t('date')}</th>
                        <th className={`${erpHeaderStyle} text-left px-4`}>{t('clientName')}</th>
                        <th className={erpHeaderStyle} style={{ width: '15%' }}>{t('vehicleNumber')}</th>
                        <th className={erpHeaderStyle} style={{ width: '12%' }}>{t('type')}</th>
                        <th className={erpHeaderStyle} style={{ width: '15%' }}>{t('weight')} (Ton)</th>
                        <th className={`${erpHeaderStyle} no-print`} style={{ width: '10%' }}>{t('action')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEntries.map(e => (
                        <tr key={e.id} className="hover:bg-blue-50/20 transition-all">
                          <td className={`${erpCellStyle} tabular-nums`}>{e.entryDate.split('-').map((s,i)=> i===0?s.slice(-2):s).join('.')}</td>
                          <td className={`${erpCellStyle} text-left px-4`}>
                            {renderClientName(e.clientName, e.clientNameCyrillic)}
                          </td>
                          <td className={`${erpCellStyle} uppercase text-blue-800 font-normal tabular-nums`}>{e.vehicleNumber}</td>
                          <td className={erpCellStyle}>
                             <span className={`px-2 py-0.5 rounded-none text-[10px] font-normal border ${e.type === WasteType.General ? 'bg-slate-100 border-slate-300' : 'bg-orange-50 border-orange-200 text-orange-600'}`}>{e.type}</span>
                          </td>
                          <td className={`${erpCellStyle} text-right tabular-nums text-lg font-normal pr-6`}>{e.weight.toFixed(2)}</td>
                          <td className={`${erpCellStyle} no-print`}>
                             <div className="flex justify-center gap-2">
                                <button onClick={() => openEditEntry(e)} className="p-1.5 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-none transition-all"><Edit3 size={14}/></button>
                                <button onClick={() => setWasteEntries((prev: WasteEntry[]) => prev.filter(en => en.id !== e.id))} className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-none transition-all"><Trash2 size={14}/></button>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-200 text-slate-900 font-bold">
                        <td colSpan={4} className="border border-[#ddd] px-6 py-5 text-right uppercase tracking-[0.2em] text-[10px] opacity-60 text-[#475569]">{t('dailyTotal')}</td>
                        <td className="border border-[#ddd] px-6 py-5 text-right text-2xl text-blue-800 tabular-nums">{dailyTotalWeight.toFixed(2)} <span className="text-xs ml-1 text-slate-500">{t('unitTon')}</span></td>
                        <td className="border border-[#ddd] no-print"></td>
                      </tr>
                    </tfoot>
                </table>
               </div>
             </>
           ) : wasteSubTab === 'monthly' ? (
             <>
               <div className="overflow-x-auto border border-[#ddd] rounded-none">
                <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className={erpHeaderStyle} style={{ width: '12%' }}>{t('date')}</th>
                        <th className={`${erpHeaderStyle} text-left px-4`}>{t('clientName')}</th>
                        <th className={erpHeaderStyle} style={{ width: '15%' }}>{t('weight')} (Ton)</th>
                        <th className={erpHeaderStyle} style={{ width: '12%' }}>{t('type')}</th>
                        <th className={erpHeaderStyle} style={{ width: '18%' }}>{t('cost')} (KZT)</th>
                        <th className={`${erpHeaderStyle} no-print`} style={{ width: '10%' }}>{t('action')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthlyFilteredEntries.map(e => (
                        <tr key={e.id} className="hover:bg-blue-50/20 transition-all">
                          <td className={`${erpCellStyle} tabular-nums`}>{e.entryDate.split('-').map((s,i)=> i===0?s.slice(-2):s).join('.')}</td>
                          <td className={`${erpCellStyle} text-left px-4`}>
                             {renderClientName(e.clientName, e.clientNameCyrillic)}
                          </td>
                          <td className={`${erpCellStyle} text-right tabular-nums text-lg font-normal pr-6`}>{e.weight.toFixed(2)}</td>
                          <td className={erpCellStyle}>
                             <span className={`px-2 py-0.5 rounded-none text-[10px] font-normal border ${e.type === WasteType.General ? 'bg-slate-100 border-slate-300' : 'bg-orange-50 border-orange-200 text-orange-600'}`}>{e.type}</span>
                          </td>
                          <td className={`${erpCellStyle} text-right tabular-nums font-normal pr-6 text-emerald-600`}>{e.cost.toLocaleString()}</td>
                          <td className={`${erpCellStyle} no-print`}>
                             <div className="flex justify-center gap-2">
                                <button onClick={() => openEditEntry(e)} className="p-1.5 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-none transition-all"><Edit3 size={14}/></button>
                                <button onClick={() => setWasteEntries((prev: WasteEntry[]) => prev.filter(en => en.id !== e.id))} className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-none transition-all"><Trash2 size={14}/></button>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-200 text-[#475569] font-bold">
                        <td colSpan={2} className="border border-[#ddd] px-6 py-5 text-right uppercase tracking-[0.2em] text-[10px] opacity-60">{t('monthlyTotal')}</td>
                        <td className="border border-[#ddd] px-6 py-5 text-right text-2xl text-blue-800 tabular-nums">{monthlyTotalWeight.toFixed(2)} <span className="text-xs ml-1 text-slate-500">{t('unitTon')}</span></td>
                        <td className="border border-[#ddd]"></td>
                        <td className="border border-[#ddd] px-6 py-5 text-right text-2xl text-emerald-700 tabular-nums">{monthlyTotalCost.toLocaleString()} <span className="text-xs ml-1 text-slate-500">{t('unitKzt')}</span></td>
                        <td className="border border-[#ddd] no-print"></td>
                      </tr>
                    </tfoot>
                </table>
               </div>
             </>
           ) : wasteSubTab === 'clients' ? (
             <div className="overflow-x-auto border border-[#ddd] rounded-none">
                <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className={erpHeaderStyle}>{t('clientName')}</th>
                        <th className={erpHeaderStyle} style={{ width: '15%' }}>{t('phone')}</th>
                        <th className={erpHeaderStyle} style={{ width: '12%' }}>{t('unitPrice')} (KZT/Ton)</th>
                        <th className={erpHeaderStyle} style={{ width: '15%' }}>{t('currentMonthWeight')} (Ton)</th>
                        <th className={erpHeaderStyle} style={{ width: '12%' }}>{t('regDate')}</th>
                        <th className={`${erpHeaderStyle} no-print`} style={{ width: '10%' }}>{t('action')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredClients.map(c => (
                        <tr key={c.id} className="hover:bg-blue-50/20 transition-all">
                          <td className={`${erpCellStyle} text-left px-4`}>
                             {renderClientName(c.name, c.nameCyrillic)}
                          </td>
                          <td className={`${erpCellStyle} tabular-nums`}>{c.phone || '+7 7XX XXX XXXX'}</td>
                          <td className={`${erpCellStyle} tabular-nums`}>{c.defaultFeePerTon.toLocaleString()}</td>
                          <td className={`${erpCellStyle} text-right font-normal text-emerald-600 text-lg tabular-nums pr-6`}>{(c as any).monthlyWeight.toFixed(2)}</td>
                          <td className={`${erpCellStyle} tabular-nums`}>{c.registrationDate?.split('-').map((s,i)=> i===0?s.slice(-2):s).join('.') || '23.01.01'}</td>
                          <td className={`${erpCellStyle} no-print`}>
                             <div className="flex justify-center gap-2">
                                <button onClick={() => openEditClient(c)} className="p-1.5 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-none transition-all"><Edit3 size={14}/></button>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                </table>
             </div>
           ) : (
             renderJournal()
           )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative w-full max-w-xl bg-white p-12 shadow-2xl rounded-none border-4 border-slate-900" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
            <h3 className="text-2xl font-bold text-slate-900 tracking-tighter uppercase mb-8">{editingEntry ? t('editWaste') : t('addWaste')}</h3>
            <form className="space-y-6" onSubmit={handleAddOrUpdateEntry}>
              <div className="space-y-1">
                <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-2">{t('clientName')}</label>
                <select required value={newEntry.clientName} onChange={e => setNewEntry({...newEntry, clientName: e.target.value})} className="w-full px-8 py-4 bg-gray-50 border border-slate-200 font-normal text-[#475569] rounded-none outline-none">
                  {clients.map(c => <option key={c.id} value={c.name}>{lang === 'ru' || lang === 'kz' ? (c.nameCyrillic || c.name) : c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-2">{t('vehicleNumber')}</label>
                  <input required type="text" value={newEntry.vehicleNumber} onChange={e => setNewEntry({...newEntry, vehicleNumber: e.target.value.toUpperCase()})} className="w-full px-8 py-4 bg-gray-50 border border-slate-200 font-normal text-[#475569] rounded-none outline-none tabular-nums" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-2">{t('weight')} (Ton)</label>
                  <input required type="number" step="0.01" value={newEntry.weight} onChange={e => setNewEntry({...newEntry, weight: parseFloat(e.target.value)})} className="w-full px-8 py-4 bg-gray-50 border border-slate-200 font-normal text-[#475569] rounded-none outline-none tabular-nums" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-2">{t('date')}</label>
                <input required type="date" value={newEntry.entryDate} onChange={e => setNewEntry({...newEntry, entryDate: e.target.value})} className="w-full px-8 py-4 bg-gray-50 border border-slate-200 font-normal text-[#475569] rounded-none outline-none tabular-nums" />
              </div>
              <div className="pt-8 flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 bg-gray-100 text-slate-500 font-bold uppercase rounded-none">Cancel</button>
                <button type="submit" className="flex-2 py-5 bg-[#00AFCA] text-white font-bold uppercase rounded-none shadow-xl">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isClientModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsClientModalOpen(false)}></div>
          <div className="relative w-full max-w-xl bg-white p-12 shadow-2xl rounded-none border-4 border-slate-900" style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}>
            <h3 className="text-2xl font-bold text-slate-900 tracking-tighter uppercase mb-8">{editingClient ? t('editClient') : t('addClient')}</h3>
            <form className="space-y-6" onSubmit={handleAddOrUpdateClient}>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                    <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-2">성명 (한글)</label>
                    <input required type="text" value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} className="w-full px-8 py-4 bg-gray-50 border border-slate-200 font-normal text-[#475569] rounded-none outline-none" />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-2">성명 (Cyrillic)</label>
                    <input required type="text" value={newClient.nameCyrillic} onChange={e => setNewClient({...newClient, nameCyrillic: e.target.value})} className="w-full px-8 py-4 bg-gray-50 border border-slate-200 font-normal text-[#475569] rounded-none outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                    <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-2">{t('phone')}</label>
                    <input type="text" value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} className="w-full px-8 py-4 bg-gray-50 border border-slate-200 font-normal text-[#475569] rounded-none outline-none tabular-nums" />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-2">{t('unitPrice')} (KZT)</label>
                    <input required type="number" value={newClient.fee} onChange={e => setNewClient({...newClient, fee: parseInt(e.target.value)})} className="w-full px-8 py-4 bg-gray-50 border border-slate-200 font-normal text-[#475569] rounded-none outline-none tabular-nums" />
                </div>
              </div>
              <div className="pt-8 flex gap-4">
                <button type="button" onClick={() => setIsClientModalOpen(false)} className="flex-1 py-5 bg-gray-100 text-slate-500 font-bold uppercase rounded-none">Cancel</button>
                <button type="submit" className="flex-2 py-5 bg-[#00AFCA] text-white font-bold uppercase rounded-none shadow-xl">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WasteLogs;
