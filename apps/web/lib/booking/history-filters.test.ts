import { describe, expect, it } from "vitest";
import { ALL_HOSTS, filterHistory, historyHosts } from "./history-filters";

const rows = [
  { id: "1", status: "confirmed", host: "Shad" },
  { id: "2", status: "cancelled", host: "Rita" },
  { id: "3", status: "rejected", host: "Shad" },
  { id: "4", status: "no_show", host: "Daniel" },
  { id: "5", status: "confirmed" },
];
const ids = (r: { id: string }[]) => r.map((b) => b.id);

describe("filterHistory", () => {
  it("returns everything for all statuses and all hosts", () => {
    expect(ids(filterHistory(rows, "all"))).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("groups cancelled and rejected under cancelled", () => {
    expect(ids(filterHistory(rows, "cancelled"))).toEqual(["2", "3"]);
  });

  it("narrows to one host, combined with a status", () => {
    expect(ids(filterHistory(rows, "all", "Shad"))).toEqual(["1", "3"]);
    expect(ids(filterHistory(rows, "cancelled", "Shad"))).toEqual(["3"]);
    expect(ids(filterHistory(rows, "confirmed", ALL_HOSTS))).toEqual(["1", "5"]);
  });

  it("treats an unknown status key as all", () => {
    expect(ids(filterHistory(rows, "nope"))).toHaveLength(5);
  });
});

describe("historyHosts", () => {
  it("lists distinct hosts by name and skips rows without one", () => {
    expect(historyHosts(rows)).toEqual(["Daniel", "Rita", "Shad"]);
  });
});
