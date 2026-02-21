import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { TimetablePeriod } from '../../core/models/lms.models';
import { LucideAngularModule } from 'lucide-angular';

@Component({
    selector: 'app-admin-timetable',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
    template: `
    <div class="space-y-8 animate-fade-in">
       <div class="flex items-center justify-between">
          <h2 class="text-2xl font-bold text-slate-800">Timetable Management</h2>
          <button (click)="isAdding = true" class="px-5 py-2.5 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all flex items-center gap-2">
             <i-lucide name="plus" class="w-5 h-5"></i-lucide>
             Add Period
          </button>
       </div>

       <div *ngIf="isAdding" class="bg-white p-6 rounded-3xl border-2 border-primary-100 shadow-lg animate-slide-in">
          <form [formGroup]="periodForm" (ngSubmit)="savePeriod()" class="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
             <div class="md:col-span-1">
                <label class="block text-xs font-bold text-slate-400 uppercase mb-2">Period</label>
                <input type="number" formControlName="period" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-primary-500">
             </div>
             <div class="md:col-span-1">
                <label class="block text-xs font-bold text-slate-400 uppercase mb-2">Subject</label>
                <input type="text" formControlName="subject" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-primary-500">
             </div>
             <div class="md:col-span-1">
                <label class="block text-xs font-bold text-slate-400 uppercase mb-2">Start Time</label>
                <input type="time" formControlName="startTime" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-primary-500">
             </div>
             <div class="md:col-span-1">
                <label class="block text-xs font-bold text-slate-400 uppercase mb-2">End Time</label>
                <input type="time" formControlName="endTime" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-primary-500">
             </div>
             <div class="flex gap-2">
                <button type="submit" [disabled]="periodForm.invalid" class="flex-1 py-2.5 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700">Save</button>
                <button type="button" (click)="isAdding = false" class="px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200">Cancel</button>
             </div>
          </form>
       </div>

       <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table class="w-full text-left">
          <thead class="bg-slate-50 border-b border-slate-200">
            <tr>
              <th class="px-8 py-5 text-sm font-bold text-slate-500">Order</th>
              <th class="px-8 py-5 text-sm font-bold text-slate-500">Subject</th>
              <th class="px-8 py-5 text-sm font-bold text-slate-500">Timing</th>
              <th class="px-8 py-5 text-sm font-bold text-slate-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr *ngFor="let p of periods" class="hover:bg-slate-50 transition-colors">
              <td class="px-8 py-5 font-bold text-slate-800">#{{ p.period }}</td>
              <td class="px-8 py-5 text-primary-600 font-bold">{{ p.subject }}</td>
              <td class="px-8 py-5 text-slate-500">{{ p.startTime }} - {{ p.endTime }}</td>
              <td class="px-8 py-5 text-right">
                <button (click)="deletePeriod(p.id!)" class="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                  <i-lucide name="trash-2" class="w-5 h-5"></i-lucide>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
       </div>
    </div>
  `
})
export class TimetableComponent implements OnInit {
    private dataService = inject(DataService);
    private fb = inject(FormBuilder);

    periods: TimetablePeriod[] = [];
    isAdding = false;
    periodForm = this.fb.group({
        period: [1, Validators.required],
        subject: ['', Validators.required],
        startTime: ['', Validators.required],
        endTime: ['', Validators.required]
    });

    ngOnInit() {
        this.dataService.getTimetable().subscribe(data => {
            this.periods = data.sort((a, b) => a.period - b.period);
        });
    }

    savePeriod() {
        if (this.periodForm.invalid) return;
        this.dataService.addTimetablePeriod(this.periodForm.value as any);
        this.isAdding = false;
        this.periodForm.reset({ period: this.periods.length + 1 });
    }

    deletePeriod(id: string) {
        if (confirm('Are you sure you want to delete this class?')) {
            this.dataService.deleteTimetablePeriod(id);
        }
    }
}
