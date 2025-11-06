process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

import * as cheerio from "cheerio";
import { getCafeById } from "../lib/cafe-mapper.js";
import { saveMenusToFile, sleep } from "../lib/utils.js";
import type { MenuType, NutritionType } from "../lib/custom-type.js";

const BASE_URL = "https://paikdabang.com/menu";

export async function paiksCoffee() {
  const cafe = getCafeById("paiks-coffee");
  const menus: MenuType[] = [];

  for (const category of cafe.category) {
    for (const sub of category.sub) {
      console.log("크롤링 드가자...", cafe.title, category.name, sub.name);

      const url = new URL(BASE_URL + `/${sub.code}`);
      const res = await fetch(url);
      const html = await res.text();

      const $ = cheerio.load(html);
      const list = $("div.menu_list > ul > li");

      list.each((_, el) => {
        const item = $(el);

        const title = item.find(".menu_tit").first().text().trim();
        const titleEng = item.find(".menu_tit2").first().text().trim();
        const description = item.find("p.txt").first().text().trim();

        const ingredientBasis = item.find("p.menu_ingredient_basis");
        const allergy = ingredientBasis.eq(0).text().trim();
        const volume = ingredientBasis.eq(1).text().trim();

        const nutrition: NutritionType = {
          fat: null,
          saturatedFat: null,
          sugar: null,
          sodium: null,
          protein: null,
          caffein: null,
          calories: null,
          carbs: null,
        };

        item.find("ul.ingredient_table li").each((_, li) => {
          const key = $(li).find("div").first().text().trim();
          const val = $(li).find("div").last().text().trim();
          if (key.includes("카페인") && val) nutrition.caffein = val + "mg";
          if (key.includes("칼로리") && val) nutrition.calories = val + "kcal";
          if (key.includes("나트륨") && val) nutrition.sodium = val + "mg";
          if (key.includes("당류") && val) nutrition.sugar = val + "g";
          if (key.includes("포화지방") && val)
            nutrition.saturatedFat = val + "g";
          if (key.includes("단백질") && val) nutrition.protein = val + "g";
          if (key.includes("탄수화물") && val) nutrition.carbs = val + "g";
        });

        // volume이 없다면, allergy가 volume이 된다.
        menus.push({
          cafeId: cafe.id,
          category: category.id,
          sub: sub.id,
          title,
          titleEng: titleEng || null,
          description: description || null,
          nutrition: nutrition,
          allergy: volume ? allergy : null,
          volume: !volume ? allergy : volume,
        });
      });

      await sleep(5000);
    }
  }

  await saveMenusToFile(cafe.id, menus);
  console.log(menus.length);
}
