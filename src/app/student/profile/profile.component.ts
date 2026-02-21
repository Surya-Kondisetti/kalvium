import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/lms.models';
import { LucideAngularModule } from 'lucide-angular';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, LucideAngularModule, ReactiveFormsModule],
    template: `
    <div class="max-w-4xl mx-auto space-y-8 animate-fade-in">
       <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div class="h-32 bg-gradient-to-r from-primary-600 to-primary-700"></div>
          <div class="px-8 pb-8 flex flex-col md:flex-row gap-6">
             <div class="relative -mt-16">
                <div class="w-32 h-32 rounded-3xl bg-white p-1 shadow-lg">
                   <div class="w-full h-full rounded-2xl bg-slate-100 flex items-center justify-center text-primary-600 text-4xl font-black border-2 border-slate-50">
                      {{ initials }}
                   </div>
                </div>
                <button class="absolute bottom-2 right-2 p-2 rounded-xl bg-white shadow-md border border-slate-100 text-slate-600 hover:text-primary-600 transition-colors">
                   <i-lucide name="camera" class="w-4 h-4"></i-lucide>
                </button>
             </div>
             
             <div class="flex-1 pt-4">
                <h2 class="text-2xl font-bold text-slate-800">{{ user?.name }}</h2>
                <div class="flex flex-wrap gap-4 mt-2">
                   <span class="flex items-center gap-1.5 text-slate-500 text-sm"><i-lucide name="mail" class="w-4 h-4"></i-lucide> {{ user?.email }}</span>
                   <span class="flex items-center gap-1.5 text-slate-500 text-sm"><i-lucide name="hash" class="w-4 h-4"></i-lucide> {{ user?.rollNumber }}</span>
                   <span class="flex items-center gap-1.5 text-slate-500 text-sm font-bold text-primary-600"><i-lucide name="graduation-cap" class="w-4 h-4"></i-lucide> {{ user?.course }}</span>
                </div>
             </div>
             
             <div class="pt-4">
                <button class="px-6 py-2.5 rounded-xl bg-primary-600 text-white font-bold text-sm shadow-lg shadow-primary-100 hover:bg-primary-700 transition-all">Save Changes</button>
             </div>
          </div>
       </div>

       <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
             <h3 class="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <i-lucide name="user" class="w-5 h-5 text-primary-500"></i-lucide>
                Personal Information
             </h3>
             <form [formGroup]="profileForm" class="space-y-4">
                <div>
                  <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input formControlName="name" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 focus:border-primary-500 focus:bg-white transition-all outline-none">
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email</label>
                  <input formControlName="email" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 focus:border-primary-500 focus:bg-white transition-all outline-none" readonly>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Course</label>
                  <input formControlName="course" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 focus:border-primary-500 focus:bg-white transition-all outline-none">
                </div>
             </form>
          </div>

          <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
             <h3 class="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <i-lucide name="bar-chart-3" class="w-5 h-5 text-primary-500"></i-lucide>
                Academic Summary
             </h3>
             <div class="space-y-6">
                <div *ngFor="let subject of academicStats" class="flex items-center gap-4">
                   <div class="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                      <i-lucide name="book" class="w-5 h-5"></i-lucide>
                   </div>
                   <div class="flex-1">
                      <div class="flex justify-between mb-1">
                         <span class="text-sm font-bold text-slate-700">{{ subject.name }}</span>
                         <span class="text-xs font-bold text-primary-600">{{ subject.progress }}%</span>
                      </div>
                      <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                         <div class="h-full bg-primary-600" [style.width.%]="subject.progress"></div>
                      </div>
                   </div>
                </div>
             </div>
          </div>
       </div>
    </div>
  `
})
export class ProfileComponent implements OnInit {
    private authService = inject(AuthService);
    private fb = inject(FormBuilder);

    user: User | null = null;
    initials = '';
    profileForm: FormGroup;

    academicStats = [
        { name: 'Data Structures', progress: 85 },
        { name: 'Web Development', progress: 92 },
        { name: 'Cloud Computing', progress: 45 },
        { name: 'UI/UX Design', progress: 60 }
    ];

    constructor() {
        this.profileForm = this.fb.group({
            name: [''],
            email: [''],
            course: ['']
        });
    }

    ngOnInit() {
        this.authService.currentUser$.subscribe(user => {
            if (user) {
                this.user = user;
                this.initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
                this.profileForm.patchValue({
                    name: user.name,
                    email: user.email,
                    course: user.course
                });
            }
        });
    }
}
