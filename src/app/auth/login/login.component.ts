import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { trigger, style, transition, animate } from '@angular/animations';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 p-6 font-inter" [@fadeIn]>
      <div class="max-w-md w-full">
        <!-- Logo/Header -->
        <div class="text-center mb-10">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-600 text-white font-bold text-3xl shadow-xl shadow-primary-200 mb-4 animate-bounce">K</div>
          <h1 class="text-3xl font-bold text-slate-900 tracking-tight">Kalvium Student LMS</h1>
          <p class="text-slate-500 mt-2">Empowering the next generation of engineers</p>
        </div>

        <!-- Login Card -->
        <div class="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-10 border border-slate-100 overflow-hidden relative">
          <!-- Role Selector -->
          <div class="flex p-1 bg-slate-100 rounded-2xl mb-8 relative">
            <button 
              (click)="setRole('student')"
              class="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all relative z-10"
              [class.text-primary-600]="role === 'student'"
              [class.text-slate-500]="role !== 'student'"
            >
              Student
            </button>
            <button 
              (click)="setRole('admin')"
              class="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all relative z-10"
              [class.text-primary-600]="role === 'admin'"
              [class.text-slate-500]="role !== 'admin'"
            >
              Admin
            </button>
            <!-- Highlight Box -->
            <div 
              class="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-xl shadow-sm transition-all duration-300 ease-out"
              [style.left]="role === 'student' ? '4px' : 'calc(50%)'"
            ></div>
          </div>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <!-- Student Field -->
            <div *ngIf="role === 'student'" [@slideIn]>
              <label class="block text-sm font-semibold text-slate-700 mb-2">Roll Number</label>
              <input 
                type="text" 
                formControlName="rollNumber"
                placeholder="e.g. KAL10234"
                class="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
              >
            </div>

            <!-- Admin Field -->
            <div *ngIf="role === 'admin'" [@slideIn]>
              <label class="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
              <input 
                type="email" 
                formControlName="email"
                placeholder="admin@kalvium.community"
                class="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
              >
            </div>

            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <input 
                type="password" 
                formControlName="password"
                placeholder="••••••••"
                class="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
              >
            </div>

            <div *ngIf="errorMessage" class="p-4 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100 flex items-center gap-2">
              <span class="font-bold">Error:</span> {{ errorMessage }}
            </div>

            <button 
              type="submit" 
              [disabled]="loginForm.invalid || isLoading"
              class="w-full py-4 rounded-2xl bg-primary-600 text-white font-bold text-lg hover:bg-primary-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-200"
            >
              <span *ngIf="!isLoading">Login to Workspace</span>
              <span *ngIf="isLoading" class="flex items-center justify-center gap-2">
                <div class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Signing In...
              </span>
            </button>
          </form>
        </div>

        <p class="text-center text-slate-400 text-sm mt-8">
          &copy; 2026 Kalvium Community. All Professional Rights Reserved.
        </p>
      </div>
    </div>
  `,
    animations: [
        trigger('fadeIn', [
            transition(':enter', [
                style({ opacity: 0, transform: 'translateY(20px)' }),
                animate('500ms cubic-bezier(0.34, 1.56, 0.64, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
            ])
        ]),
        trigger('slideIn', [
            transition(':enter', [
                style({ opacity: 0, transform: 'translateX(20px)' }),
                animate('300ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
            ])
        ])
    ]
})
export class LoginComponent {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private router = inject(Router);

    role: 'student' | 'admin' = 'student';
    isLoading = false;
    errorMessage = '';

    loginForm = this.fb.group({
        email: [''],
        rollNumber: [''],
        password: ['', [Validators.required, Validators.minLength(6)]]
    });

    setRole(role: 'student' | 'admin') {
        this.role = role;
        this.errorMessage = '';
        if (role === 'student') {
            this.loginForm.get('email')?.clearValidators();
            this.loginForm.get('rollNumber')?.setValidators([Validators.required]);
        } else {
            this.loginForm.get('rollNumber')?.clearValidators();
            this.loginForm.get('email')?.setValidators([Validators.required, Validators.email]);
        }
        this.loginForm.get('email')?.updateValueAndValidity();
        this.loginForm.get('rollNumber')?.updateValueAndValidity();
    }

    async onSubmit() {
        if (this.loginForm.invalid) return;

        this.isLoading = true;
        this.errorMessage = '';

        try {
            const { email, rollNumber, password } = this.loginForm.value;
            if (this.role === 'student') {
                await this.authService.loginWithRollNumber(rollNumber!, password!);
            } else {
                await this.authService.login(email!, password!);
            }
            // Redirect handled by service or guard usually, but double safety:
            const user = await new Promise<any>(resolve => this.authService.currentUser$.subscribe(resolve));
            if (user) {
                this.router.navigate([user.role === 'admin' ? '/admin' : '/student']);
            }
        } catch (error: any) {
            this.errorMessage = error.message || 'Authentication failed. Please check your credentials.';
        } finally {
            this.isLoading = false;
        }
    }
}
