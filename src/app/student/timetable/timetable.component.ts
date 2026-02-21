import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../core/services/data.service';
import { TimetablePeriod } from '../../core/models/lms.models';
import { trigger, style, transition, animate, query, stagger } from '@angular/animations';
import { LucideAngularModule } from 'lucide-angular';

@Component({
    selector: 'app-student-timetable',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-slate-800">Class Timetable</h2>
          <p class="text-slate-500">Your daily learning schedule updated in real-time</p>
        </div>
        <div class="px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-sm font-medium text-slate-600">
          Today: {{ today | date:'fullDate' }}
        </div>
      </div>

      <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table class="w-full text-left">
          <thead class="bg-slate-50 border-b border-slate-200">
            <tr>
              <th class="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">Period</th>
              <th class="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">Subject</th>
              <th class="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">Start Time</th>
              <th class="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">End Time</th>
              <th class="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
            </tr>
          </thead>
          <tbody [@listAnimation]="periods.length" class="divide-y divide-slate-100">
            <tr *ngFor="let p of periods" class="hover:bg-slate-50 transition-colors group">
              <td class="px-8 py-5">
                <div class="w-10 h-10 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold">
                  {{ p.period }}
                </div>
              </td>
              <td class="px-8 py-5">
                <span class="font-bold text-slate-800 group-hover:text-primary-600 transition-colors">{{ p.subject }}</span>
              </td>
              <td class="px-8 py-5 text-slate-600">{{ p.startTime }}</td>
              <td class="px-8 py-5 text-slate-600">{{ p.endTime }}</td>
              <td class="px-8 py-5">
                <div class="flex justify-center">
                   <span [class]="getStatusClass(p)" class="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                     {{ getStatus(p) }}
                   </span>
                </div>
              </td>
            </tr>
            <tr *ngIf="periods.length === 0">
              <td colspan="5" class="px-8 py-20 text-center">
                <div class="flex flex-col items-center">
                  <i-lucide name="calendar" class="w-12 h-12 text-slate-300 mb-4"></i-lucide>
                  <p class="text-slate-500 font-medium">No schedule available for today.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
    animations: [
        trigger('listAnimation', [
            transition('* => *', [
                query(':enter', [
                    style({ opacity: 0, transform: 'translateY(10px)' }),
                    stagger(50, [
                        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
                    ])
                ], { optional: true })
            ])
        ])
    ]
})
export class TimetableComponent implements OnInit {
    private dataService = inject(DataService);

    periods: TimetablePeriod[] = [];
    today = new Date();

    ngOnInit() {
        this.dataService.getTimetable().subscribe(data => {
            this.periods = data.sort((a, b) => a.period - b.period);
        });
    }

    getStatus(p: TimetablePeriod): string {
        const now = new Date();
        const [startH, startM] = p.startTime.split(':').map(Number);
        const [endH, endM] = p.endTime.split(':').map(Number);

        const startTime = new Date().setHours(startH, startM, 0);
        const endTime = new Date().setHours(endH, endM, 0);

        if (now.getTime() < startTime) return 'Upcoming';
        if (now.getTime() > endTime) return 'Completed';
        return 'Ongoing';
    }

    getStatusClass(p: TimetablePeriod): string {
        const status = this.getStatus(p);
        switch (status) {
            case 'Upcoming': return 'bg-blue-50 text-blue-600 border border-blue-100';
            case 'Completed': return 'bg-slate-50 text-slate-400 border border-slate-100';
            case 'Ongoing': return 'bg-green-50 text-green-600 border border-green-200 animate-pulse';
            default: return '';
        }
    }
}
