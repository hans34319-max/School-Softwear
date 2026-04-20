/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  UserSquare2, 
  Wallet, 
  GraduationCap, 
  Receipt, 
  Phone, 
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  School,
  TrendingUp,
  TrendingDown,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { View, Student, Teacher, Expense, ExamResult, User, ClassName, PaymentMethod } from './types';

// Importing new components
import StudentManager from './components/StudentManager';
import TeacherManager from './components/TeacherManager';
import FeeManager from './components/FeeManager';
import ResultManager from './components/ResultManager';
import ExpenseManager from './components/ExpenseManager';
import ContactManager from './components/ContactManager';

// Initial Mock Data
const INITIAL_STUDENTS: Student[] = [
  { 
    id: '1', 
    name: 'Ahmed Khan', 
    fatherName: 'Zubair Khan', 
    phone: '0300-1234567', 
    address: 'Model Town, Lahore', 
    className: '10th', 
    admissionDate: '2023-01-15', 
    monthlyFee: 2500,
    feeHistory: [
      { month: 'January', year: 2024, status: 'Paid', paidAmount: 2500, totalAmount: 2500, paymentMethod: 'Cash', paidDate: '2024-01-05' },
      { month: 'February', year: 2024, status: 'Paid', paidAmount: 2500, totalAmount: 2500, paymentMethod: 'Cash', paidDate: '2024-02-05' },
      { month: 'March', year: 2024, status: 'Unpaid', paidAmount: 0, totalAmount: 2500 }
    ]
  },
  { 
    id: '2', 
    name: 'Sara Ali', 
    fatherName: 'Ali Raza', 
    phone: '0321-7654321', 
    address: 'Gulberg, Lahore', 
    className: '9th', 
    admissionDate: '2023-03-10', 
    monthlyFee: 2200,
    feeHistory: [
      { month: 'January', year: 2024, status: 'Paid', paidAmount: 2200, totalAmount: 2200, paymentMethod: 'EasyPaisa', paidDate: '2024-01-10' },
      { month: 'February', year: 2024, status: 'Partial', paidAmount: 1000, totalAmount: 2200, paymentMethod: 'JazzCash', paidDate: '2024-02-15' },
      { month: 'March', year: 2024, status: 'Overdue', paidAmount: 0, totalAmount: 2200 }
    ]
  },
  { 
    id: '3', 
    name: 'Zohaib Hassan', 
    fatherName: 'Hassan Mehmood', 
    phone: '0345-9876543', 
    address: 'DHA Phase 5, Lahore', 
    className: '1st', 
    admissionDate: '2024-02-01', 
    monthlyFee: 2000,
    feeHistory: [
      { month: 'February', year: 2024, status: 'Paid', paidAmount: 2000, totalAmount: 2000, paymentMethod: 'Bank', paidDate: '2024-02-02' },
      { month: 'March', year: 2024, status: 'Unpaid', paidAmount: 0, totalAmount: 2000 }
    ]
  },
];

const INITIAL_TEACHERS: Teacher[] = [
  { id: '1', name: 'Mr. Usman', subject: 'Mathematics', phone: '0311-1112223', salary: 35000, salaryStatus: 'Paid' },
  { id: '2', name: 'Ms. Fatima', subject: 'Science', phone: '0312-3334445', salary: 32000, salaryStatus: 'Unpaid' },
];

