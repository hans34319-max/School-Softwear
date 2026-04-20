/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { Search, Plus, Edit2, Trash2, UserSquare2, Phone, BookOpen, Wallet, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { Teacher } from '../types';

interface Props {
  teachers: Teacher[];
  onAdd: (teacher: Teacher) => void;
  onUpdate: (teacher: Teacher) => void;
  onDelete: (id: string) => void;
}

export default function TeacherManager({ teachers, onAdd, onUpdate, onDelete }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Teacher>>({
    salaryStatus: 'Unpaid'
  });

  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (editingId) {
      onUpdate({ ...formData, id: editingId } as Teacher);
      setEditingId(null);
    } else {
      onAdd({ ...formData, id: Math.random().toString(36).substr(2, 9) } as Teacher);
      setIsAdding(false);
    }
    setFormData({ salaryStatus: 'Unpaid' });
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
            <h3 className="text-xl font-bold font-display">{editingId ? 'Edit Teacher' : 'Add New Teacher'}</h3>
            <button onClick={() => { setIsAdding(false); setEditingId(null); }} className="btn-secondary">
              <ArrowLeft className="w-4 h-4 mr-2 inline" /> Back
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">Teacher Name</label>
                <input 
                  required
                  className="input-field"
                  value={formData.name || ''}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">Subject</label>
                <input 
                  required
                  className="input-field"
                  value={formData.subject || ''}
                  onChange={e => setFormData({ ...formData, subject: e.target.value })}
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">Phone Number</label>
                <input 
                  required
                  className="input-field"
                  value={formData.phone || ''}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Monthly Salary (Rs.)</label>
                  <input 
                    required
                    type="number"
                    className="input-field"
                    value={formData.salary || 0}
                    onChange={e => setFormData({ ...formData, salary: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Status</label>
                  <select 
                    className="input-field"
                    value={formData.salaryStatus}
                    onChange={e => setFormData({ ...formData, salaryStatus: e.target.value as any })}
                  >
                    <option value="Paid">Paid</option>
                    <option value="Unpaid">Unpaid</option>
                  </select>
                </div>
              </div>
            </div>
            
            <div className="md:col-span-2 pt-4">
              <button type="submit" className="btn-primary w-full py-3">
                {editingId ? 'Update Teacher Profile' : 'Hire Teacher'}
              </button>
            </div>
          </form>
        </motion.div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search teachers..." 
                className="pl-10 pr-4 py-2 bg-white rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 w-64 text-sm"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <button onClick={() => setIsAdding(true)} className="btn-primary flex items-center">
              <Plus className="w-4 h-4 mr-2" /> Add Teacher
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredTeachers.map(teacher => (
              <motion.div 
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key={teacher.id} 
                className="card p-6 border-l-4 border-l-purple-500 hover:shadow-md transition-all group"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 font-bold text-lg">
                      {teacher.name[0]}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{teacher.name}</h4>
                      <p className="text-xs font-medium text-slate-500">{teacher.subject} Specialist</p>
                    </div>
                  </div>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => {
                        setEditingId(teacher.id);
                        setFormData(teacher);
                      }}
                      className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => onDelete(teacher.id)}
                      className="p-2 hover:bg-red-50 text-red-600 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center text-sm text-slate-600">
                    <BookOpen className="w-4 h-4 mr-3 text-slate-400" />
                    <span>Teaches {teacher.subject}</span>
                  </div>
                  <div className="flex items-center text-sm text-slate-600">
                    <Phone className="w-4 h-4 mr-3 text-slate-400" />
                    <span>{teacher.phone}</span>
                  </div>
                  <div className="flex items-center text-sm text-slate-600">
                    <Wallet className="w-4 h-4 mr-3 text-slate-400" />
                    <span>Monthly Salary: Rs. {teacher.salary}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    teacher.salaryStatus === 'Paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                  }`}>
                    {teacher.salaryStatus} Status
                  </span>
                  <button className="text-xs font-bold text-blue-600 hover:underline">View History</button>
                </div>
              </motion.div>
            ))}
          </div>

          {filteredTeachers.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-slate-400">No teachers found.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
