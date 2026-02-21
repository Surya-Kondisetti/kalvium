import { Injectable, inject } from '@angular/core';
import { Database, ref, set, push, onValue, remove, update, query, orderByChild, equalTo } from '@angular/fire/database';
import { Observable, BehaviorSubject } from 'rxjs';
import { TimetablePeriod, Course, Feedback, Stats, MCQQuestion } from '../models/lms.models';

@Injectable({
    providedIn: 'root'
})
export class DataService {
    private db = inject(Database);

    // Timetable
    getTimetable(): Observable<TimetablePeriod[]> {
        return new Observable(observer => {
            const dbRef = ref(this.db, 'exam_data/timetable');
            onValue(dbRef, (snapshot) => {
                const data = snapshot.val();
                const timetable = data ? Object.keys(data).map(key => ({ ...data[key], id: key })) : [];
                observer.next(timetable);
            });
        });
    }

    addTimetablePeriod(period: TimetablePeriod) {
        const dbRef = ref(this.db, 'exam_data/timetable');
        return push(dbRef, period);
    }

    updateTimetablePeriod(id: string, period: TimetablePeriod) {
        const dbRef = ref(this.db, `exam_data/timetable/${id}`);
        return update(dbRef, period);
    }

    deleteTimetablePeriod(id: string) {
        const dbRef = ref(this.db, `exam_data/timetable/${id}`);
        return remove(dbRef);
    }

    // Courses & MCQs
    getCourses(): Observable<Course[]> {
        return new Observable(observer => {
            const dbRef = ref(this.db, 'exam_data/questions');
            onValue(dbRef, (snapshot) => {
                const data = snapshot.val();
                const courses = data ? Object.keys(data).map(key => ({ ...data[key], id: key })) : [];
                observer.next(courses);
            });
        });
    }

    saveProgress(userId: string, courseId: string, progress: any) {
        const dbRef = ref(this.db, `exam_data/users/${userId}/progress/${courseId}`);
        return update(dbRef, progress);
    }

    // Feedback
    submitFeedback(feedback: Feedback) {
        const dbRef = ref(this.db, 'exam_data/evaluations/feedback');
        return push(dbRef, { ...feedback, timestamp: Date.now() });
    }

    getFeedback(): Observable<Feedback[]> {
        return new Observable(observer => {
            const dbRef = ref(this.db, 'exam_data/evaluations/feedback');
            onValue(dbRef, (snapshot) => {
                const data = snapshot.val();
                const feedback = data ? Object.keys(data).map(key => ({ ...data[key], id: key })) : [];
                observer.next(feedback);
            });
        });
    }

    // Stats
    getStats(): Observable<Stats> {
        return new Observable(observer => {
            const dbRef = ref(this.db, 'exam_data/stats');
            onValue(dbRef, (snapshot) => {
                observer.next(snapshot.val() || { totalStudents: 0, totalCourses: 0, averageCompletion: 0, activeStudents: 0 });
            });
        });
    }
}
