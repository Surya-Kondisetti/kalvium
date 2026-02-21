import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'auth/login'
    },
    {
        path: 'auth/login',
        canActivate: [guestGuard],
        loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'student',
        canActivate: [authGuard],
        data: { role: 'student' },
        loadComponent: () => import('./shared/layouts/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
        children: [
            {
                path: '',
                loadComponent: () => import('./student/dashboard/dashboard.component').then(m => m.DashboardComponent)
            },
            {
                path: 'timetable',
                loadComponent: () => import('./student/timetable/timetable.component').then(m => m.TimetableComponent)
            },
            {
                path: 'mcq',
                loadComponent: () => import('./student/mcq/mcq.component').then(m => m.McqComponent)
            },
            {
                path: 'courses',
                loadComponent: () => import('./student/courses/courses.component').then(m => m.CoursesComponent)
            },
            {
                path: 'profile',
                loadComponent: () => import('./student/profile/profile.component').then(m => m.ProfileComponent)
            },
            {
                path: 'feedback',
                loadComponent: () => import('./student/feedback/feedback.component').then(m => m.FeedbackComponent)
            }
        ]
    },
    {
        path: 'admin',
        canActivate: [authGuard],
        data: { role: 'admin' },
        loadComponent: () => import('./shared/layouts/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
        children: [
            {
                path: '',
                loadComponent: () => import('./admin/dashboard/dashboard.component').then(m => m.DashboardComponent)
            },
            {
                path: 'timetable',
                loadComponent: () => import('./admin/timetable/timetable.component').then(m => m.TimetableComponent)
            }
        ]
    },
    {
        path: '**',
        redirectTo: ''
    }
];
