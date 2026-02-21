import { Injectable, inject } from '@angular/core';
import { Auth, authState, signInWithEmailAndPassword, signOut, User as FirebaseUser } from '@angular/fire/auth';
import { Database, ref, get, child } from '@angular/fire/database';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of, from } from 'rxjs';
import { switchMap, map, take } from 'rxjs/operators';
import { User } from '../models/lms.models';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private auth = inject(Auth);
    private db = inject(Database);
    private router = inject(Router);

    private currentUserSubject = new BehaviorSubject<User | null>(null);
    currentUser$ = this.currentUserSubject.asObservable();

    constructor() {
        authState(this.auth).pipe(
            switchMap(firebaseUser => {
                if (firebaseUser) {
                    return this.getUserData(firebaseUser.uid);
                }
                return of(null);
            })
        ).subscribe(user => {
            this.currentUserSubject.next(user);
        });
    }

    private getUserData(uid: string): Observable<User | null> {
        const dbRef = ref(this.db);
        return from(get(child(dbRef, `exam_data/users/${uid}`))).pipe(
            map(snapshot => snapshot.exists() ? snapshot.val() as User : null)
        );
    }

    async login(email: string, password: string): Promise<void> {
        try {
            await signInWithEmailAndPassword(this.auth, email, password);
        } catch (error) {
            throw error;
        }
    }

    async loginWithRollNumber(rollNumber: string, password: string): Promise<void> {
        // In a real app, we'd have a mapping of Roll Number to Email
        // For this demo, we assume email = rollNumber@kalvium.community
        const email = `${rollNumber.toLowerCase()}@kalvium.community`;
        try {
            await signInWithEmailAndPassword(this.auth, email, password);
        } catch (error) {
            throw error;
        }
    }

    async logout(): Promise<void> {
        await signOut(this.auth);
        this.router.navigate(['/auth/login']);
    }

    isLoggedIn(): boolean {
        return !!this.currentUserSubject.value;
    }

    getRole(): string | null {
        return this.currentUserSubject.value?.role || null;
    }
}
