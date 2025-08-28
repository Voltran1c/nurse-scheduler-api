import { v4 as uuid } from "uuid";

const leaveRequests = [];

export const LeaveRequestsStore = {
  getAll: () => leaveRequests,
  findById: (id) => leaveRequests.find((l) => l.id === id),
  create: ({ shift_assignment_id, reason }) => {
    const item = {
      id: uuid(),
      shift_assignment_id,
      reason,
      status: "pending",
      approved_by: null,
    };
    leaveRequests.push(item);
    return item;
  },
  setStatus: ({ id, status, approved_by }) => {
    const item = leaveRequests.find((l) => l.id === id);
    if (!item) return null;
    item.status = status;
    item.approved_by = approved_by || null;
    return item;
  },
};
