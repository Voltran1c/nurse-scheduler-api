import { v4 as uuid } from "uuid";

const shiftAssignments = [];

export const ShiftAssignmentsStore = {
  getAll: () => shiftAssignments,
  findById: (id) => shiftAssignments.find((a) => a.id === id),
  create: ({ user_id, shift_id }) => {
    const assignment = { id: uuid(), user_id, shift_id };
    shiftAssignments.push(assignment);
    return assignment;
  },
};
