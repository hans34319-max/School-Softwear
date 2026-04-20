/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ClassName = 
  | 'Play'
  | 'Nursery'
  | 'Prep'
  | '1st' 
  | '2nd' 
  | '3rd' 
  | '4th' 
  | '5th' 
  | '6th' 
  | '7th' 
  | '8th' 
  | '9th' 
  | '10th';

export type PaymentMethod = 'Cash' | 'JazzCash' | 'EasyPaisa' | 'Bank';

export type FeeStatus = 'Paid' | 'Unpaid' | 'Partial' | 'Overdue';

export interface FeeRecord {
  month: string;
  year: number;
  status: FeeStatus;
  paidAmount: number;
  totalAmount: number;
  paymentMethod?: PaymentMethod;
  paidDate?: string;
}

export interface Student {
  id: string;
  name: string;
  fatherName: string;
  phone: string;
  address: string;
  className: ClassName;
  admissionDate: string;
  monthlyFee: number;
  feeHistory: FeeRecord[];
}

export interface Teacher {
  id: string;
  name: string;
  subject: string;
  phone: string;
  salary: number;
  salaryStatus: 'Paid' | 'Unpaid';
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: 'Electricity' | 'Rent' | 'Other';
  date: string;
}

export interface ExamResult {
  studentId: string;
  studentName: string;
  className: ClassName;
  subjects: {
    name: string;
    totalMarks: number;
    obtainedMarks: number;
  }[];
  date: string;
}

export type View = 
  | 'dashboard' 
  | 'students' 
  | 'teachers' 
  | 'fees' 
  | 'results' 
  | 'expenses' 
  | 'contacts'
  | 'login';

export interface User {
  role: 'admin' | 'teacher';
  name: string;
}
