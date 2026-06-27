export interface Employee {
  id: string;
  name: string;
  role: string;
}

export type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1: Thứ Hai, ..., 7: Chủ Nhật

export interface DayOffRegistration {
  employeeId: string;
  weekId: string; // e.g., "2026-W26"
  dayOfWeek: DayOfWeek;
}

export interface WeekPeriod {
  id: string; // "2026-W26"
  label: string; // "Tuần này" / "Tuần tới"
  startDate: Date;
  endDate: Date;
}
