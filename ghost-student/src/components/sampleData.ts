import { StudentRecord } from "@/types";

export const SAMPLE_STUDENTS: StudentRecord[] = [
  {
    name: "Alex",
    student_email: "alex@school.edu",
    missed_assignments: 3,
    quiz_average: 58,
    activity_trend: "down",
    message: "I keep trying but I still don't understand fractions.",
    teacher_note: "seems quieter than before",
  },
  {
    name: "Maya",
    student_email: "maya@school.edu",
    missed_assignments: 0,
    quiz_average: 91,
    activity_trend: "stable",
    message: "Everything is going fine so far.",
    teacher_note: "participates well",
  },
  {
    name: "Jordan",
    student_email: "jordan@school.edu",
    missed_assignments: 2,
    quiz_average: 65,
    activity_trend: "down",
    message: "I am confused about loops and I feel behind.",
    teacher_note: "missed last lab",
  },
  {
    name: "Sam",
    student_email: "sam@school.edu",
    missed_assignments: 1,
    quiz_average: 78,
    activity_trend: "slightly_down",
    message: "The class is okay, but I got stuck on the last assignment.",
    teacher_note: "late submission once",
  },
];

export const SAMPLE_CSV = `name,student_email,missed_assignments,quiz_average,activity_trend,message,teacher_note
Alex,alex@school.edu,3,58,down,"I keep trying but I still don't understand fractions.","seems quieter than before"
Maya,maya@school.edu,0,91,stable,"Everything is going fine so far.","participates well"
Jordan,jordan@school.edu,2,65,down,"I am confused about loops and I feel behind.","missed last lab"
Sam,sam@school.edu,1,78,slightly_down,"The class is okay, but I got stuck on the last assignment.","late submission once"`;
