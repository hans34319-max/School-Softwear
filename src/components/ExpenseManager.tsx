/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { Receipt, Plus, Search, TrendingDown, DollarSign, Calendar, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Expense } from '../types';

interface Props {
  expenses: Expense[];
  onAdd: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseManager({ expenses, onAdd, onDelete }: Props) {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState<Partial<Expense>>({
    category: 'Other',
    date: new Date().toISOString().split('T')[0]
  });

  const total = expenses.reduce((acc, e) => acc + e.amount, 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAdd({ ...formData, id: Math.random().toString(36).substr(2, 9) } as Expense);
    setIsAdding(false);
    setFormData({ category: 'Other', date: new Date().toISOString().split('T')[0] });
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6 bg-red-50 border-red-100 flex items-center space-x-4">
          <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
            <TrendingDown className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-red-600 font-bold uppercase tracking-wider">Total Monthly Expenses</p>
            <p className="text-2xl font-bold text-slate-900">Rs. {total}</p>
          </div>
        </div>

        <div className="md:col-span-2 flex items-center justify-end">
          <button onClick={() => setIsAdding(true)} className="btn-primary">
            <Plus className="w-4 h-4 mr-2 inline" /> Add Expense Record
          </button>
        </div>
      </div>

      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-1">
              <label className="text-sm font-medium block mb-1">Expense Title</label>
              <input required className="input-field" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Category</label>
              <select className="input-field" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as any})}>
                <option value="Electricity">Electricity</option>
                <option value="Rent">Rent</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Amount (Rs.)</label>
              <input required type="number" className="input-field" value={formData.amount || ''} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} />
            </div>
            <div className="flex space-x-2">
              <button type="submit" className="btn-primary flex-1">Save</button>
              <button type="button" onClick={() => setIsAdding(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="card">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Description</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Category</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Amount</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.map(expense => (
              <tr key={expense.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-sm font-bold text-slate-900">{expense.title}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                    expense.category === 'Electricity' ? 'bg-orange-100 text-orange-600' :
                    expense.category === 'Rent' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {expense.category}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-500">{expense.date}</td>
                <td className="px-6 py-4 font-bold text-red-600">Rs. {expense.amount}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => onDelete(expense.id)} className="text-red-400 hover:text-red-600 p-2 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {expenses.length === 0 && (
          <div className="p-12 text-center text-slate-400">No expense records found.</div>
        )}
      </div>
    </div>
  );
}
