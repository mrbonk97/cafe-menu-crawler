import * as cheerio from "cheerio";
import { getCafeById } from "../lib/cafe-mapper.js";
import { cleanText, saveMenusToFile, sleep } from "../lib/utils.js";
import type { MenuType, NutritionType } from "../lib/custom-type.js";

const BASE_URL = "https://composecoffee.com/menu/category";

export async function composeCoffee() {
  const cafe = getCafeById("compose-coffee");
  const menus: MenuType[] = [];

  for (const category of cafe.category) {
    for (const sub of category.sub) {
      console.log("크롤링 드가자...", cafe.title, category.name, sub.name);
      let page = 1;

      while (true) {
        const url = new URL(BASE_URL + `/${sub.code}`);
        url.searchParams.set("page", page.toString());

        const res = await fetch(url);
        const html = await res.text();
        const $ = cheerio.load(html);
        const list = $("div.caption");

        list.each((_, el) => {
          const item = $(el);

          const title = item.find("h4.title").first().text().trim();
          const volume = item
            .find("ul.info li.extra")
            .filter((_, li) => $(li).text().includes("용량"))
            .text()
            .trim();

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

          item.find("ul.info li.extra").each((_, li) => {
            const text = $(li).text().trim();

            const match = text.match(/⚬\s*([^:]+)\s*:\s*([^\n]+)/);
            if (match) {
              const key = match[1]?.trim();
              const val = match[2]?.trim();

              if (key?.includes("카페인(mg)") && val)
                nutrition.caffein = val + "mg";
              if (key?.includes("카페인 - 2shot") && val)
                nutrition.caffein = val;
              if (key?.includes("열량") && val)
                nutrition.calories = val + "kcal";
              if (key?.includes("나트륨") && val) nutrition.sodium = val + "mg";
              if (key?.includes("탄수화물") && val) nutrition.carbs = val + "g";
              if (key?.includes("당류") && val) nutrition.sugar = val + "g";
              if (key?.includes("포화지방") && val)
                nutrition.saturatedFat = val + "g";
              if (key?.includes("단백질") && val) nutrition.protein = val + "g";
            }
          });

          menus.push({
            cafeId: cafe.id,
            category: category.id,
            sub: sub.id,
            title: cleanText(title),
            titleEng: null,
            description: null,
            nutrition: nutrition,
            allergy: null,
            volume: cleanText(volume),
          });
        });

        console.log("미쳐버렸구나...");
        await sleep(5000);
        if (page > 50 || list.length < 14) break;
        page++;
      }
    }
  }

  await saveMenusToFile(cafe.id, menus);
  console.log(menus.length);
}
