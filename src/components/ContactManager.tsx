/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Search, Phone, User, UserSquare2, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { Student, Teacher } from '../types';

interface Props {
  students: Student[];
  teachers: Teacher[];
}

export default function ContactManager({ students, teachers }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'Parents' | 'Teachers'>('Parents');

  const filteredItems = (activeTab === 'Parents' ? students : teachers).filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (activeTab === 'Parents' ? (item as Student).fatherName : '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('Parents')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'Parents' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Parents Contacts
          </button>
          <button 
            onClick={() => setActiveTab('Teachers')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'Teachers' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Staff Members
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search contacts..." 
            className="pl-10 pr-4 py-2 bg-white rounded-xl border border-slate-200 text-sm w-full md:w-64"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item: any) => (
          <motion.div 
            layout
            key={item.id} 
            className="card p-6 flex flex-col justify-between"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg ${
                activeTab === 'Parents' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'
              }`}>
                {item.name[0]}
              </div>
              <div>
                <h4 className="font-bold text-slate-900">{item.name}</h4>
                <p className="text-xs text-slate-500">
                  {activeTab === 'Parents' ? `S/O ${item.fatherName}` : item.subject}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center text-sm font-medium text-slate-700">
                  <Phone className="w-4 h-4 mr-2 text-slate-400" />
                  {item.phone}
                </div>
                <div className="flex space-x-2">
                   <a href={`tel:${item.phone}`} className="p-2 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-200 transition-colors">
                    <Phone className="w-4 h-4" />
                   </a>
                   <button className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors">
                    <MessageSquare className="w-4 h-4" />
                   </button>
                </div>
              </div>
              {activeTab === 'Parents' && (
                <p className="text-[10px] uppercase font-bold text-slate-400 border-t pt-2 mt-2">
                  Student in Class {item.className}
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
