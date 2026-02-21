import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { LucideAngularModule } from 'lucide-angular';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
    selector: 'app-feedback',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
    template: `
    <div class="max-w-2xl mx-auto space-y-8 animate-fade-in">
       <div class="text-center">
          <h2 class="text-3xl font-bold text-slate-800">Course Feedback</h2>
          <p class="text-slate-500 mt-2">Your suggestions help us improve your learning experience</p>
       </div>

       <div class="bg-white p-10 rounded-3xl border border-slate-100 shadow-xl">
          <form [formGroup]="feedbackForm" (ngSubmit)="onSubmit()" class="space-y-8">
             <div>
                <label class="block text-sm font-bold text-slate-700 mb-3">Select Subject</label>
                <select formControlName="subject" class="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-primary-500 focus:bg-white transition-all appearance-none cursor-pointer">
                   <option value="" disabled>Choose a subject...</option>
                   <option *ngFor="let s of subjects" [value]="s">{{ s }}</option>
                </select>
             </div>

             <div>
                <label class="block text-sm font-bold text-slate-700 mb-4 text-center">How would you rate this subject?</label>
                <div class="flex items-center justify-center gap-4">
                   <button *ngFor="let star of [1,2,3,4,5]" 
                     type="button"
                     (click)="setRating(star)"
                     class="p-2 transition-all hover:scale-125"
                   >
                     <i-lucide name="star" 
                       [class.fill-yellow-400]="rating >= star" 
                       [class.text-yellow-400]="rating >= star"
                       [class.text-slate-200]="rating < star"
                       class="w-10 h-10 transition-colors"
                     ></i-lucide>
                   </button>
                </div>
             </div>

             <div>
                <label class="block text-sm font-bold text-slate-700 mb-3">Suggestions for improvement</label>
                <textarea 
                  formControlName="comments" 
                  rows="4"
                  placeholder="Tell us what you liked or what could be better..."
                  class="w-full px-4 py-4 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-primary-500 focus:bg-white transition-all resize-none"
                ></textarea>
             </div>

             <div *ngIf="submitted" [@fadeIn] class="p-4 rounded-xl bg-green-50 text-green-700 border border-green-100 flex items-center gap-2 font-medium">
                <i-lucide name="check-circle" class="w-5 h-5"></i-lucide>
                Thank you! Your feedback has been recorded.
             </div>

             <button 
               type="submit" 
               [disabled]="feedbackForm.invalid || rating === 0 || isLoading"
               class="w-full py-4 rounded-2xl bg-primary-600 text-white font-bold text-lg hover:bg-primary-700 shadow-lg shadow-primary-200 active:scale-95 transition-all disabled:opacity-50"
             >
               {{ isLoading ? 'Submitting...' : 'Submit Feedback' }}
             </button>
          </form>
       </div>
    </div>
  `,
    animations: [
        trigger('fadeIn', [
            transition(':enter', [
                style({ opacity: 0, height: 0 }),
                animate('300ms ease-out', style({ opacity: 1, height: '*' }))
            ])
        ])
    ]
})
export class FeedbackComponent {
    private fb = inject(FormBuilder);
    private dataService = inject(DataService);
    private authService = inject(AuthService);

    rating = 0;
    isLoading = false;
    submitted = false;
    subjects = ['Data Structures', 'Web Development', 'Cloud Computing', 'UI/UX Design'];

    feedbackForm = this.fb.group({
        subject: ['', Validators.required],
        comments: ['', [Validators.required, Validators.minLength(10)]]
    });

    setRating(val: number) {
        this.rating = val;
    }

    onSubmit() {
        if (this.feedbackForm.invalid || this.rating === 0) return;

        this.isLoading = true;
        const user = { name: 'Demo Student' }; // Simplified

        this.dataService.submitFeedback({
            subject: this.feedbackForm.value.subject!,
            rating: this.rating,
            comments: this.feedbackForm.value.comments!,
            studentId: 'demo-uid',
            studentName: user.name,
            timestamp: Date.now()
        }).then(() => {
            this.isLoading = false;
            this.submitted = true;
            this.feedbackForm.reset({ subject: '' });
            this.rating = 0;
            setTimeout(() => this.submitted = false, 5000);
        });
    }
}
