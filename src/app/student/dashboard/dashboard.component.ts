import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { LucideAngularModule } from 'lucide-angular';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
    selector: 'app-student-dashboard',
    standalone: true,
    imports: [CommonModule, LucideAngularModule, NgChartsModule],
    template: `
    <div class="space-y-8 animate-fade-in">
      <!-- Welcome Section -->
      <section class="bg-gradient-to-r from-primary-600 to-primary-700 rounded-3xl p-8 text-white shadow-xl shadow-primary-100 relative overflow-hidden">
        <div class="relative z-10">
          <h2 class="text-3xl font-bold mb-2">Welcome to Kalvium LMS, {{ userName }}! 👋</h2>
          <p class="text-primary-100 max-w-xl text-lg">Your learning journey is on track. You have completed 65% of your current coursework. Keep it up!</p>
          
          <div class="flex gap-4 mt-8">
            <button class="bg-white text-primary-600 px-6 py-2.5 rounded-xl font-bold hover:bg-primary-50 transition-colors shadow-sm">Resume Learning</button>
            <button class="bg-primary-500 text-white border border-primary-400 px-6 py-2.5 rounded-xl font-bold hover:bg-primary-400 transition-colors">View Schedule</button>
          </div>
        </div>
        
        <!-- Decorative Elements -->
        <div class="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div class="absolute top-0 right-20 w-32 h-32 bg-primary-400/20 rounded-full blur-2xl"></div>
      </section>

      <!-- Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
          <div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <i-lucide name="book-open" class="w-6 h-6"></i-lucide>
          </div>
          <h3 class="text-slate-500 text-sm font-medium">Enrolled Courses</h3>
          <p class="text-2xl font-bold text-slate-800 mt-1">12</p>
        </div>
        
        <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
          <div class="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <i-lucide name="bar-chart-4" class="w-6 h-6"></i-lucide>
          </div>
          <h3 class="text-slate-500 text-sm font-medium">Average Score</h3>
          <p class="text-2xl font-bold text-slate-800 mt-1">84%</p>
        </div>

        <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
          <div class="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <i-lucide name="file-question" class="w-6 h-6"></i-lucide>
          </div>
          <h3 class="text-slate-500 text-sm font-medium">Pending Tasks</h3>
          <p class="text-2xl font-bold text-slate-800 mt-1">5</p>
        </div>

        <div class="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
          <div class="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <i-lucide name="calendar" class="w-6 h-6"></i-lucide>
          </div>
          <h3 class="text-slate-500 text-sm font-medium">Days Attended</h3>
          <p class="text-2xl font-bold text-slate-800 mt-1">128</p>
        </div>
      </div>

      <!-- Main Content Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Progress Chart -->
        <div class="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div class="flex items-center justify-between mb-8">
            <h3 class="text-xl font-bold text-slate-800">Learning Progress</h3>
            <select class="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary-500/20">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div class="h-64">
            <canvas baseChart
              [data]="lineChartData"
              [options]="lineChartOptions"
              [type]="'line'">
            </canvas>
          </div>
        </div>

        <!-- Recent Announcements -->
        <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col">
          <h3 class="text-xl font-bold text-slate-800 mb-6">Upcoming Classes</h3>
          <div class="space-y-4 flex-1 overflow-y-auto">
            <div *ngFor="let cls of upcomingClasses" class="flex gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
              <div class="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex flex-col items-center justify-center flex-shrink-0">
                <span class="text-xs font-bold">{{ cls.time | date:'HH:mm' }}</span>
              </div>
              <div>
                <h4 class="font-bold text-slate-800">{{ cls.subject }}</h4>
                <p class="text-sm text-slate-500">Instructor: {{ cls.instructor }}</p>
              </div>
            </div>
          </div>
          <button class="mt-6 w-full py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-all">View All Sessions</button>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
    private authService = inject(AuthService);
    private dataService = inject(DataService);

    userName = '';

    upcomingClasses = [
        { subject: 'Advanced Web Tech', instructor: 'Dr. Neeraj', time: new Date() },
        { subject: 'Data Structures', instructor: 'Prof. Ankit', time: new Date() },
        { subject: 'Cloud Computing', instructor: 'Ms. Sarah', time: new Date() }
    ];

    public lineChartData: ChartConfiguration<'line'>['data'] = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
            {
                data: [65, 59, 80, 81, 56, 55, 40],
                label: 'Progress %',
                fill: true,
                backgroundColor: 'rgba(26, 115, 232, 0.1)',
                borderColor: '#1a73e8',
                pointBackgroundColor: '#1a73e8',
                tension: 0.4
            }
        ]
    };

    public lineChartOptions: ChartConfiguration<'line'>['options'] = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false }
        },
        scales: {
            y: { beginAtZero: true, max: 100 },
            x: { grid: { display: false } }
        }
    };

    ngOnInit() {
        this.authService.currentUser$.subscribe(user => {
            if (user) {
                this.userName = user.name;
            }
        });
    }
}