const INITIAL_EXPENSES: Expense[] = [
  { id: '1', title: 'Electricity Bill', amount: 15000, category: 'Electricity', date: '2024-03-01' },
  { id: '2', title: 'Monthly Rent', amount: 50000, category: 'Rent', date: '2024-03-01' },
];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('rss_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });
  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    const saved = localStorage.getItem('rss_teachers');
    return saved ? JSON.parse(saved) : INITIAL_TEACHERS;
  });
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('rss_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  useEffect(() => {
    localStorage.setItem('rss_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('rss_teachers', JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem('rss_expenses', JSON.stringify(expenses));
  }, [expenses]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Sync Logic: In a real app this would be Firebase. Here we use local state.
  const addStudent = (s: Student) => setStudents([...students, s]);
  const updateStudent = (s: Student) => setStudents(students.map(item => item.id === s.id ? s : item));
  const deleteStudent = (id: string) => setStudents(students.filter(item => item.id !== id));

  const addTeacher = (t: Teacher) => setTeachers([...teachers, t]);
  const updateTeacher = (t: Teacher) => setTeachers(teachers.map(item => item.id === t.id ? t : item));
  const deleteTeacher = (id: string) => setTeachers(teachers.filter(item => item.id !== id));

  const addExpense = (e: Expense) => setExpenses([...expenses, e]);
  const deleteExpense = (id: string) => setExpenses(expenses.filter(item => item.id !== id));

  const updateFeeStatus = (id: string, month: string, year: number, status: any, paidAmount: number, method?: PaymentMethod) => {
    setStudents(students.map(s => {
      if (s.id !== id) return s;
      
      const newHistory = [...(s.feeHistory || [])];
      const recordIndex = newHistory.findIndex(h => h.month === month && h.year === year);
      
      const newRecord = {
        month,
        year,
        status,
        paidAmount,
        totalAmount: s.monthlyFee,
        paymentMethod: method,
        paidDate: new Date().toISOString().split('T')[0]
      };

      if (recordIndex >= 0) {
        newHistory[recordIndex] = newRecord;
      } else {
        newHistory.push(newRecord);
      }

      return { ...s, feeHistory: newHistory };
    }));
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setUser({ role: 'admin', name: 'Muhammad Asif' });
    setCurrentView('dashboard');
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'teachers', label: 'Teachers', icon: UserSquare2 },
    { id: 'fees', label: 'Fees', icon: Wallet },
    { id: 'results', label: 'Results', icon: GraduationCap },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'contacts', label: 'Contacts', icon: Phone },
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card max-w-md w-full p-8"
        >
          <div className="flex flex-col items-center mb-8 relative">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-200">
              <School className="text-white w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold font-display text-center leading-tight">IQRA School System<br/><span className="text-blue-600">Management Portal</span></h1>
            <p className="text-slate-500 text-sm mt-3">Simple. Efficient. Digital.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">Login Identity</label>
              <select className="input-field">
                <option>Headmaster (Admin)</option>
                <option>Class Teacher</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">Email Address</label>
              <input 
                type="email" 
                defaultValue="admin@iqraschool.com"
                className="input-field" 
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">Password</label>
              <input 
                type="password" 
                defaultValue="admin123"
                className="input-field" 
              />
            </div>
            <button className="btn-primary w-full py-4 mt-4 shadow-lg shadow-blue-100">
              Access Portal
            </button>
          </form>
          <p className="text-center text-xs text-slate-400 mt-8">© 2026 IQRA School Digital Services</p>
        </motion.div>
      </div>
    );
  }

  const currentMonth = new Date().toLocaleString('default', { month: 'long' });
  const currentYear = new Date().getFullYear();

  const monthlyIncome = students.reduce((acc, s) => {
    const record = s.feeHistory?.find(h => h.month === currentMonth && h.year === currentYear);
    return acc + (record?.paidAmount || 0);
  }, 0);

  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const balance = monthlyIncome - totalExpenses;

  const Stats = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Students', value: students.length, icon: Users, color: 'blue' },
          { label: 'Total Teachers', value: teachers.length, icon: UserSquare2, color: 'purple' },
          { label: `${currentMonth} Income`, value: `Rs. ${monthlyIncome}`, icon: Wallet, color: 'emerald' },
          { label: 'School Balance', value: `Rs. ${balance}`, icon: balance >= 0 ? TrendingUp : TrendingDown, color: balance >= 0 ? 'blue' : 'red' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card p-6 flex items-center space-x-4 border-b-4"
            style={{ borderBottomColor: `var(--color-${stat.color}-500)` }}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-${stat.color}-100 text-${stat.color}-600`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{stat.label}</p>
              <p className="text-xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="fixed inset-y-0 left-0 bg-white border-r border-slate-200 z-50 flex flex-col"
      >
        <div className="p-6 flex items-center space-x-3 mb-8 overflow-hidden">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-100">
            <School className="text-white w-6 h-6" />
          </div>
          {isSidebarOpen && <span className="font-display font-black text-xl whitespace-nowrap text-slate-900 uppercase tracking-tight">IQRA SCHOOL</span>}
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id as View)}
              className={`w-full flex items-center p-3 rounded-xl transition-all group ${
                currentView === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-100 font-bold' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon className={`w-5 h-5 flex-shrink-0 ${currentView === item.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
              {isSidebarOpen && <span className="ml-3 text-sm">{item.label}</span>}
              {!isSidebarOpen && currentView === item.id && (
                <div className="absolute left-2 w-1 h-8 bg-white rounded-full"></div>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={() => setUser(null)}
            className="w-full flex items-center p-3 rounded-xl text-red-500 hover:bg-red-50 transition-all font-bold"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {isSidebarOpen && <span className="ml-3 text-sm">Sign Out Personnel</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-[260px]' : 'ml-[80px]'}`}>
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center space-x-6">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors border border-slate-100"
            >
              {isSidebarOpen ? <X className="w-5 h-5 text-slate-500" /> : <Menu className="w-5 h-5 text-slate-500" />}
            </button>
            <div className="hidden sm:block">
              <h2 className="text-xl font-black font-display text-slate-900 uppercase tracking-tighter">{currentView}</h2>
              <div className="flex items-center text-xs text-slate-400 font-medium">
                <span>Management</span>
                <span className="mx-2">/</span>
                <span className="text-blue-500 capitalize">{currentView}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3 pl-6 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-black text-slate-900 leading-none">{user.name}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Institutional Head</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-black shadow-lg shadow-blue-100">
                MA
              </div>
            </div>
          </div>
        </header>

        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {currentView === 'dashboard' && (
                <div>
                  <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                      <h1 className="text-3xl font-black text-slate-900 font-display uppercase tracking-tighter">School Overview</h1>
                      <p className="text-slate-500 text-sm mt-1">Real-time indicators for IQRA School System Management.</p>
                    </div>
                    <button onClick={() => setCurrentView('students')} className="btn-primary flex items-center py-3 px-6 shadow-xl shadow-blue-100">
                      <Plus className="w-4 h-4 mr-2" />
                      <span>Process New Enrollment</span>
                    </button>
                  </div>
                  
                  <Stats />
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="card p-8 group">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-lg font-black font-display uppercase tracking-widest text-slate-700">Latest Enrolled</h3>
                        <button onClick={() => setCurrentView('students')} className="text-xs font-bold text-blue-600 uppercase tracking-widest hover:underline">View Ledger</button>
                      </div>
                      <div className="space-y-4">
                        {students.slice(-3).reverse().map(s => (
                          <div key={s.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-slate-200 transition-all cursor-default">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center font-black text-blue-600 shadow-sm border border-slate-100 uppercase">
                                {s.name[0]}
                              </div>
                              <div>
                                <p className="font-black text-slate-900">{s.name}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Class {s.className}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-bold text-slate-900">{s.admissionDate}</p>
                              <p className="text-[10px] font-bold text-emerald-500 uppercase">New Entry</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="card p-8">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-lg font-black font-display uppercase tracking-widest text-slate-700">Financial Insights</h3>
                        <button onClick={() => setCurrentView('fees')} className="text-xs font-bold text-red-600 uppercase tracking-widest hover:underline">Fee Center</button>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-blue-50 rounded-2xl">
                          <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">Total Received</p>
                          <p className="text-xl font-black text-blue-700">Rs. {monthlyIncome}</p>
                        </div>
                        <div className="p-4 bg-red-50 rounded-2xl">
                          <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-1">Total Expenses</p>
                          <p className="text-xl font-black text-red-700">Rs. {totalExpenses}</p>
                        </div>
                      </div>
                      <div className="mt-8 space-y-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-500">Academic Progress</span>
                          <span className="font-bold text-slate-900">85% Complete</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-blue-600 h-full w-[85%]"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {currentView === 'students' && (
                <StudentManager 
                  students={students} 
                  onAdd={addStudent} 
                  onUpdate={updateStudent} 
                  onDelete={deleteStudent} 
                />
              )}

              {currentView === 'teachers' && (
                <TeacherManager 
                  teachers={teachers} 
                  onAdd={addTeacher} 
                  onUpdate={updateTeacher} 
                  onDelete={deleteTeacher} 
                />
              )}

              {currentView === 'fees' && (
                <FeeManager 
                  students={students} 
                  onUpdateStatus={updateFeeStatus} 
                />
              )}

              {currentView === 'results' && (
                <ResultManager students={students} />
              )}

              {currentView === 'expenses' && (
                <ExpenseManager 
                  expenses={expenses} 
                  onAdd={addExpense} 
                  onDelete={deleteExpense} 
                />
              )}

              {currentView === 'contacts' && (
                <ContactManager 
                  students={students} 
                  teachers={teachers} 
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
