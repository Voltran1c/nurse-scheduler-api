import { v4 as uuid } from "uuid";

const shifts = [
  { id: uuid(), date: "2025-09-01", start_time: "08:00", end_time: "16:00" },
  { id: uuid(), date: "2025-09-01", start_time: "16:00", end_time: "00:00" },
];

export const ShiftsStore = {
  getAll: () => shifts,
  findById: (id) => shifts.find((s) => s.id === id),
  create: ({ date, start_time, end_time }) => {
    const shift = { id: uuid(), date, start_time, end_time };
    shifts.push(shift);
    return shift;
  },
};
