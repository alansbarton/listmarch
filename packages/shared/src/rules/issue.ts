/** Every problem the rules engine can report. The UI relies on these, so never change what one means. */
export type IssueCode = "UNKNOWN_UNIT" | "UNKNOWN_OPTION";

/** Something wrong with a list. */
export type Issue = {
  /** An "error" means the list is not legal. */
  severity: "error";
  code: IssueCode;
  /** Says what is wrong and how to fix it. Safe to show to users. */
  message: string;
  /** The units to highlight. */
  entryIds: string[];
};
