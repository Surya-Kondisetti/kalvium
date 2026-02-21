export interface User {
    uid: string;
    name: string;
    email: string;
    rollNumber?: string;
    role: 'admin' | 'student';
    course?: string;
    enrolledSubjects?: string[];
}

export interface TimetablePeriod {
    id?: string;
    period: number;
    subject: string;
    startTime: string;
    endTime: string;
}

export interface MCQQuestion {
    question: string;
    options: string[];
    correct: number;
}

export interface Course {
    id?: string;
    title: string;
    description: string;
    lessonsCount: number;
    completedLessons?: number;
    mcqs?: MCQQuestion[];
    progress?: number;
}

export interface UserProgress {
    courseId: string;
    completedLessons: number;
    mcqScores: { [mcqId: string]: number };
    currentAnswers: { [mcqId: string]: { [questionIndex: number]: number } };
}

export interface Feedback {
    id?: string;
    studentId: string;
    studentName: string;
    subject: string;
    rating: number;
    comments: string;
    timestamp: any;
}

export interface Stats {
    totalStudents: number;
    totalCourses: number;
    averageCompletion: number;
    activeStudents: number;
}
