import React, { useState } from 'react';
import { Award, Printer, User, ShieldCheck, GraduationCap, Download } from 'lucide-react';
import { Course } from '../types';
import { downloadCertificatePDF } from '../utils/pdfGenerator';

interface CertificateProps {
  course: Course;
  defaultStudentName?: string;
}

export default function Certificate({ course, defaultStudentName = 'Ahmad Akhtar' }: CertificateProps) {
  const [studentName, setStudentName] = useState(defaultStudentName);
  const [isEditingName, setIsEditingName] = useState(false);

  const formattedDate = new Date(course.metadata.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const certificateId = `CERT-${course.id.split('_')[1]?.toUpperCase() || 'COURSIFY'}-${Math.floor(1000 + Math.random() * 9000)}`;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    downloadCertificatePDF(studentName, course, formattedDate, certificateId);
  };

  return (
    <div className="bg-slate-50 dark:bg-stone-900/30 p-6 sm:p-10 rounded-2xl border border-slate-100 dark:border-stone-800/80 max-w-4xl mx-auto">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8 pb-6 border-b border-slate-200 dark:border-stone-800 print:hidden">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-stone-100">Your Course Certificate</h3>
          <p className="text-slate-500 dark:text-stone-400 text-xs">You've fully completed this course! Customize your name below and print your certificate.</p>
        </div>
        <div className="flex items-center gap-2">
          {isEditingName ? (
            <div className="flex items-center gap-1.5 bg-white dark:bg-stone-850 border border-slate-200 dark:border-stone-700 rounded-xl px-3 py-1.5 shadow-sm">
              <User className="w-4 h-4 text-slate-400 dark:text-stone-500" />
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                onBlur={() => setIsEditingName(false)}
                onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                className="text-xs font-bold text-slate-800 dark:text-stone-200 focus:outline-none w-36 bg-transparent"
                autoFocus
              />
              <button
                onClick={() => setIsEditingName(false)}
                className="text-[10px] text-violet-600 dark:text-violet-400 font-extrabold hover:text-violet-700 cursor-pointer"
              >
                Save
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditingName(true)}
              className="text-xs bg-white dark:bg-stone-850 hover:bg-slate-50 dark:hover:bg-stone-800 text-slate-700 dark:text-stone-300 font-bold py-2.5 px-4 rounded-xl border border-slate-200 dark:border-stone-700 shadow-sm flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <User className="w-3.5 h-3.5 text-slate-500 dark:text-stone-400" />
              Edit Name
            </button>
          )}

          <button
            onClick={handleDownload}
            className="text-xs bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold py-2.5 px-5 rounded-xl shadow-md shadow-violet-500/10 flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>

          <button
            onClick={handlePrint}
            className="text-xs bg-white dark:bg-stone-850 hover:bg-slate-50 dark:hover:bg-stone-800 text-slate-700 dark:text-stone-300 font-bold py-2.5 px-4 rounded-xl border border-slate-200 dark:border-stone-700 shadow-sm flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      </div>

      {/* Printable Area */}
      <div 
        id="printable-certificate"
        className="bg-white p-3 sm:p-5 border-[14px] border-slate-900 relative shadow-xl select-none rounded-xl mx-auto print:shadow-none print:border-slate-900 print:p-8 max-w-3xl overflow-hidden"
        style={{ aspectRatio: '1.414/1' }} // Standard landscape certificate ratio
      >
        {/* Fine double border inside the main frame */}
        <div className="border border-indigo-600/20 p-1 h-full w-full relative">
          <div className="border border-emerald-500/15 h-full w-full p-3 sm:p-5 flex flex-col justify-between items-center text-center relative bg-stone-50/10">
            
            {/* Corner Brackets / Flourishes */}
            <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-indigo-500/40 pointer-events-none" />
            <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-indigo-500/40 pointer-events-none" />
            <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-indigo-500/40 pointer-events-none" />
            <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-indigo-500/40 pointer-events-none" />

            {/* Subtle circular watermark background */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.035] pointer-events-none select-none">
              <div className="flex flex-col items-center justify-center">
                <svg className="w-64 h-64 text-slate-900" viewBox="0 0 100 100" fill="none" stroke="currentColor">
                  {/* Outer delicate ring */}
                  <circle cx="50" cy="50" r="45" strokeWidth="0.8" strokeDasharray="2,2" />
                  <circle cx="50" cy="50" r="41" strokeWidth="0.3" />
                  {/* Decorative star / crest details */}
                  <path d="M50 5 L52 12 L59 12 L53 16 L55 23 L50 18 L45 23 L47 16 L41 12 L48 12 Z" fill="currentColor" opacity="0.3"/>
                  {/* Big Graduation Cap icon */}
                  <g transform="translate(25, 30) scale(0.5)">
                    <path d="M50 10 L90 30 L50 50 L10 30 Z" strokeWidth="2" strokeLinejoin="round" />
                    <path d="M22 36 L22 65 C22 75, 78 75, 78 65 L78 36" strokeWidth="2" strokeLinejoin="round" />
                    <path d="M90 30 L90 55 L85 55 L85 32" strokeWidth="1.5" strokeLinejoin="round" />
                  </g>
                  {/* Classy text in curve or flat underneath */}
                  <text x="50" y="76" textAnchor="middle" className="font-serif text-[7px] tracking-[0.25em] font-black" fill="currentColor">COURSIFY AI</text>
                  <text x="50" y="82" textAnchor="middle" className="font-sans text-[4px] tracking-[0.3em] font-extrabold" fill="currentColor">GLOBAL LEARNING ACADEMY</text>
                </svg>
              </div>
            </div>

            {/* Certificate Header */}
            <div className="w-full space-y-0.5 z-10">
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="w-7 h-7 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-violet-500/10">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <span className="font-extrabold text-slate-900 tracking-tight text-xs block leading-none">Coursify AI</span>
                    <span className="text-[7px] font-extrabold uppercase text-slate-400 tracking-widest mt-0.5 block leading-none">Global Learning Academy</span>
                  </div>
                </div>
                <div className="h-[1px] w-16 bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent my-0.5" />
              </div>
              
              <h1 className="font-serif text-xl sm:text-2.5xl md:text-3xl font-extrabold text-slate-900 tracking-wider uppercase drop-shadow-xs">
                Certificate of Completion
              </h1>
              <p className="font-sans text-[7.5px] sm:text-[8.5px] text-emerald-700 tracking-widest uppercase font-bold">
                Honoring Academic Mastery &amp; AI-Guided Learning
              </p>
            </div>

            {/* Recipient Details */}
            <div className="space-y-1.5 my-1 sm:my-1.5 z-10 w-full">
              <p className="font-serif italic text-[10px] sm:text-xs text-slate-500 leading-none">This credential is proudly awarded to</p>
              
              <div className="flex flex-col items-center py-0.5 sm:py-1">
                <h2 className="font-serif text-xl sm:text-2.5xl md:text-3xl font-extrabold text-slate-950 italic tracking-wide">
                  {studentName}
                </h2>
                {/* Elegant separator line with diamond icon */}
                <div className="flex items-center gap-2 w-1/2 mt-1">
                  <div className="h-[1px] bg-gradient-to-r from-transparent to-indigo-500/40 flex-1" />
                  <div className="w-1.5 h-1.5 bg-emerald-500 rotate-45" />
                  <div className="h-[1px] bg-gradient-to-l from-transparent to-indigo-500/40 flex-1" />
                </div>
              </div>

              <p className="font-serif italic text-[10px] sm:text-[11px] text-slate-500 max-w-lg mx-auto leading-tight">
                for successful mastery and overall completion of the custom-designed, premium curriculum
              </p>
              
              <h3 className="font-sans text-sm sm:text-base md:text-lg font-extrabold text-indigo-950 tracking-tight max-w-xl mx-auto leading-tight mt-1">
                {course.metadata.title}
              </h3>
              
              <p className="text-[7.5px] sm:text-[8.5px] text-slate-400 font-extrabold uppercase tracking-wider max-w-md mx-auto leading-none mt-0.5">
                A bespoke program comprising {course.metadata.modulesCount} modules, structured instructions, passed quizzes, and labs.
              </p>
            </div>

            {/* Certificate Footer */}
            <div className="w-full flex flex-row justify-between items-end gap-2 pt-2 border-t border-slate-100/80 z-10 mt-1">
              {/* Signature 1 */}
              <div className="text-left flex flex-col items-start w-1/3 space-y-0.5">
                <div className="h-6 flex items-end">
                  {/* Beautiful custom vector representation of M. Ahmad Akhtar's handwritten signature */}
                  <svg className="w-20 h-10 text-black opacity-95 select-none transform -rotate-1" viewBox="0 0 160 80" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                    {/* The tall vertical main spike of the signature */}
                    <path d="M 58 74 L 52 14 L 60 72" strokeWidth="3" />

                    {/* Cursive loops on the left side, flowing smoothly into 'hmad' */}
                    <path d="M 14 62 C 6 58, 18 46, 38 48 C 50 50, 52 58, 42 62 C 26 68, 12 58, 30 52 C 44 48, 52 50, 58 54" strokeWidth="2.5" />

                    {/* Cursive 'hmad' letters flowing from the cross point */}
                    {/* 'h' loop, then bump */}
                    <path d="M 58 54 Q 63 36, 65 52 Q 67 44, 70 52" strokeWidth="2.5" />
                    {/* 'm' (two rounded humps) */}
                    <path d="M 70 52 Q 73 45, 76 52 Q 79 45, 82 52" strokeWidth="2.5" />
                    {/* 'a' (small circle and tail) */}
                    <path d="M 82 52 Q 85 46, 88 48 Q 91 52, 88 54 Q 85 52, 87 48 L 89 52" strokeWidth="2.5" />
                    {/* 'd' (oval and tall stick) */}
                    <path d="M 89 52 Q 92 46, 95 48 Q 97 52, 94 54 Q 91 52, 93 48 L 94 34 L 95 52" strokeWidth="2.5" />

                    {/* Swooping horizontal underline that starts under 'hmad' or from the left loop, and extends right */}
                    <path d="M 18 64 Q 50 54, 90 54 T 152 52" strokeWidth="2.8" />

                    {/* Elegant dot on the right side */}
                    <circle cx="128" cy="42" r="2.5" fill="currentColor" stroke="none" />
                  </svg>
                </div>
                <div className="w-full border-t border-slate-200 pt-0.5 text-[6.5px] sm:text-[7.5px] text-slate-800 font-extrabold uppercase tracking-widest leading-none">
                  M. Ahmad Akhtar
                </div>
                <div className="text-[5.5px] sm:text-[6.5px] text-slate-400 font-medium uppercase tracking-wider leading-none">
                  CEO & Founder of Courify AI
                </div>
              </div>

              {/* Embossed Premium Seal */}
              <div className="flex flex-col items-center justify-center relative -bottom-1">
                <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-indigo-600 via-indigo-700 to-emerald-600 border-4 border-indigo-400 flex items-center justify-center shadow-md rotate-6 transform transition-transform hover:scale-105 duration-300">
                  {/* Decorative Ribbons */}
                  <div className="absolute -bottom-3 left-1 w-2 h-4.5 bg-indigo-700 transform rotate-12 origin-top -z-10 border-b-2 border-r-2 border-indigo-800/80" />
                  <div className="absolute -bottom-3 right-1 w-2 h-4.5 bg-indigo-700 transform -rotate-12 origin-top -z-10 border-b-2 border-l-2 border-indigo-800/80" />
                  
                  {/* Concentric dashed border */}
                  <div className="border border-dashed border-white/50 w-7 h-7 sm:w-8 h-8 rounded-full flex items-center justify-center">
                    <Award className="w-3.5 h-3.5 sm:w-4.5 h-4.5 text-white drop-shadow-sm" />
                  </div>
                </div>
              </div>

              {/* Signature 2 */}
              <div className="text-right flex flex-col items-end w-1/3 space-y-0.5">
                <div className="h-6 flex items-end">
                  <span 
                    style={{ fontFamily: "'Alex Brush', 'Caveat', 'Brush Script MT', 'Georgia', cursive" }} 
                    className="text-lg sm:text-xl text-emerald-600 font-semibold select-none transform rotate-2 tracking-wider leading-none"
                  >
                    Verified
                  </span>
                </div>
                <div className="w-full border-t border-slate-200 pt-0.5 text-[6.5px] sm:text-[7.5px] text-slate-800 font-extrabold uppercase tracking-widest leading-none">
                  {formattedDate}
                </div>
                <div className="text-[5.5px] sm:text-[6.5px] text-slate-400 font-medium uppercase tracking-wider leading-none">
                  Date of Issuance
                </div>
              </div>
            </div>

            {/* Security Hologram + Verification Metadata */}
            <div className="w-full flex items-center justify-between mt-2.5 text-[7px] sm:text-[8px] text-slate-400 font-mono tracking-wider select-text z-10 border-t border-slate-100 pt-1.5">
              <div className="flex items-center gap-1">
                <ShieldCheck className="w-2.5 h-2.5 text-emerald-500/80" />
                <span>ID: {certificateId}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="hidden sm:inline">VERIFY SECURELY AT:</span>
                <span className="font-bold text-slate-500">coursify.ai/verify</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
