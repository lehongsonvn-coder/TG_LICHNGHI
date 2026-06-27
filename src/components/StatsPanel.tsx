import React from "react";
import { Employee, DayOffRegistration, DayOfWeek, WeekPeriod } from "../types";
import { DAY_LABELS } from "../utils";
import { BarChart3, Users, CalendarDays, HeartHandshake, Lightbulb, AlertCircle, Sparkles } from "lucide-react";

interface StatsPanelProps {
  activeWeek: WeekPeriod;
  employees: Employee[];
  registrations: DayOffRegistration[];
}

export const StatsPanel: React.FC<StatsPanelProps> = ({
  activeWeek,
  employees,
  registrations,
}) => {
  const totalEmployees = employees.length;
  const weekRegs = registrations.filter((reg) => reg.weekId === activeWeek.id);
  const totalOffCount = weekRegs.length;
  const totalWorkingRatio = totalEmployees > 0 ? ((totalEmployees - totalOffCount / 7) / totalEmployees) * 100 : 0;

  // Tính số lượng nghỉ cho từng Thứ
  const getOffCountForDay = (day: DayOfWeek) => {
    return weekRegs.filter((reg) => reg.dayOfWeek === day).length;
  };

  // Tìm ngày có nhiều người nghỉ nhất
  let maxOffCount = 0;
  let maxOffDays: DayOfWeek[] = [];
  
  for (let i = 1; i <= 7; i++) {
    const count = getOffCountForDay(i as DayOfWeek);
    if (count > maxOffCount) {
      maxOffCount = count;
      maxOffDays = [i as DayOfWeek];
    } else if (count === maxOffCount && count > 0) {
      maxOffDays.push(i as DayOfWeek);
    }
  }

  // Tìm ngày không có ai nghỉ (độ phủ 100%)
  const zeroOffDays: DayOfWeek[] = [];
  for (let i = 1; i <= 7; i++) {
    if (getOffCountForDay(i as DayOfWeek) === 0) {
      zeroOffDays.push(i as DayOfWeek);
    }
  }

  // Khuyến nghị vận hành thông minh
  const generateInsights = () => {
    const insights: { type: "warning" | "success" | "tip"; text: string }[] = [];

    if (totalEmployees === 0) {
      return [{ type: "tip" as const, text: "Bắt đầu bằng cách thêm nhân viên vào nhóm ở trên!" }];
    }

    // 1. Cảnh báo quá nhiều người nghỉ cùng ngày
    if (maxOffCount > 0) {
      const maxRatio = maxOffCount / totalEmployees;
      if (maxRatio > 0.4) {
        const daysStr = maxOffDays.map((d) => DAY_LABELS[d].full).join(", ");
        insights.push({
          type: "warning",
          text: `Cảnh báo: Lực lượng mỏng vào ${daysStr} (${maxOffCount} người nghỉ cùng lúc). Hãy thương lượng để chuyển bớt lịch nghỉ sang ngày khác.`,
        });
      }
    }

    // 2. Ngày phủ tối đa
    if (zeroOffDays.length > 0) {
      const daysStr = zeroOffDays.map((d) => DAY_LABELS[d].full).join(", ");
      insights.push({
        type: "success",
        text: `Độ phủ tối đa (100% đi làm) vào: ${daysStr}. Đây là các ngày vận hành mạnh mẽ nhất tuần!`,
      });
    }

    // 3. Tiến độ đăng ký nghỉ
    const pendingCount = totalEmployees - totalOffCount;
    if (pendingCount > 0) {
      insights.push({
        type: "tip",
        text: `Hiện tại còn ${pendingCount} nhân viên chưa đăng ký lịch nghỉ tuần này. Hãy nhắc nhở họ đăng ký sớm nhé.`,
      });
    } else {
      insights.push({
        type: "success",
        text: "Tuyệt vời! Tất cả nhân viên đã đăng ký đầy đủ lịch nghỉ trong tuần.",
      });
    }

    // 4. Khuyến nghị chung
    if (insights.length < 3) {
      insights.push({
        type: "tip",
        text: "Mẹo: Khuyến khích nhân viên nghỉ rải rác vào các ngày giữa tuần (Thứ 3 - Thứ 5) để giữ lực lượng phục vụ vào cuối tuần đông nhất.",
      });
    }

    return insights;
  };

  const insights = generateInsights();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="stats-panel-container">
      {/* Cột 1: Tóm tắt thông số */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-slate-400" />
            Thông số nhân lực
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2.5">
              <span className="text-sm text-slate-500 font-medium">Tổng số nhân sự:</span>
              <span className="text-lg font-bold text-slate-800">{totalEmployees} người</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-50 pb-2.5">
              <span className="text-sm text-slate-500 font-medium">Đã đăng ký nghỉ:</span>
              <span className="text-lg font-bold text-emerald-600">{totalOffCount} người</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500 font-medium">Độ phủ làm việc bình quân:</span>
              <span className="text-lg font-bold text-blue-600">{totalWorkingRatio.toFixed(0)}%</span>
            </div>
          </div>
        </div>

        {/* Trạng thái tổng quát */}
        <div className="mt-5 p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
          <CalendarDays className="w-5 h-5 text-emerald-600 shrink-0" />
          <p className="text-[11px] text-slate-500 leading-normal">
            Hệ thống tự động điều chỉnh và hiển thị số lượng nhân lực làm việc thực tế cho từng ngày.
          </p>
        </div>
      </div>

      {/* Cột 2: Phân bố lịch nghỉ */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <BarChart3 className="w-4 h-4 text-slate-400" />
          Phân bố ngày nghỉ trong tuần
        </h3>
        <div className="space-y-2.5">
          {(Array.from({ length: 7 })).map((_, idx) => {
            const day = (idx + 1) as DayOfWeek;
            const count = getOffCountForDay(day);
            const percentage = totalEmployees > 0 ? (count / totalEmployees) * 100 : 0;
            const label = DAY_LABELS[day].full;

            return (
              <div key={day} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700">{label}</span>
                  <span className="text-slate-500 font-medium">{count} người nghỉ</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      percentage > 40
                        ? "bg-rose-500"
                        : percentage > 20
                        ? "bg-amber-500"
                        : percentage > 0
                        ? "bg-emerald-500"
                        : "bg-slate-200"
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cột 3: Khuyến nghị vận hành & AI Advisor */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4 text-slate-400" />
            Khuyến nghị phối hợp lịch
          </h3>
          <div className="space-y-3">
            {insights.map((insight, index) => {
              let icon = <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />;
              let borderClass = "border-amber-100 bg-amber-50/30 text-amber-900";
              
              if (insight.type === "warning") {
                icon = <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />;
                borderClass = "border-rose-100 bg-rose-50/40 text-rose-900";
              } else if (insight.type === "success") {
                icon = <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />;
                borderClass = "border-emerald-100 bg-emerald-50/30 text-emerald-900";
              }

              return (
                <div
                  key={index}
                  className={`p-3 rounded-xl border text-xs leading-normal flex gap-2.5 ${borderClass}`}
                >
                  {icon}
                  <span>{insight.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-400 font-medium">
          <span>Trợ lý điều phối nhân sự</span>
          <span className="text-emerald-600">Hoạt động tốt ●</span>
        </div>
      </div>
    </div>
  );
};
