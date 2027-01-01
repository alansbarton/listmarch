/** Every problem the rules engine can report. The UI relies on these, so never change what one means. */
export type IssueCode =
  | "UNKNOWN_UNIT"
  | "UNKNOWN_OPTION"
  | "POINTS_LIMIT_EXCEEDED"
  | "TOO_MANY_COPIES"
  /** Something is still missing. This is normal in an unfinished list, so show it more gently. */
  | "ARMY_LIMIT_NOT_MET"
  | "ARMY_LIMIT_EXCEEDED";

/** Something wrong with a list. */
export type Issue = {
  /** An "error" means the list is not legal. */
  severity: "error";
  code: IssueCode;
  /** Says what is wrong and how to fix it. Safe to show to users. */
  message: string;
  /** The units to highlight. Empty when the problem is not about particular units. */
  entryIds: string[];
};
