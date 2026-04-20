/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { Search, Plus, Edit2, Trash2, User, Phone, MapPin, Calendar, ArrowLeft, FileSpreadsheet } from 'lucide-react';
import { motion } from 'motion/react';
import { Student, ClassName } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Props {
  students: Student[];
  onAdd: (student: Student) => void;
  onUpdate: (student: Student) => void;
  onDelete: (id: string) => void;
}

const CLASSES: ClassName[] = ['Play', 'Nursery', 'Prep', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

export default function StudentManager({ students, onAdd, onUpdate, onDelete }: Props) {
  const [selectedClass, setSelectedClass] = useState<ClassName | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Student>>({
    className: 'Play',
    feeStatus: 'Unpaid',
    monthlyFee: 2000
  });

  const filteredStudents = students.filter(s => {
    const matchesClass = selectedClass === 'All' || s.className === selectedClass;
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         s.fatherName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (editingId) {
      onUpdate({ ...formData, id: editingId } as Student);
      setEditingId(null);
    } else {
      onAdd({ ...formData, id: Math.random().toString(36).substr(2, 9), feeHistory: [] } as Student);
      setIsAdding(false);
    }
    setFormData({ className: 'Play', monthlyFee: 2000 });
  };

  const handleDownloadFeeCard = (student: Student) => {
    const doc = new jsPDF();
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June', 
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    // Card Header
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('IQRA SCHOOL SYSTEM', 105, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text('ANNUAL STUDENT FEE CARD', 105, 30, { align: 'center' });

    // Student Information
    doc.setTextColor(20, 20, 20);
    doc.setFontSize(12);
    doc.text(`Student Name: ${student.name}`, 20, 55);
    doc.text(`Father's Name: ${student.fatherName}`, 20, 65);
    doc.text(`Class: ${student.className}`, 140, 55);
    doc.text(`Roll No: ${student.id}`, 140, 65);
    doc.text(`Phone: ${student.phone}`, 20, 75);
    doc.text(`Fee Amount: Rs. ${student.monthlyFee}`, 140, 75);

    // Fee Ledger Table
    autoTable(doc, {
      startY: 85,
      head: [['Month', 'Amount', 'Date Paid', 'Receipt No', 'Authorized Sign']],
      body: months.map(m => [m, `Rs. ${student.monthlyFee}`, '', '', '']),
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255] },
      styles: { fontSize: 10, cellPadding: 5 },
      columnStyles: {
        0: { fontStyle: 'bold' }
      }
    });

    // Footer
    const finalY = (doc as any).lastAutoTable.finalY + 20;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text('Note: Please keep this card safe. This card is valid for one academic year.', 105, finalY, { align: 'center' });
    doc.text('Official Seal & Signature of Headmaster', 105, finalY + 15, { align: 'center' });

    doc.save(`${student.name}_Fee_Card.pdf`);
  };

  return (
    <div>
      {isAdding || editingId ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold font-display">{editingId ? 'Edit Student' : 'Add New Student'}</h3>
            <button onClick={() => { setIsAdding(false); setEditingId(null); }} className="btn-secondary">
              <ArrowLeft className="w-4 h-4 mr-2 inline" /> Back
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">Student Name</label>
                <input 
                  required
                  className="input-field"
                  value={formData.name || ''}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">Father's Name</label>
                <input 
                  required
                  className="input-field"
                  value={formData.fatherName || ''}
                  onChange={e => setFormData({ ...formData, fatherName: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Class</label>
                  <select 
                    className="input-field"
                    value={formData.className}
                    onChange={e => setFormData({ ...formData, className: e.target.value as ClassName })}
                  >
                    {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Phone Number</label>
                  <input 
                    required
                    className="input-field"
                    value={formData.phone || ''}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">Address</label>
                <textarea 
                  required
                  className="input-field h-24 pt-2"
                  value={formData.address || ''}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Admission Date</label>
                  <input 
                    required
                    type="date"
                    className="input-field"
                    value={formData.admissionDate || ''}
                    onChange={e => setFormData({ ...formData, admissionDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Monthly Fee (Rs.)</label>
                  <input 
                    required
                    type="number"
                    className="input-field"
                    value={formData.monthlyFee || 2000}
                    onChange={e => setFormData({ ...formData, monthlyFee: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>
            
            <div className="md:col-span-2 pt-4">
              <button type="submit" className="btn-primary w-full py-3">
                {editingId ? 'Update Student Record' : 'Enroll Student'}
              </button>
            </div>
          </form>
        </motion.div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search students..." 
                  className="pl-10 pr-4 py-2 bg-white rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 w-64 text-sm"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
              <select 
                className="bg-white px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none"
                value={selectedClass}
                onChange={e => setSelectedClass(e.target.value as any)}
              >
                <option value="All">All Classes</option>
                {CLASSES.map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </div>
            <button onClick={() => setIsAdding(true)} className="btn-primary flex items-center">
              <Plus className="w-4 h-4 mr-2" /> New Admission
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredStudents.map(student => (
              <motion.div 
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key={student.id} 
                className="card p-6 hover:border-blue-200 transition-colors group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 font-bold text-lg">
                      {student.name[0]}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{student.name}</h4>
                      <p className="text-xs font-medium text-slate-500">S/O {student.fatherName}</p>
                    </div>
                  </div>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => {
                        setEditingId(student.id);
                        setFormData(student);
                      }}
                      className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => onDelete(student.id)}
                      className="p-2 hover:bg-red-50 text-red-600 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <div className="flex items-center text-sm text-slate-600">
                    <User className="w-4 h-4 mr-2 text-slate-400" />
                    <span>Class {student.className}</span>
                  </div>
                  <div className="flex items-center text-sm text-slate-600">
                    <Phone className="w-4 h-4 mr-2 text-slate-400" />
                    <span>{student.phone}</span>
                  </div>
                  <div className="flex items-center text-sm text-slate-600">
                    <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                    <span className="truncate">{student.address}</span>
                  </div>
                  <div className="flex items-center text-sm text-slate-600">
                    <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                    <span>Admitted on {student.admissionDate}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Monthly Fee</p>
                      <p className="text-sm font-bold text-slate-900">Rs. {student.monthlyFee}</p>
                    </div>
                    <button 
                      onClick={() => handleDownloadFeeCard(student)}
                      className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all group/btn"
                      title="Download One-Click Fee Card"
                    >
                      <FileSpreadsheet className="w-5 h-5" />
                    </button>
                  </div>
                  {(() => {
                    const currentMonth = new Date().toLocaleString('default', { month: 'long' });
                    const record = student.feeHistory?.find(h => h.month === currentMonth);
                    const status = record?.status || 'Unpaid';
                    return (
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        status === 'Paid' ? 'bg-emerald-100 text-emerald-600' : 
                        status === 'Partial' ? 'bg-orange-100 text-orange-600' :
                        status === 'Overdue' ? 'bg-red-100 text-red-600' :
                        'bg-slate-100 text-slate-500'
                      }`}>
                        {status}
                      </span>
                    );
                  })()}
                </div>
              </motion.div>
            ))}
          </div>

          {filteredStudents.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-slate-400">No students found matching your criteria.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
