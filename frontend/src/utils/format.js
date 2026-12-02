const UPPER = new Set(["IT", "HR", "UI", "UX"]);

// SOFTWARE_ENGINEER -> "Software Engineer", UI_UX_DESIGNER -> "UI UX Designer"
export const toLabel = (value) =>
  value
    .split("_")
    .map((w) =>
      UPPER.has(w) ? w : w === "AND" ? "and" : w.charAt(0) + w.slice(1).toLowerCase()
    )
    .join(" ");

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const formatSalary = (n) => money.format(n);