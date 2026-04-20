/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  Search, 
  Wallet, 
  FileText, 
  CheckCircle2, 
  X,
  XCircle, 
  Clock, 
  PieChart as PieIcon, 
  Download, 
  Filter, 
  ChevronRight, 
  History,
  Smartphone,
  Building2,
  Banknote,
  MoreVertical,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Student, PaymentMethod, FeeStatus } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Props {
  students: Student[];
  onUpdateStatus: (id: string, month: string, year: number, status: FeeStatus, paidAmount: number, method?: PaymentMethod) => void;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const YEARS = Array.from({ length: 27 }, (_, i) => 2024 + i); // 2024 to 2050

export default function FeeManager({ students, onUpdateStatus }: Props) {
  const [selectedMonth, setSelectedMonth] = useState(MONTHS[new Date().getMonth()]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FeeStatus | 'All'>('All');
  const [selectedStudentHistory, setSelectedStudentHistory] = useState<Student | null>(null);
  
  // Quick collect state
  const [collectingId, setCollectingId] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');

  const filteredStudents = students.filter(s => {
    const record = s.feeHistory?.find(h => h.month === selectedMonth && h.year === selectedYear);
    const status = record?.status || 'Unpaid';
    
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         s.fatherName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatus = (student: Student, month: string, year: number): FeeStatus => {
    const record = student.feeHistory?.find(h => h.month === month && h.year === year);
    return record?.status || 'Unpaid';
  };

  const calculateStats = () => {
    let received = 0;
    let pending = 0;
    let countPaid = 0;
    let countUnpaid = 0;

    students.forEach(s => {
      const record = s.feeHistory?.find(h => h.month === selectedMonth && h.year === selectedYear);
      received += record?.paidAmount || 0;
      pending += s.monthlyFee - (record?.paidAmount || 0);
      if (record?.status === 'Paid') countPaid++;
      else countUnpaid++;
    });

    return { received, pending, countPaid, countUnpaid };
  };

  const stats = calculateStats();

  const handleCollect = (id: string) => {
    const student = students.find(s => s.id === id);
    if (!student) return;
    
    let status: FeeStatus = 'Paid';
    if (paymentAmount === 0) status = 'Unpaid';
    else if (paymentAmount < student.monthlyFee) status = 'Partial';
    
    onUpdateStatus(id, selectedMonth, selectedYear, status, paymentAmount, paymentMethod);
    setCollectingId(null);
  };

  const handleGenerateVoucher = (student: Student) => {
    const doc = new jsPDF();
    const dateStr = `${new Date().getDate()}/${new Date().getMonth() + 1}/${new Date().getFullYear()}`;
    
    // Design
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, 210, 50, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(26);
    doc.setFont('helvetica', 'bold');
    doc.text('IQRA SCHOOL SYSTEM', 105, 25, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text(`FEE VOUCHER - ${selectedMonth.toUpperCase()} ${selectedYear}`, 105, 38, { align: 'center' });

    doc.setTextColor(20, 20, 20);
    doc.setFontSize(12);
    doc.text(`Voucher Date: ${dateStr}`, 140, 65);
    
    autoTable(doc, {
      startY: 75,
      body: [
        ['Student Name', student.name],
        ['Father Name', student.fatherName],
        ['Class', student.className],
        ['Monthly Fee', `Rs. ${student.monthlyFee}`],
        ['Due Date', `10th ${selectedMonth} ${selectedYear}`]
      ],
      theme: 'plain',
      styles: { fontSize: 13, cellPadding: 8 }
    });

    const finalY = (doc as any).lastAutoTable.finalY + 20;
    doc.setDrawColor(200, 200, 200);
    doc.line(20, finalY, 190, finalY);
    
    doc.setFontSize(10);
    doc.text('Note: Late fee fine of Rs. 100 will apply after the 10th.', 20, finalY + 10);
    doc.text('Authorized Signature & School Seal', 140, finalY + 30);

    doc.save(`${student.name}_${selectedMonth}_Fee.pdf`);
  };

  const exportReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text(`${selectedMonth} ${selectedYear} Collection Report`, 105, 20, { align: 'center' });
    
    autoTable(doc, {
      startY: 35,
      head: [['Student', 'Class', 'Status', 'Paid', 'Pending']],
      body: filteredStudents.map(s => {
        const record = s.feeHistory?.find(h => h.month === selectedMonth && h.year === selectedYear);
        return [
          s.name,
          s.className,
          record?.status || 'Unpaid',
          `Rs. ${record?.paidAmount || 0}`,
          `Rs. ${s.monthlyFee - (record?.paidAmount || 0)}`
        ];
      })
    });
    
    doc.save(`Fee_Report_${selectedMonth}_${selectedYear}.pdf`);
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Header & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Month</label>
          <select 
            className="input-field py-2"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Year</label>
          <select 
            className="input-field py-2"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Search Student</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              className="input-field py-2 pl-10"
              placeholder="Name or Father Name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Status Filter</label>
          <div className="flex space-x-2">
            <select 
              className="input-field py-2"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Unpaid">Unpaid</option>
              <option value="Partial">Partial</option>
              <option value="Overdue">Overdue</option>
            </select>
            <button onClick={exportReport} className="btn-secondary px-3" title="Export Report">
              <Download className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <div className="card p-6 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg shadow-emerald-100">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4 text-emerald-100">Total Collection</p>
          <div className="flex items-center justify-between">
            <p className="text-3xl font-black">Rs. {stats.received}</p>
            <PieIcon className="w-8 h-8 opacity-20" />
          </div>
        </div>
        <div className="card p-6 bg-gradient-to-br from-red-500 to-red-600 text-white border-0 shadow-lg shadow-red-100">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4 text-red-100">Pending Dues</p>
          <div className="flex items-center justify-between">
            <p className="text-3xl font-black">Rs. {stats.pending}</p>
            <Clock className="w-8 h-8 opacity-20" />
          </div>
        </div>
        <div className="card p-6 border-slate-200">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4 text-slate-400">Total Progress</p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-black text-slate-900">{stats.countPaid}</p>
              <p className="text-xs text-slate-500">Paid Students</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-slate-300">{stats.countUnpaid}</p>
              <p className="text-xs text-slate-500">Pending</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Student List */}
      <div className="card overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Student</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Fee Status</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Payment</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.map(student => {
              const record = student.feeHistory?.find(h => h.month === selectedMonth && h.year === selectedYear);
              const status = record?.status || 'Unpaid';
              return (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                        {student.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm leading-none">{student.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-tighter">Class {student.className} • S/O {student.fatherName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select 
                      value={status}
                      onChange={(e) => {
                        const newStatus = e.target.value as FeeStatus;
                        const amount = newStatus === 'Paid' ? student.monthlyFee : 0;
                        onUpdateStatus(student.id, selectedMonth, selectedYear, newStatus, amount, 'Cash');
                      }}
                      className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-0 cursor-pointer focus:ring-0 ${
                        status === 'Paid' ? 'bg-emerald-100 text-emerald-600' :
                        status === 'Partial' ? 'bg-orange-100 text-orange-600' :
                        status === 'Overdue' ? 'bg-red-100 text-red-600' : 
                        'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <option value="Paid">Paid</option>
                      <option value="Unpaid">Unpaid</option>
                      <option value="Partial">Partial</option>
                      <option value="Overdue">Overdue</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-900 leading-none">Rs. {record?.paidAmount || 0}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">of Rs. {student.monthlyFee}</p>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button 
                      onClick={() => setSelectedStudentHistory(student)}
                      className="p-2 hover:bg-slate-100 text-slate-600 rounded-xl transition-all"
                      title="Yearly Record"
                    >
                      <History className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => {
                        setCollectingId(student.id);
                        setPaymentAmount(student.monthlyFee);
                      }}
                      className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                      title="Quick Pay"
                    >
                      <Wallet className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => handleGenerateVoucher(student)}
                      className="p-2 hover:bg-slate-100 text-slate-400 rounded-xl transition-all"
                      title="Generate Voucher"
                    >
                      <FileText className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Payment Collection Modal */}
      <AnimatePresence>
        {collectingId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setCollectingId(null)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white w-full max-w-md rounded-[2rem] shadow-2xl p-8"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-black font-display uppercase tracking-tighter">Collect Payment</h3>
                <button onClick={() => setCollectingId(null)} className="p-2 hover:bg-slate-100 rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Amount Received (PKR)</label>
                  <input 
                    type="number" 
                    className="input-field text-2xl font-black py-4"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  />
                  <p className="text-xs text-slate-400 mt-2 font-bold uppercase tracking-widest">
                    Total Due: Rs. {students.find(s => s.id === collectingId)?.monthlyFee}
                  </p>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-4">Payment Method</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'Cash', icon: Banknote, color: 'emerald' },
                      { id: 'JazzCash', icon: Smartphone, color: 'red' },
                      { id: 'EasyPaisa', icon: Smartphone, color: 'emerald' },
                      { id: 'Bank', icon: Building2, color: 'blue' }
                    ].map(method => (
                      <button 
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                        className={`flex items-center p-4 rounded-2xl border-2 transition-all ${
                          paymentMethod === method.id 
                            ? `border-${method.color}-500 bg-${method.color}-50 text-${method.color}-700 font-bold shadow-md` 
                            : 'border-slate-100 hover:border-slate-300'
                        }`}
                      >
                        <method.icon className="w-5 h-5 mr-3" />
                        <span className="text-sm">{method.id}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    onClick={() => handleCollect(collectingId)}
                    className="btn-primary w-full py-5 text-lg font-black uppercase tracking-widest shadow-xl shadow-blue-100"
                  >
                    Confirm Collection
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Yearly History Modal */}
      <AnimatePresence>
        {selectedStudentHistory && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"
              onClick={() => setSelectedStudentHistory(null)}
            />
            <motion.div 
              initial={{ y: 50, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="relative bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl p-10 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center space-x-6">
                  <div className="w-16 h-16 rounded-[1.5rem] bg-blue-600 flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-blue-100">
                    {selectedStudentHistory.name[0]}
                  </div>
                  <div>
                    <h3 className="text-3xl font-black font-display uppercase tracking-tighter leading-none">{selectedStudentHistory.name}</h3>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-2">{selectedStudentHistory.className} • Annual Fee Audit Ledger</p>
                  </div>
                </div>
                <button onClick={() => setSelectedStudentHistory(null)} className="p-3 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-all">
                  <X className="w-6 h-6 text-slate-500" />
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {MONTHS.map(month => {
                  const status = getStatus(selectedStudentHistory, month, selectedYear);
                  return (
                    <div 
                      key={month} 
                      className={`p-6 rounded-3xl border transition-all ${
                        status === 'Paid' ? 'border-emerald-100 bg-emerald-50/30' :
                        status === 'Partial' ? 'border-orange-100 bg-orange-50/30' :
                        status === 'Overdue' ? 'border-red-100 bg-red-50/30' :
                        'border-slate-100 bg-slate-50/30'
                      }`}
                    >
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">{month}</p>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-[0.2em] ${
                          status === 'Paid' ? 'bg-emerald-500 text-white' :
                          status === 'Partial' ? 'bg-orange-500 text-white' :
                          status === 'Overdue' ? 'bg-red-500 text-white' :
                          'bg-slate-400 text-white'
                        }`}>
                          {status}
                        </span>
                        {status === 'Paid' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                        {status === 'Overdue' && <AlertCircle className="w-4 h-4 text-red-500" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-12 flex justify-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Contact Parent for Assistance: <span className="text-blue-600">{selectedStudentHistory.phone}</span></p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
