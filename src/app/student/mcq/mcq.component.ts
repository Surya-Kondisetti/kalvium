import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { Course, MCQQuestion } from '../../core/models/lms.models';
import { LucideAngularModule } from 'lucide-angular';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
    selector: 'app-mcq',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    template: `
    <div class="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <!-- Header -->
      <div class="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-primary-600 text-white flex items-center justify-center font-bold text-xl">
            <i-lucide name="file-question" class="w-6 h-6"></i-lucide>
          </div>
          <div>
            <h2 class="text-xl font-bold text-slate-800">{{ activeCourse?.title || 'Assessment Selection' }}</h2>
            <p class="text-sm text-slate-500" *ngIf="activeCourse">Module 2: Advanced Logic</p>
          </div>
        </div>
        <div class="flex items-center gap-4" *ngIf="isExamStarted">
           <div class="flex flex-col items-end">
              <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Time Remaining</span>
              <span class="text-2xl font-mono font-bold text-red-500">{{ timeString }}</span>
           </div>
        </div>
      </div>

      <!-- Course Selection -->
      <div *ngIf="!isExamStarted && !showResult" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div *ngFor="let course of courses" 
          class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg transition-all cursor-pointer group"
          (click)="startExam(course)"
        >
          <div class="flex items-start justify-between mb-6">
             <div class="w-14 h-14 rounded-2xl bg-slate-50 group-hover:bg-primary-50 text-slate-400 group-hover:text-primary-600 flex items-center justify-center transition-colors">
                <i-lucide name="book-open" class="w-8 h-8"></i-lucide>
             </div>
             <span class="px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold uppercase rounded-full border border-green-100 italic">Live Now</span>
          </div>
          <h3 class="text-xl font-bold text-slate-800 mb-2">{{ course.title }}</h3>
          <p class="text-slate-500 text-sm mb-6">{{ course.description }}</p>
          <div class="flex items-center justify-between pt-4 border-t border-slate-50">
             <span class="text-xs font-semibold text-slate-400">10 Questions • 15 Mins</span>
             <button class="text-primary-600 font-bold text-sm flex items-center gap-1 group-hover:translate-x-1 transition-transform">
               Start Assessment <i-lucide name="chevron-right" class="w-4 h-4"></i-lucide>
             </button>
          </div>
        </div>
      </div>

      <!-- Question UI -->
      <div *ngIf="isExamStarted && !showResult" class="space-y-8" [@slideIn]>
        <!-- Progress Bar -->
        <div class="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
          <div class="bg-primary-600 h-full transition-all duration-500" [style.width.%]="(currentQuestionIndex + 1) / questions.length * 100"></div>
        </div>

        <div class="bg-white p-10 rounded-3xl border border-slate-100 shadow-sm relative">
           <span class="absolute top-8 right-10 text-slate-300 font-bold italic">Question {{ currentQuestionIndex + 1 }} of {{ questions.length }}</span>
           
           <h3 class="text-2xl font-bold text-slate-800 mb-10 leading-relaxed">
             {{ questions[currentQuestionIndex].question }}
           </h3>

           <div class="grid grid-cols-1 gap-4">
             <button 
               *ngFor="let option of questions[currentQuestionIndex].options; let i = index"
               (click)="selectOption(i)"
               [class.border-primary-600]="selectedAnswers[currentQuestionIndex] === i"
               [class.bg-primary-50]="selectedAnswers[currentQuestionIndex] === i"
               class="flex items-center gap-4 p-5 rounded-2xl border-2 border-slate-100 hover:border-slate-200 transition-all text-left outline-none group"
             >
               <div 
                 [class.bg-primary-600]="selectedAnswers[currentQuestionIndex] === i"
                 [class.text-white]="selectedAnswers[currentQuestionIndex] === i"
                 [class.bg-slate-100]="selectedAnswers[currentQuestionIndex] !== i"
                 class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 transition-colors"
                >
                 {{ (i + 10).toString(36).toUpperCase() }}
               </div>
               <span class="text-slate-700 font-medium">{{ option }}</span>
             </button>
           </div>
        </div>

        <div class="flex items-center justify-between pt-4">
           <button 
             (click)="prevQuestion()"
             [disabled]="currentQuestionIndex === 0"
             class="px-8 py-3 rounded-2xl border border-slate-200 text-slate-600 font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 transition-all"
           >
             Previous
           </button>
           <button 
             *ngIf="currentQuestionIndex < questions.length - 1"
             (click)="nextQuestion()"
             class="px-8 py-3 rounded-2xl bg-primary-600 text-white font-bold hover:bg-primary-700 shadow-lg shadow-primary-200 active:scale-95 transition-all"
           >
             Next Question
           </button>
           <button 
             *ngIf="currentQuestionIndex === questions.length - 1"
             (click)="submitExam()"
             class="px-10 py-3 rounded-2xl bg-green-600 text-white font-bold hover:bg-green-700 shadow-lg shadow-green-200 active:scale-95 transition-all"
           >
             Submit Assessment
           </button>
        </div>
      </div>

      <!-- Result UI -->
      <div *ngIf="showResult" class="text-center bg-white p-12 rounded-3xl border border-slate-100 shadow-xl animate-fade-in">
         <div class="w-24 h-24 rounded-full bg-green-50 text-green-600 flex items-center justify-center mx-auto mb-6">
            <i-lucide name="check-circle" class="w-12 h-12"></i-lucide>
         </div>
         <h2 class="text-3xl font-bold text-slate-800 mb-2">Assessment Completed!</h2>
         <p class="text-slate-500 mb-10">You've successfully submitted your responses for {{ activeCourse?.title }}</p>
         
         <div class="bg-slate-50 rounded-3xl p-8 max-w-sm mx-auto mb-10 border border-slate-100 flex flex-col items-center">
            <span class="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Your Final Score</span>
            <div class="text-6xl font-black text-primary-600">{{ score }}<span class="text-2xl text-slate-400">/{{ questions.length }}</span></div>
            <div class="mt-4 px-4 py-1.5 bg-primary-100 text-primary-700 rounded-full text-sm font-bold">{{ (score/questions.length * 100).toFixed(0) }}% Mastery</div>
         </div>

         <button (click)="reset()" class="px-8 py-3 rounded-2xl bg-primary-600 text-white font-bold hover:bg-primary-700 transition-all">Back to Assessments</button>
      </div>
    </div>
  `,
    animations: [
        trigger('slideIn', [
            transition(':enter', [
                style({ opacity: 0, transform: 'translateX(30px)' }),
                animate('400ms cubic-bezier(0.165, 0.84, 0.44, 1)', style({ opacity: 1, transform: 'translateX(0)' }))
            ])
        ])
    ]
})
export class McqComponent implements OnInit, OnDestroy {
    private dataService = inject(DataService);
    private authService = inject(AuthService);

