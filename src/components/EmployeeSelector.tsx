import React, { useState } from "react";
import { Employee } from "../types";
import { User, Plus, Search, UserPlus, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface EmployeeSelectorProps {
  employees: Employee[];
  selectedEmployeeId: string | null;
  onSelectEmployee: (id: string) => void;
  onAddEmployee: (name: string, role: string) => void;
}

const ROLES = [
  "Bán hàng / Sales",
  "Thu ngân / Cashier",
  "Pha chế / Barista",
  "Phục vụ / Waiter",
  "Kỹ thuật / Technical",
  "Hành chính / Admin",
  "Bếp / Kitchen Staff"
];

export const EmployeeSelector: React.FC<EmployeeSelectorProps> = ({
  employees,
  selectedEmployeeId,
  onSelectEmployee,
  onAddEmployee,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState(ROLES[0]);
  const [error, setError] = useState("");

  const filteredEmployees = employees.filter((emp) =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setError("Vui lòng nhập tên nhân viên");
      return;
    }
    onAddEmployee(newName.trim(), newRole);
    setNewName("");
    setIsAdding(false);
    setError("");
  };

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6" id="employee-selector-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-600" />
            Nhân viên đăng ký
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Chọn một nhân viên bên dưới để thực hiện đăng ký ngày nghỉ
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className={`flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
            isAdding
              ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          }`}
          id="btn-toggle-add-employee"
        >
          {isAdding ? "Hủy" : <><Plus className="w-4 h-4" /> Thêm nhân viên</>}
        </button>
      </div>

      <AnimatePresence mode="popLayout">
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSubmit}
            className="mb-6 p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-4"
            id="add-employee-form"
          >
            <h3 className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
              <UserPlus className="w-4 h-4 text-emerald-600" />
              Thêm nhân viên mới vào danh sách
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Nguyễn Văn Hải"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    if (e.target.value) setError("");
                  }}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Vai trò / Bộ phận
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
              >
                Xác nhận thêm
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Ô tìm kiếm */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Tìm kiếm nhân viên hoặc vị trí..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm border border-slate-100 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white transition-all"
        />
      </div>

      {/* Grid nhân viên */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 max-h-[300px] overflow-y-auto pr-1">
        {filteredEmployees.map((emp) => {
          const isSelected = selectedEmployeeId === emp.id;
          return (
            <motion.div
              layout
              key={emp.id}
              onClick={() => onSelectEmployee(emp.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`p-3.5 rounded-xl border cursor-pointer flex flex-col justify-between transition-all relative ${
                isSelected
                  ? "bg-emerald-50/70 border-emerald-500 shadow-sm ring-1 ring-emerald-500/20"
                  : "bg-white border-slate-100 hover:border-slate-200 hover:shadow-sm"
              }`}
              id={`employee-card-${emp.id}`}
            >
              {isSelected && (
                <div className="absolute top-2.5 right-2.5 bg-emerald-600 text-white p-0.5 rounded-full">
                  <Check className="w-3 h-3" />
                </div>
              )}
              <div className="flex items-center gap-2.5 mb-2.5">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs shadow-inner ${
                    isSelected
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {getInitials(emp.name)}
                </div>
                <div className="overflow-hidden">
                  <h3 className="font-semibold text-slate-800 text-sm truncate" title={emp.name}>
                    {emp.name}
                  </h3>
                  <span className="text-[10px] text-slate-400 font-medium block truncate">
                    {emp.role.split(" / ")[0]}
                  </span>
                </div>
              </div>
              <div className="mt-auto pt-1">
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full block text-center ${
                    isSelected
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-50 text-slate-500"
                  }`}
                >
                  {isSelected ? "Đang chọn" : "Bấm chọn"}
                </span>
              </div>
            </motion.div>
          );
        })}

        {filteredEmployees.length === 0 && (
          <div className="col-span-full py-8 text-center text-slate-400 text-sm">
            Không tìm thấy nhân viên phù hợp
          </div>
        )}
      </div>
    </div>
  );
};
