import fs from "fs/promises";

export async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function saveMenusToFile(id: string, menus: any[]) {
  const json = JSON.stringify(menus, null, 2); // 보기 좋게 정렬
  await fs.writeFile(`${id}.json`, json, "utf-8");
  console.log("메뉴를 파일로 저장했습니다. 파일로 저장되었습니다.");
}

export function cleanText(v?: string | null) {
  return v ? v.replace(/\s+/g, " ").trim() : null;
}

export function toNull(v?: string | null) {
  const t = cleanText(v);
  return t && t.length > 0 ? t : null;
}
