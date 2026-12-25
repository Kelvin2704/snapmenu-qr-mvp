export function slugifyVietnamese(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 64) || "menu-quan";
}

/**
 * Formats a Vietnamese phone number with masked middle digits by default:
 * e.g. "0907123000" -> "0907 ••• 000"
 */
export function maskPhone(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\s+/g, "");
  if (digits.length < 7) return digits;
  const start = digits.slice(0, 4);
  const end = digits.slice(-3);
  return `${start} ••• ${end}`;
}

export function formatPhoneReadable(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

export interface CategoryPalette {
  tintBg: string;
  tintText: string;
  activeBg: string;
  activeText: string;
  dot: string;
}

const CATEGORY_PALETTES: CategoryPalette[] = [
  {
    tintBg: "bg-[#C84B31]/10 dark:bg-[#E56B4E]/15",
    tintText: "text-[#A33821] dark:text-[#F4937B]",
    activeBg: "bg-[#C84B31] dark:bg-[#E56B4E]",
    activeText: "text-white dark:text-[#171311]",
    dot: "bg-[#C84B31] dark:bg-[#E56B4E]",
  },
  {
    tintBg: "bg-[#B45309]/10 dark:bg-[#F59E0B]/15",
    tintText: "text-[#92400E] dark:text-[#FCD34D]",
    activeBg: "bg-[#B45309] dark:bg-[#F59E0B]",
    activeText: "text-white dark:text-[#171311]",
    dot: "bg-[#B45309] dark:bg-[#F59E0B]",
  },
  {
    tintBg: "bg-[#2E6F40]/10 dark:bg-[#4ADE80]/15",
    tintText: "text-[#225430] dark:text-[#86EFAC]",
    activeBg: "bg-[#2E6F40] dark:bg-[#4ADE80]",
    activeText: "text-white dark:text-[#171311]",
    dot: "bg-[#2E6F40] dark:bg-[#4ADE80]",
  },
  {
    tintBg: "bg-[#9A3412]/10 dark:bg-[#FB923C]/15",
    tintText: "text-[#7C2D12] dark:text-[#FDBA74]",
    activeBg: "bg-[#9A3412] dark:bg-[#FB923C]",
    activeText: "text-white dark:text-[#171311]",
    dot: "bg-[#9A3412] dark:bg-[#FB923C]",
  },
];

export function getCategoryPalette(index: number): CategoryPalette {
  return CATEGORY_PALETTES[index % CATEGORY_PALETTES.length];
}
