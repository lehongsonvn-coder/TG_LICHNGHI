/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Employee, DayOffRegistration, WeekPeriod } from "./types";
import { getWeekPeriods, formatDateDM } from "./utils";
import { EmployeeSelector } from "./components/EmployeeSelector";
import { CalendarView } from "./components/CalendarView";
import { StatsPanel } from "./components/StatsPanel";
import { CalendarRange, Info, RefreshCw, Save, Sparkles, Star } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const DEFAULT_EMPLOYEES: Employee[] = [
  { id: "emp-1", name: "Nguyễn Văn Hùng", role: "Bán hàng / Sales" },
  { id: "emp-2", name: "Trần Thị Mai", role: "Thu ngân / Cashier" },
  { id: "emp-3", name: "Lê Hoàng Nam", role: "Pha chế / Barista" },
  { id: "emp-4", name: "Phạm Minh Đức", role: "Phục vụ / Waiter" },
  { id: "emp-5", name: "Vũ Thảo Nguyên", role: "Bán hàng / Sales" },
  { id: "emp-6", name: "Đỗ Gia Bảo", role: "Kỹ thuật / Technical" },
];

export default function App() {
  const weekPeriods = getWeekPeriods();
  
  // States
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [registrations, setRegistrations] = useState<DayOffRegistration[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [activeWeekId, setActiveWeekId] = useState<string>(weekPeriods[0].id);
  const [notification, setNotification] = useState<{ message: string; type: "success" | "info" } | null>(null);

  // Load initial data
  useEffect(() => {
    const cachedEmployees = localStorage.getItem("off_app_employees");
    const cachedRegs = localStorage.getItem("off_app_registrations");

    if (cachedEmployees) {
      setEmployees(JSON.parse(cachedEmployees));
    } else {
      setEmployees(DEFAULT_EMPLOYEES);
      localStorage.setItem("off_app_employees", JSON.stringify(DEFAULT_EMPLOYEES));
    }

    if (cachedRegs) {
      setRegistrations(JSON.parse(cachedRegs));
    } else {
      // Seed some dummy records for the current week to show visual stats initially
      const thisWeekId = weekPeriods[0].id;
      const initialRegs: DayOffRegistration[] = [
        { employeeId: "emp-1", weekId: thisWeekId, dayOfWeek: 1 }, // Hùng nghỉ Thứ Hai
        { employeeId: "emp-2", weekId: thisWeekId, dayOfWeek: 2 }, // Mai nghỉ Thứ Ba
        { employeeId: "emp-3", weekId: thisWeekId, dayOfWeek: 7 }, // Nam nghỉ Chủ Nhật
        { employeeId: "emp-5", weekId: thisWeekId, dayOfWeek: 7 }, // Nguyên nghỉ Chủ Nhật
      ];
      setRegistrations(initialRegs);
      localStorage.setItem("off_app_registrations", JSON.stringify(initialRegs));
    }
  }, []);

  // Save updates
  useEffect(() => {
    if (employees.length > 0) {
      localStorage.setItem("off_app_employees", JSON.stringify(employees));
    }
  }, [employees]);

  useEffect(() => {
    if (registrations.length >= 0) {
      localStorage.setItem("off_app_registrations", JSON.stringify(registrations));
    }
  }, [registrations]);

  // Show auto-dismiss notification
  const showNotification = (message: string, type: "success" | "info" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // Add Employee Handler
  const handleAddEmployee = (name: string, role: string) => {
    const newEmp: Employee = {
      id: `emp-${Date.now()}`,
      name,
      role,
    };
    setEmployees((prev) => [...prev, newEmp]);
    showNotification(`Đã thêm nhân viên ${name} thành công`);
  };

  // Register / Cancel Day Off
  const handleToggleDayOff = (employeeId: string, weekId: string, dayOfWeek: number) => {
    const empName = employees.find((e) => e.id === employeeId)?.name || "Nhân viên";
    
    setRegistrations((prev) => {
      const existingIdx = prev.findIndex(
        (reg) => reg.employeeId === employeeId && reg.weekId === weekId
      );

      if (existingIdx > -1) {
        // Nếu chọn đúng ngày đã nghỉ -> Hủy nghỉ
        if (prev[existingIdx].dayOfWeek === dayOfWeek) {
          showNotification(`Đã hủy lịch nghỉ của ${empName} trong tuần này`, "info");
          return prev.filter((_, idx) => idx !== existingIdx);
        } else {
          // Nếu chọn ngày khác -> Đổi ngày nghỉ (Tự động cập nhật để đảm bảo tối đa 1 ngày/tuần)
          showNotification(`Đã đổi ngày nghỉ của ${empName} thành công`);
          const updated = [...prev];
          updated[existingIdx] = { ...updated[existingIdx], dayOfWeek: dayOfWeek as any };
          return updated;
        }
      } else {
        // Đăng ký mới
        showNotification(`Đã đăng ký ngày nghỉ thành công cho ${empName}`);
        return [...prev, { employeeId, weekId, dayOfWeek: dayOfWeek as any }];
      }
    });
  };

  const handleResetData = () => {
    if (window.confirm("Bạn có chắc chắn muốn đặt lại dữ liệu đăng ký ngày nghỉ về mặc định?")) {
      localStorage.removeItem("off_app_employees");
      localStorage.removeItem("off_app_registrations");
      setEmployees(DEFAULT_EMPLOYEES);
      
      const thisWeekId = weekPeriods[0].id;
      const initialRegs: DayOffRegistration[] = [
        { employeeId: "emp-1", weekId: thisWeekId, dayOfWeek: 1 },
        { employeeId: "emp-2", weekId: thisWeekId, dayOfWeek: 2 },
        { employeeId: "emp-3", weekId: thisWeekId, dayOfWeek: 7 },
        { employeeId: "emp-5", weekId: thisWeekId, dayOfWeek: 7 },
      ];
      setRegistrations(initialRegs);
      setSelectedEmployeeId(null);
      showNotification("Đã khôi phục dữ liệu mặc định hệ thống", "info");
    }
  };

  const activeWeek = weekPeriods.find((w) => w.id === activeWeekId) || weekPeriods[0];

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 pb-16 font-sans">
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl shadow-xl border text-sm font-medium flex items-center gap-2.5 transition-all ${
              notification.type === "success"
                ? "bg-emerald-900 text-emerald-50 border-emerald-800"
                : "bg-slate-900 text-slate-50 border-slate-800"
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header chính */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-10 shadow-sm/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-600 rounded-2xl text-white shadow-md shadow-emerald-600/10">
              <CalendarRange className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                Đăng ký ngày nghỉ tuần
                <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-100">
                  Phù hợp cho Cửa hàng & Nhóm
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Mỗi nhân viên chủ động tự đăng ký 01 ngày nghỉ cố định trong tuần làm việc.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Save className="w-3.5 h-3.5" /> Tự động lưu
            </span>
            <button
              onClick={handleResetData}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
              title="Đặt lại dữ liệu mặc định"
              id="btn-reset-app-data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Nội dung chính */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Banner hướng dẫn nhanh */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-emerald-100 rounded-3xl p-6 sm:p-8 shadow-lg relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-48 h-48 bg-white/5 rounded-full blur-2xl" />
          <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl" />
          
          <div className="max-w-3xl relative z-10 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white px-2.5 py-1 rounded-full border border-white/10">
              Quy trình tự chọn ngày nghỉ
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Lập lịch nghỉ linh hoạt, tối ưu nhân sự vận hành
            </h2>
            <p className="text-xs sm:text-sm text-emerald-200/90 leading-relaxed">
              Hệ thống này giúp toàn bộ nhân viên chủ động đăng ký ngày nghỉ của mình. Nhân viên có thể linh hoạt chuyển đổi ngày nghỉ hoặc cập nhật trực tiếp tại chỗ. Hệ thống tự động tính toán tổng số nhân viên làm việc để đảm bảo hoạt động kinh doanh không bị gián đoạn.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-white/90">
              <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>Mỗi nhân viên nghỉ tối đa 1 ngày/tuần</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                <Info className="w-3.5 h-3.5 text-sky-300" />
                <span>Hỗ trợ đăng ký cả tuần hiện tại & tuần tiếp theo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bộ lọc tuần và hiển thị */}
        <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-700">Chọn tuần đăng ký:</span>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl" id="week-selector-tabs">
            {weekPeriods.map((week) => {
              const isActive = activeWeekId === week.id;
              return (
                <button
                  key={week.id}
                  onClick={() => {
                    setActiveWeekId(week.id);
                    showNotification(`Đã chuyển sang xem lịch nghỉ ${week.label}`);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all relative ${
                    isActive
                      ? "bg-white text-emerald-800 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                  id={`week-tab-${week.id}`}
                >
                  {week.label}
                  <span className="block text-[9px] font-normal opacity-85 mt-0.5">
                    ({formatDateDM(week.startDate)} - {formatDateDM(week.endDate)})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Khối 1: Chọn nhân viên đăng ký */}
        <EmployeeSelector
          employees={employees}
          selectedEmployeeId={selectedEmployeeId}
          onSelectEmployee={(id) => {
            setSelectedEmployeeId(id === selectedEmployeeId ? null : id);
            const empName = employees.find((e) => e.id === id)?.name;
            if (id !== selectedEmployeeId) {
              showNotification(`Bắt đầu đăng ký ngày nghỉ cho ${empName}`, "info");
            }
          }}
          onAddEmployee={handleAddEmployee}
        />

        {/* Khối 2: Lịch 7 cột phân phối */}
        <CalendarView
          activeWeek={activeWeek}
          employees={employees}
          registrations={registrations}
          selectedEmployeeId={selectedEmployeeId}
          onToggleDayOff={handleToggleDayOff}
        />

        {/* Khối 3: Phân tích và thống kê độ phủ */}
        <StatsPanel
          activeWeek={activeWeek}
          employees={employees}
          registrations={registrations}
        />

      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 text-center border-t border-slate-100 pt-8 text-xs text-slate-400">
        <p>© 2026 Đăng ký ngày nghỉ - Hệ thống tự phục vụ nội bộ tiện dụng</p>
        <p className="mt-1">Dữ liệu được lưu trữ trực tiếp và an toàn trên trình duyệt của bạn</p>
      </footer>
    </div>
  );
}

