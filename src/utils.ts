import { WeekPeriod, DayOfWeek } from "./types";

// Lấy ngày Thứ Hai của tuần chứa ngày d
export function getMondayOfDate(d: Date): Date {
  const date = new Date(d.getTime());
  const day = date.getDay();
  // day = 0 (Chủ Nhật), 1 (Thứ Hai), ..., 6 (Thứ Bảy)
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(date.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

// Lấy danh sách các tuần (Tuần này và Tuần tới)
export function getWeekPeriods(): WeekPeriod[] {
  const today = new Date();
  
  // Tuần này
  const thisMonday = getMondayOfDate(today);
  const thisSunday = new Date(thisMonday.getTime());
  thisSunday.setDate(thisMonday.getDate() + 6);
  thisSunday.setHours(23, 59, 59, 999);
  
  // Tuần tới
  const nextMonday = new Date(thisMonday.getTime());
  nextMonday.setDate(thisMonday.getDate() + 7);
  const nextSunday = new Date(nextMonday.getTime());
  nextSunday.setDate(nextMonday.getDate() + 6);
  nextSunday.setHours(23, 59, 59, 999);

  // Tạo ID tuần dạng YYYY-[WeekNo]
  const getWeekId = (monday: Date) => {
    const year = monday.getFullYear();
    // Tính số tuần đơn giản dựa trên ngày đầu năm
    const firstJan = new Date(year, 0, 1);
    const days = Math.floor((monday.getTime() - firstJan.getTime()) / (24 * 60 * 60 * 1000));
    const weekNo = Math.ceil((days + firstJan.getDay() + 1) / 7);
    return `${year}-W${String(weekNo).padStart(2, "0")}`;
  };

  return [
    {
      id: getWeekId(thisMonday),
      label: "Tuần này",
      startDate: thisMonday,
      endDate: thisSunday,
    },
    {
      id: getWeekId(nextMonday),
      label: "Tuần tới",
      startDate: nextMonday,
      endDate: nextSunday,
    }
  ];
}

// Nhãn hiển thị cho các Thứ
export const DAY_LABELS: Record<DayOfWeek, { full: string; short: string }> = {
  1: { full: "Thứ Hai", short: "T2" },
  2: { full: "Thứ Ba", short: "T3" },
  3: { full: "Thứ Tư", short: "T4" },
  4: { full: "Thứ Năm", short: "T5" },
  5: { full: "Thứ Sáu", short: "T6" },
  6: { full: "Thứ Bảy", short: "T7" },
  7: { full: "Chủ Nhật", short: "CN" },
};

// Định dạng ngày dạng DD/MM
export function formatDateDM(date: Date): string {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${d}/${m}`;
}

// Lấy danh sách ngày cụ thể trong tuần từ Thứ Hai đến Chủ Nhật
export function getDatesOfWeek(monday: Date): { dayOfWeek: DayOfWeek; date: Date }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday.getTime());
    date.setDate(monday.getDate() + i);
    return {
      dayOfWeek: (i + 1) as DayOfWeek,
      date,
    };
  });
}
