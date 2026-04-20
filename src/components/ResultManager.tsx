import { useState, useEffect } from 'react';
import { GraduationCap, Plus, Download, FileText, Search, Calculator, Book, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Student, ExamResult, ClassName } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Subject {
  id: string;
  name: string;
  totalMarks: number;
}

interface Props {
  students: Student[];
}

export default function ResultManager({ students }: Props) {
  const [selectedClass, setSelectedClass] = useState<ClassName>('1st');
  const [loadingAI, setLoadingAI] = useState<string | null>(null);
  const [marks, setMarks] = useState<Record<string, Record<string, number>>>(() => {
    const saved = localStorage.getItem('rss_marks');
    return saved ? JSON.parse(saved) : {};
  });
  
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('rss_subjects');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Urdu', totalMarks: 100 },
      { id: '2', name: 'English', totalMarks: 100 },
      { id: '3', name: 'Math', totalMarks: 100 },
    ];
  });

  const [newSubName, setNewSubName] = useState('');
  const [newSubTotal, setNewSubTotal] = useState(100);
  const [showSubConfig, setShowSubConfig] = useState(false);

  useEffect(() => {
    localStorage.setItem('rss_marks', JSON.stringify(marks));
  }, [marks]);

  useEffect(() => {
    localStorage.setItem('rss_subjects', JSON.stringify(subjects));
  }, [subjects]);

  const classStudents = students.filter(s => s.className === selectedClass);

  const addSubject = () => {
    if (!newSubName) return;
    const newSub: Subject = {
      id: Math.random().toString(36).substr(2, 9),
      name: newSubName,
      totalMarks: newSubTotal
    };
    setSubjects([...subjects, newSub]);
    setNewSubName('');
  };

  const removeSubject = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id));
  };

  const calculateGrade = (percentage: number) => {
    if (percentage >= 80) return 'A+';
    if (percentage >= 70) return 'A';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
  };

  const handleDownloadResult = async (student: Student) => {
    const studentMarks = marks[student.id] || {};
    const marksList = subjects.map(sub => ({
      name: sub.name,
      total: sub.totalMarks,
      obtained: studentMarks[sub.id] || 0
    }));

    const totalObtained = marksList.reduce((acc, m) => acc + m.obtained, 0);
    const totalPossible = marksList.reduce((acc, m) => acc + m.total, 0);
    const percentage = (totalObtained / totalPossible) * 100;

    setLoadingAI(student.id);
    try {
      const doc = new jsPDF();
      
      doc.setFillColor(37, 99, 235);
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('IQRA SCHOOL SYSTEM', 105, 20, { align: 'center' });
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'normal');
      doc.text('STUDENT RESULT CARD', 105, 30, { align: 'center' });
      
      doc.setTextColor(20, 20, 20);
      doc.setFontSize(11);
      doc.text(`Student Name: ${student.name}`, 20, 50);
      doc.text(`Father's Name: ${student.fatherName}`, 20, 58);
      doc.text(`Class: ${student.className}`, 140, 50);
      doc.text(`Roll No: ${student.id}`, 140, 58);
      
      autoTable(doc, {
        startY: 70,
        head: [['Subject', 'Total Marks', 'Obtained Marks', 'Grade', 'Status']],
        body: marksList.map(m => {
          const perc = (m.obtained / m.total) * 100;
          return [
            m.name,
            m.total,
            m.obtained,
            calculateGrade(perc),
            perc >= 40 ? 'Pass' : 'Fail'
          ];
        }),
        theme: 'grid',
        headStyles: { fillColor: [37, 99, 235] },
        styles: { fontSize: 10, cellPadding: 5 }
      });

      const finalY = (doc as any).lastAutoTable.finalY + 15;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(`Total Marks: ${totalObtained} / ${totalPossible}`, 20, finalY);
      doc.text(`Percentage: ${percentage.toFixed(2)}%`, 140, finalY);
      doc.text(`Final Grade: ${calculateGrade(percentage)}`, 140, finalY + 10);

      doc.setFontSize(10);
      doc.text('__________________________', 20, finalY + 40);
      doc.text('Class Teacher Signature', 20, finalY + 48);
      
      doc.text('__________________________', 140, finalY + 40);
      doc.text('Muhammad Asif (Headmaster)', 140, finalY + 48);

      doc.save(`${student.name}_Result_Card.pdf`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAI(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-6">
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-slate-400 border-none uppercase tracking-widest mb-1">Select Class</label>
            <select 
              className="input-field py-2 w-32"
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value as ClassName)}
            >
              {['Play', 'Nursery', 'Prep', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <button 
            onClick={() => setShowSubConfig(true)}
            className="btn-secondary flex items-center mt-4"
          >
            <Book className="w-4 h-4 mr-2" /> Manage Books
          </button>
        </div>
        <div className="text-right">
          <p className="text-sm font-black text-slate-900 leading-none">Result Management</p>
          <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-1">Class {selectedClass} Ledger</p>
        </div>
      </div>

      <AnimatePresence>
        {showSubConfig && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="card p-6 border-blue-200 bg-blue-50/10"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-black font-display uppercase tracking-tighter">Subject Configuration</h3>
              <button onClick={() => setShowSubConfig(false)} className="p-2 hover:bg-slate-100 rounded-xl"><X className="w-5 h-5"/></button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <input 
                placeholder="Book Name (e.g. Science)" 
                className="input-field"
                value={newSubName}
                onChange={e => setNewSubName(e.target.value)}
              />
              <input 
                type="number" 
                placeholder="Total Marks" 
                className="input-field"
                value={newSubTotal}
                onChange={e => setNewSubTotal(Number(e.target.value))}
              />
              <button onClick={addSubject} className="btn-primary"><Plus className="w-4 h-4 mr-2 inline" /> Add Book</button>
            </div>

            <div className="flex flex-wrap gap-3">
              {subjects.map(sub => (
                <div key={sub.id} className="flex items-center bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm group">
                  <span className="font-bold text-sm text-slate-700">{sub.name} <span className="text-slate-400 font-medium font-mono text-xs">({sub.totalMarks})</span></span>
                  <button onClick={() => removeSubject(sub.id)} className="ml-3 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="card overflow-x-auto">
        <table className="w-full text-left min-w-[800px]">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Student Details</th>
              {subjects.map(sub => (
                <th key={sub.id} className="px-3 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">
                  {sub.name}
                  <div className="text-[8px] font-normal text-slate-400 lowercase italic">Total: {sub.totalMarks}</div>
                </th>
              ))}
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {classStudents.map(student => (
              <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <p className="font-black text-slate-900 text-sm leading-none">{student.name}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Roll No: {student.id}</p>
                </td>
                {subjects.map(sub => (
                  <td key={sub.id} className="px-3 py-4 text-center">
                    <input 
                      type="number"
                      max={sub.totalMarks}
                      min={0}
                      className="w-16 px-2 py-2 bg-white border border-slate-200 rounded-xl text-center text-sm font-bold focus:ring-4 focus:ring-blue-500/10 transition-all"
                      value={marks[student.id]?.[sub.id] ?? ''}
                      onChange={e => {
                        const val = Math.min(sub.totalMarks, Math.max(0, Number(e.target.value)));
                        setMarks(prev => ({
                          ...prev,
                          [student.id]: { ...(prev[student.id] || {}), [sub.id]: val }
                        }));
                      }}
                    />
                  </td>
                ))}
                <td className="px-6 py-4 text-right">
                  <button 
                    disabled={loadingAI === student.id}
                    onClick={() => handleDownloadResult(student)}
                    className="p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
                  >
                    {loadingAI === student.id ? (
                      <Calculator className="w-5 h-5 animate-spin" />
                    ) : (
                      <Download className="w-5 h-5" />
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {classStudents.length === 0 && (
          <div className="p-20 text-center text-slate-400 font-medium">No students enrolled in Class {selectedClass}.</div>
        )}
        {subjects.length === 0 && (
          <div className="p-20 text-center text-orange-500 font-black uppercase tracking-widest bg-orange-50">Please add books first to enter results.</div>
        )}
      </div>
    </div>
  );
}
