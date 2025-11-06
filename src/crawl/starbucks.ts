process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

import { getCafeById } from "../lib/cafe-mapper.js";
import type { MenuType, NutritionType } from "../lib/custom-type.js";
import { cleanText, saveMenusToFile, sleep } from "../lib/utils.js";

const BASE_URL = "https://www.starbucks.co.kr/upload/json/menu";

export async function starbucks() {
  const cafe = getCafeById("starbucks");
  const menus: MenuType[] = [];

  for (const category of cafe.category) {
    for (const sub of category.sub) {
      console.log("크롤링 드가자...", cafe.title, category.name, sub.name);

      const url = new URL(BASE_URL + `/${sub.code}`);
      const res = await fetch(url);
      const { list }: { list: any[] } = await res.json();

      list.forEach((item) => {
        const nutrition: NutritionType = {
          fat: null,
          saturatedFat: cleanText(item.sat_FAT),
          sugar: cleanText(item.sugars),
          sodium: cleanText(item.sodium),
          protein: cleanText(item.protein),
          caffein: cleanText(item.caffeine),
          calories: cleanText(item.kcal),
          carbs: cleanText(item.chabo),
        };

        menus.push({
          cafeId: "starbucks",
          category: category.id,
          sub: sub.id,
          title: cleanText(item.product_NM),
          titleEng: null,
          description: cleanText(item.content),
          allergy: cleanText(item.allergy),
          nutrition: nutrition,
          volume: category.id === "beverage" ? "Tall 사이즈 기준" : null,
        });
      });

      console.log("미쳐버렸구나...");
      await sleep(5000);
    }
  }

  await saveMenusToFile(cafe.id, menus);
  console.log(menus.length);
}
