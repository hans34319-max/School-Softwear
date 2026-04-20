import { GoogleGenAI } from "@google/genai";
import { Student, ExamResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateStudentReport(student: Student, history: any[]) {
  const prompt = `Generate a professional school progress report for a student.
    Name: ${student.name}
    Class: ${student.className}
    Details: ${JSON.stringify(student)}
    
    Provide a paragraph summarizing their performance and areas of improvement in Urdu and English.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text;
}

export async function generateFeeVoucher(student: Student) {
  const currentMonth = new Date().toLocaleString('default', { month: 'long' });
  const record = student.feeHistory?.find(h => h.month === currentMonth);
  const status = record?.status || 'Unpaid';

  const prompt = `Generate a professional fee voucher text for:
    Student Name: ${student.name}
    Father's Name: ${student.fatherName}
    Class: ${student.className}
    Monthly Fee: Rs. ${student.monthlyFee}
    Status: ${status}
    
    Include a short note in Urdu and English about importance of timely fee payment.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text;
}
