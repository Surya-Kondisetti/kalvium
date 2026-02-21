import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { AuthService } from '../../core/services/auth.service';
import { LucideAngularModule, LayoutDashboard, Calendar, BookOpen, FileQuestion, BarChart4, GraduationCap, User, MessageSquare, LogOut, ChevronLeft, ChevronRight } from 'lucide-angular';

@Component({
    selector: 'app-dashboard-layout',
    standalone: true,
    imports: [CommonModule, RouterModule, LucideAngularModule],
    template: `
    <div class="flex h-screen bg-slate-50 overflow-hidden font-inter">
      <!-- Sidebar -->
      <aside 
        [@sidebarToggle]="isCollapsed ? 'collapsed' : 'expanded'"
        class="bg-white border-r border-slate-200 flex flex-col z-30 transition-all duration-300 shadow-sm"
      >
        <div class="p-6 flex items-center justify-between border-b border-slate-100 h-16">
          <div class="flex items-center gap-2 overflow-hidden" *ngIf="!isCollapsed" [@fadeIn]>
            <div class="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold text-lg">K</div>
            <span class="font-bold text-slate-800 text-lg whitespace-nowrap">Kalvium LMS</span>
          </div>
          <button (click)="toggleSidebar()" class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
            <i-lucide [name]="isCollapsed ? 'chevron-right' : 'chevron-left'" class="w-5 h-5"></i-lucide>
          </button>
        </div>

        <nav class="flex-1 py-4 overflow-y-auto px-3 space-y-1">
          <ng-container *ngFor="let item of menuItems">
            <a 
              [routerLink]="item.path" 
              routerLinkActive="bg-primary-50 text-primary-600 font-semibold border-primary-100"
              class="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group border border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              [title]="isCollapsed ? item.label : ''"
            >
              <i-lucide [name]="item.icon" class="w-5 h-5 flex-shrink-0" [class.group-hover:scale-110]="!isCollapsed"></i-lucide>
              <span class="whitespace-nowrap transition-opacity duration-300" [class.opacity-0]="isCollapsed" [class.w-0]="isCollapsed">
                {{ item.label }}
              </span>
            </a>
          </ng-container>
        </nav>

        <div class="p-3 border-t border-slate-100">
          <button 
            (click)="logout()"
            class="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all group"
          >
            <i-lucide name="log-out" class="w-5 h-5 group-hover:translate-x-1 transition-transform"></i-lucide>
            <span class="whitespace-nowrap" *ngIf="!isCollapsed" [@fadeIn]>Logout</span>
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 flex flex-col h-full overflow-hidden relative">
        <header class="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between z-20 shadow-sm">
          <h1 class="text-xl font-semibold text-slate-800">{{ pageTitle }}</h1>
          <div class="flex items-center gap-4">
            <div class="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
              <div class="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-semibold border border-primary-200">
                {{ userInitials }}
              </div>
              <div class="flex flex-col">
                <span class="text-sm font-semibold text-slate-700 leading-tight">{{ userName }}</span>
                <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{{ userRole }}</span>
              </div>
            </div>
          </div>
        </header>

        <div class="flex-1 overflow-y-auto bg-slate-50">
          <div class="p-8 max-w-7xl mx-auto">
            <router-outlet></router-outlet>
          </div>
        </div>
      </main>
    </div>
  `,
    styles: [`
    :host { display: block; height: 100vh; }
  `],
    animations: [
        trigger('sidebarToggle', [
            state('collapsed', style({ width: '80px' })),
            state('expanded', style({ width: '280px' })),
            transition('collapsed <=> expanded', animate('300ms cubic-bezier(0.4, 0, 0.2, 1)'))
        ]),
        trigger('fadeIn', [
            transition(':enter', [
                style({ opacity: 0 }),
                animate('300ms 150ms ease-out', style({ opacity: 1 }))
            ])
        ])
    ]
})
export class DashboardLayoutComponent {
    private authService = inject(AuthService);
    private router = inject(Router);

    isCollapsed = false;
    menuItems: any[] = [];
    userName = '';
    userRole = '';
    userInitials = '';
    pageTitle = 'Dashboard';

    constructor() {
        this.authService.currentUser$.subscribe(user => {
            if (user) {
                this.userName = user.name;
                this.userRole = user.role;
                this.userInitials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
                this.setupMenu(user.role);
            }
        });

        this.router.events.subscribe(() => {
            this.updatePageTitle();
        });
    }

    toggleSidebar() {
        this.isCollapsed = !this.isCollapsed;
    }

    setupMenu(role: 'admin' | 'student') {
        if (role === 'admin') {
            this.menuItems = [
                { label: 'Dashboard', path: '/admin', icon: 'layout-dashboard' },
                { label: 'Students', path: '/admin/students', icon: 'graduation-cap' },
                { label: 'Timetable', path: '/admin/timetable', icon: 'calendar' },
                { label: 'Courses', path: '/admin/courses', icon: 'book-open' },
                { label: 'Feedback', path: '/admin/feedback', icon: 'message-square' }
            ];
        } else {
            this.menuItems = [
                { label: 'Dashboard', path: '/student', icon: 'layout-dashboard' },
                { label: 'Timetable', path: '/student/timetable', icon: 'calendar' },
                { label: 'Courses', path: '/student/courses', icon: 'book-open' },
                { label: 'MCQs', path: '/student/mcq', icon: 'file-question' },
                { label: 'Progress', path: '/student/progress', icon: 'bar-chart4' },
                { label: 'Profile', path: '/student/profile', icon: 'user' },
                { label: 'Feedback', path: '/student/feedback', icon: 'message-square' }
            ];
        }
    }

    updatePageTitle() {
        const segments = this.router.url.split('/').filter(s => s);
        if (segments.length === 0) return;
        const last = segments[segments.length - 1];
        this.pageTitle = last.charAt(0).toUpperCase() + last.slice(1);
        if (this.pageTitle === 'Student' || this.pageTitle === 'Admin') this.pageTitle = 'Dashboard';
    }

    logout() {
        this.authService.logout();
    }
}
