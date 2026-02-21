import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../core/services/data.service';
import { Course } from '../../core/models/lms.models';
import { LucideAngularModule } from 'lucide-angular';

@Component({
    selector: 'app-courses',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    template: `
    <div class="space-y-8 animate-fade-in">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-slate-800">My Subjects</h2>
          <p class="text-slate-500">Explore your curriculum and track lesson progress</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div *ngFor="let course of courses" class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-all group">
           <div class="h-32 bg-slate-100 flex items-center justify-center relative overflow-hidden">
              <div class="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-transparent"></div>
              <i-lucide name="book-open" class="w-12 h-12 text-slate-300 group-hover:scale-110 transition-transform"></i-lucide>
           </div>
           
           <div class="p-6 flex-1 flex flex-col">
              <h3 class="text-lg font-bold text-slate-800 mb-2">{{ course.title }}</h3>
              <p class="text-sm text-slate-500 line-clamp-2 mb-6">{{ course.description }}</p>
              
              <div class="mt-auto space-y-4">
                 <div class="flex items-center justify-between text-xs font-semibold">
                    <span class="text-slate-400">{{ course.completedLessons || 0 }} / {{ course.lessonsCount }} Lessons</span>
                    <span class="text-primary-600">{{ getPercent(course) }}%</span>
                 </div>
                 <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full bg-primary-600 transition-all duration-500" [style.width.%]="getPercent(course)"></div>
                 </div>
                 <button class="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all">
                    Continue Learning
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  `
})
export class CoursesComponent implements OnInit {
    private dataService = inject(DataService);
    courses: Course[] = [];

    ngOnInit() {
        this.dataService.getCourses().subscribe(data => this.courses = data);
    }

    getPercent(course: Course): number {
        if (!course.lessonsCount) return 0;
        return Math.round(((course.completedLessons || 0) / course.lessonsCount) * 100);
    }
}
