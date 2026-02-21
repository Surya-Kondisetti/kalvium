import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../core/services/data.service';
import { Stats } from '../../core/models/lms.models';
import { LucideAngularModule } from 'lucide-angular';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
    selector: 'app-admin-dashboard',
    standalone: true,
    imports: [CommonModule, LucideAngularModule, NgChartsModule],
    template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
         <div>
            <h2 class="text-3xl font-bold text-slate-800">Admin Command Center</h2>
            <p class="text-slate-500">Monitor student performance and manage campus operations</p>
         </div>
         <div class="flex gap-3">
            <button class="px-5 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">Export Report</button>
            <button class="px-5 py-2.5 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-100">Add New Course</button>
         </div>
      </div>

      <!-- Admin Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
           <div class="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center mb-4">
              <i-lucide name="users" class="w-6 h-6"></i-lucide>
           </div>
           <h3 class="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Students</h3>
           <p class="text-2xl font-black text-slate-800 mt-1">{{ stats.totalStudents }}</p>
        </div>
        
        <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
           <div class="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4">
              <i-lucide name="book-open" class="w-6 h-6"></i-lucide>
           </div>
           <h3 class="text-slate-400 text-xs font-bold uppercase tracking-wider">Active Courses</h3>
           <p class="text-2xl font-black text-slate-800 mt-1">{{ stats.totalCourses }}</p>
        </div>

        <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
           <div class="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center mb-4">
              <i-lucide name="trending-up" class="w-6 h-6"></i-lucide>
           </div>
           <h3 class="text-slate-400 text-xs font-bold uppercase tracking-wider">Avg. Completion</h3>
           <p class="text-2xl font-black text-slate-800 mt-1">{{ stats.averageCompletion }}%</p>
        </div>

        <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
           <div class="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
              <i-lucide name="activity" class="w-6 h-6"></i-lucide>
           </div>
           <h3 class="text-slate-400 text-xs font-bold uppercase tracking-wider">Current Online</h3>
           <div class="flex items-center gap-2 mt-1">
              <div class="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
              <p class="text-2xl font-black text-slate-800">{{ stats.activeStudents }}</p>
           </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h3 class="text-xl font-bold text-slate-800 mb-8">Performance Distribution</h3>
            <div class="h-64">
               <canvas baseChart
                 [data]="doughnutChartData"
                 [type]="'doughnut'"
                 [options]="doughnutChartOptions">
               </canvas>
            </div>
         </div>

         <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h3 class="text-xl font-bold text-slate-800 mb-6">Pending Feedbacks</h3>
            <div class="space-y-4">
               <div *ngFor="let f of feedbacks" class="p-4 rounded-2xl bg-slate-50 border border-slate-100 group">
                  <div class="flex justify-between items-start mb-2">
                     <span class="font-bold text-slate-800 group-hover:text-primary-600 transition-colors">{{ f.studentName }}</span>
                     <div class="flex text-yellow-400">
                        <i-lucide name="star" class="w-3.5 h-3.5 fill-current" *ngFor="let s of [1,2,3,4,5]"></i-lucide>
                     </div>
                  </div>
                  <p class="text-sm text-slate-500 line-clamp-2">"{{ f.comments }}"</p>
               </div>
            </div>
         </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
    private dataService = inject(DataService);

    stats: Stats = { totalStudents: 1450, totalCourses: 28, averageCompletion: 72, activeStudents: 84 };
    feedbacks: any[] = [
        { studentName: 'Rahul K.', comments: 'The UI/UX module is amazing but needs more quizzes.' },
        { studentName: 'Sneha M.', comments: 'Cloud computing lab sessions were very helpful.' }
    ];

    public doughnutChartData: ChartConfiguration<'doughnut'>['data'] = {
        labels: ['Excellence', 'Average', 'Poor'],
        datasets: [{
            data: [350, 450, 100],
            backgroundColor: ['#10b981', '#1a73e8', '#f43f5e'],
            hoverOffset: 4
        }]
    };

    public doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'bottom' }
        }
    };

    ngOnInit() {
        this.dataService.getStats().subscribe(s => this.stats = s || this.stats);
    }
}
