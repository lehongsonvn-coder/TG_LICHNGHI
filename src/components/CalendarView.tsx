import React from "react";
import { Employee, DayOffRegistration, DayOfWeek, WeekPeriod } from "../types";
import { DAY_LABELS, getDatesOfWeek, formatDateDM } from "../utils";
import { Calendar, UserMinus, AlertTriangle, CheckCircle, ShieldAlert, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface CalendarViewProps {
  activeWeek: WeekPeriod;
  employees: Employee[];
  registrations: DayOffRegistration[];
  selectedEmployeeId: string | null;
  onToggleDayOff: (employeeId: string, weekId: string, dayOfWeek: DayOfWeek) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  activeWeek,
  employees,
  registrations,
  selectedEmployeeId,
  onToggleDayOff,
}) => {
  const datesOfWeek = getDatesOfWeek(activeWeek.startDate);
  const totalEmployees = employees.length;

  // Lọc đăng ký của tuần đang chọn
  const weekRegistrations = registrations.filter((reg) => reg.weekId === activeWeek.id);

  // Tìm ngày nghỉ đã đăng ký của nhân viên đang được chọn trong tuần này
  const selectedEmployeeReg = weekRegistrations.find(
    (reg) => reg.employeeId === selectedEmployeeId
  );

  // Lấy danh sách nhân viên nghỉ vào một Thứ cụ thể
  const getOffEmployeesForDay = (day: DayOfWeek) => {
    const regIds = weekRegistrations
      .filter((reg) => reg.dayOfWeek === day)
      .map((reg) => reg.employeeId);
    return employees.filter((emp) => regIds.includes(emp.id));
  };

  // Tính toán tình trạng nhân sự của một Thứ
  const getDayCoverageStatus = (day: DayOfWeek) => {
    const offCount = getOffEmployeesForDay(day).length;
    const workingCount = totalEmployees - offCount;

    if (totalEmployees === 0) return { label: "Không có nhân sự", color: "text-slate-400 bg-slate-50 border-slate-200", level: "info" };

    const workingRatio = workingCount / totalEmployees;

    if (workingRatio <= 0.4) {
      return {
        label: "Thiếu người nghiêm trọng!",
        color: "text-rose-700 bg-rose-50 border-rose-100",
        level: "danger",
        workingCount,
      };
    } else if (workingRatio <= 0.65) {
      return {
        label: "Lực lượng mỏng",
        color: "text-amber-700 bg-amber-50 border-amber-100",
        level: "warning",
        workingCount,
      };
    } else {
      return {
        label: "Độ phủ tốt",
        color: "text-emerald-700 bg-emerald-50 border-emerald-100",
        level: "safe",
        workingCount,
      };
    }
  };

  const selectedEmp = employees.find((e) => e.id === selectedEmployeeId);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6" id="calendar-view-container">
      {/* Tiêu đề & Thông báo trạng thái người dùng */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-slate-50 pb-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            Lịch đăng ký & Phân bổ nhân sự ({activeWeek.label})
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Thời gian: <span className="font-medium text-slate-700">Từ {formatDateDM(activeWeek.startDate)} đến {formatDateDM(activeWeek.endDate)}</span>
          </p>
        </div>

        {/* Thông tin nhân viên đang chọn đăng ký */}
        <div className="flex items-center">
          {selectedEmp ? (
            <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl px-4 py-2.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                {selectedEmp.name.split(" ").pop()?.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Bạn đang đăng ký cho:</p>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800">{selectedEmp.name}</span>
                  <span className="text-[10px] px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded font-medium">
                    {selectedEmp.role.split(" / ")[0]}
                  </span>
                </div>
              </div>
              {selectedEmployeeReg ? (
                <div className="border-l border-emerald-100 pl-3 ml-1">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Lịch nghỉ</p>
                  <p className="text-sm font-bold text-emerald-700">
                    {DAY_LABELS[selectedEmployeeReg.dayOfWeek].full}
                  </p>
                </div>
              ) : (
                <div className="border-l border-emerald-100 pl-3 ml-1">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Lịch nghỉ</p>
                  <p className="text-xs font-semibold text-rose-500 flex items-center gap-0.5">
                    <AlertTriangle className="w-3 h-3" /> Chưa chọn
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-100 text-amber-800 rounded-xl px-4 py-3 text-xs font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Vui lòng chọn nhân viên ở danh sách trên để thực hiện đăng ký ngày nghỉ.</span>
            </div>
          )}
        </div>
      </div>

      {selectedEmp && !selectedEmployeeReg && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50/40 border border-dashed border-emerald-200 text-emerald-800 rounded-xl p-3.5 mb-6 text-xs flex items-center gap-2.5 shadow-sm"
        >
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            <strong>Mẹo nhanh:</strong> Nhấp vào nút <strong>"Đăng ký nghỉ"</strong> ở dưới bất kỳ ngày nào trong tuần để chọn ngày nghỉ của bạn. Mỗi nhân viên được nghỉ tối đa 1 ngày/tuần.
          </span>
        </motion.div>
      )}

      {selectedEmp && selectedEmployeeReg && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-sky-50/50 border border-dashed border-sky-200 text-sky-800 rounded-xl p-3.5 mb-6 text-xs flex items-center gap-2.5 shadow-sm"
        >
          <Sparkles className="w-4 h-4 text-sky-600 shrink-0" />
          <span>
            Bạn đã đăng ký nghỉ vào <strong>{DAY_LABELS[selectedEmployeeReg.dayOfWeek].full}</strong>. Bạn có thể nhấn <strong>"Đổi ngày"</strong> ở cột khác để tự động chuyển ngày nghỉ của mình một cách nhanh chóng!
          </span>
        </motion.div>
      )}

      {/* Grid lịch 7 cột */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4" id="calendar-week-grid">
        {datesOfWeek.map(({ dayOfWeek, date }) => {
          const dayLabel = DAY_LABELS[dayOfWeek];
          const isToday = new Date().toDateString() === date.toDateString();
          const offStaff = getOffEmployeesForDay(dayOfWeek);
          const status = getDayCoverageStatus(dayOfWeek);
          
          const isSelectedEmployeeOffThisDay = selectedEmployeeReg?.dayOfWeek === dayOfWeek;
          const isSelectedEmployeeOffOtherDay = selectedEmployeeReg && selectedEmployeeReg.dayOfWeek !== dayOfWeek;

          return (
            <div
              key={dayOfWeek}
              className={`flex flex-col h-full min-h-[320px] rounded-2xl border transition-all relative ${
                isSelectedEmployeeOffThisDay
                  ? "bg-emerald-50/20 border-emerald-300 shadow-md ring-1 ring-emerald-300/30"
                  : isToday
                  ? "bg-slate-50/30 border-slate-300 shadow-sm"
                  : "bg-slate-50/10 border-slate-100 hover:border-slate-200 hover:shadow-sm"
              }`}
              id={`calendar-column-${dayOfWeek}`}
            >
              {/* Header ngày */}
              <div
                className={`p-3 text-center border-b rounded-t-2xl transition-colors ${
                  isSelectedEmployeeOffThisDay
                    ? "bg-emerald-50 border-emerald-200"
                    : isToday
                    ? "bg-slate-200/50 border-slate-300"
                    : "bg-slate-50/80 border-slate-100"
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span className={`font-bold text-sm ${isSelectedEmployeeOffThisDay ? "text-emerald-800" : "text-slate-800"}`}>
                    {dayLabel.full}
                  </span>
                  {isToday && (
                    <span className="text-[9px] bg-slate-900 text-white px-1.5 py-0.2 rounded-full font-semibold uppercase tracking-wider">
                      Hôm nay
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400 font-medium">{formatDateDM(date)}</span>
              </div>

              {/* Tình hình nhân sự (Độ phủ) */}
              <div className={`m-2.5 p-2 rounded-lg border text-center text-[10px] font-semibold ${status.color}`}>
                <div className="flex items-center justify-center gap-1">
                  {status.level === "danger" && <ShieldAlert className="w-3 h-3 shrink-0" />}
                  {status.level === "warning" && <AlertTriangle className="w-3 h-3 shrink-0" />}
                  {status.level === "safe" && <CheckCircle className="w-3 h-3 shrink-0" />}
                  <span>{status.label}</span>
                </div>
                {status.workingCount !== undefined && (
                  <p className="text-[9px] opacity-80 mt-0.5">
                    Làm việc: {status.workingCount}/{totalEmployees} nhân viên
                  </p>
                )}
              </div>

              {/* Danh sách nhân viên nghỉ */}
              <div className="flex-1 p-2.5 space-y-1.5 overflow-y-auto max-h-[160px]">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 pb-1">
                  Nhân viên nghỉ ({offStaff.length}):
                </p>
                {offStaff.map((emp) => {
                  const isCurrent = emp.id === selectedEmployeeId;
                  return (
                    <div
                      key={emp.id}
                      className={`p-2 rounded-lg border flex items-center gap-1.5 shadow-sm text-xs transition-all ${
                        isCurrent
                          ? "bg-emerald-600 text-white border-emerald-600 font-semibold scale-[1.02]"
                          : "bg-white text-slate-700 border-slate-100 hover:border-slate-200"
                      }`}
                    >
                      <UserMinus className={`w-3.5 h-3.5 shrink-0 ${isCurrent ? "text-emerald-100" : "text-slate-400"}`} />
                      <div className="truncate">
                        <p className="truncate leading-tight font-medium" title={emp.name}>{emp.name}</p>
                        <p className={`text-[9px] truncate ${isCurrent ? "text-emerald-100/90" : "text-slate-400"}`}>
                          {emp.role.split(" / ")[0]}
                        </p>
                      </div>
                    </div>
                  );
                })}

                {offStaff.length === 0 && (
                  <div className="text-center py-6 text-[11px] text-slate-300 italic">
                    Không có ai nghỉ
                  </div>
                )}
              </div>

              {/* Nút đăng ký cho nhân viên đang chọn */}
              {selectedEmployeeId && (
                <div className="p-2.5 border-t border-slate-50 mt-auto">
                  {isSelectedEmployeeOffThisDay ? (
                    <button
                      onClick={() => onToggleDayOff(selectedEmployeeId, activeWeek.id, dayOfWeek)}
                      className="w-full py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 hover:border-rose-300 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1"
                    >
                      Hủy nghỉ ngày này
                    </button>
                  ) : isSelectedEmployeeOffOtherDay ? (
                    <button
                      onClick={() => onToggleDayOff(selectedEmployeeId, activeWeek.id, dayOfWeek)}
                      className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold transition-all"
                    >
                      Đổi ngày nghỉ
                    </button>
                  ) : (
                    <button
                      onClick={() => onToggleDayOff(selectedEmployeeId, activeWeek.id, dayOfWeek)}
                      className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow rounded-xl text-xs font-semibold transition-all"
                    >
                      Đăng ký nghỉ
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