    courses: Course[] = [];
    activeCourse: Course | null = null;
    questions: MCQQuestion[] = [];
    currentQuestionIndex = 0;
    selectedAnswers: { [index: number]: number } = {};
    isExamStarted = false;
    showResult = false;
    score = 0;

    // Timer
    timeLeft = 900; // 15 mins
    timerInterval: any;
    timeString = '15:00';

    ngOnInit() {
        this.dataService.getCourses().subscribe(data => {
            this.courses = data;
        });
    }

    ngOnDestroy() {
        this.stopTimer();
    }

    startExam(course: Course) {
        this.activeCourse = course;
        this.questions = course.mcqs || [];
        this.isExamStarted = true;
        this.currentQuestionIndex = 0;
        this.selectedAnswers = {};
        this.startTimer();
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            if (this.timeLeft <= 0) {
                this.submitExam();
            }
            this.updateTimeString();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);
    }

    updateTimeString() {
        const min = Math.floor(this.timeLeft / 60);
        const sec = this.timeLeft % 60;
        this.timeString = `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
    }

    selectOption(index: number) {
        this.selectedAnswers[this.currentQuestionIndex] = index;
        // Auto-save to Firebase
        const userId = this.authService.getRole(); // Simplified for demo
        // this.dataService.saveProgress(...)
    }

    nextQuestion() {
        if (this.currentQuestionIndex < this.questions.length - 1) {
            this.currentQuestionIndex++;
        }
    }

    prevQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
        }
    }

    submitExam() {
        this.stopTimer();
        this.calculateScore();
        this.showResult = true;
        this.isExamStarted = false;
    }

    calculateScore() {
        this.score = 0;
        this.questions.forEach((q, i) => {
            if (this.selectedAnswers[i] === q.correct) {
                this.score++;
            }
        });
    }

    reset() {
        this.showResult = false;
        this.activeCourse = null;
        this.isExamStarted = false;
        this.timeLeft = 900;
    }
}
