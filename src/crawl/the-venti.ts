import * as cheerio from "cheerio";
import { getCafeById } from "../lib/cafe-mapper.js";
import { cleanText, saveMenusToFile, sleep } from "../lib/utils.js";
import type { MenuType, NutritionType } from "../lib/custom-type.js";

const BASE_URL1 = "https://www.theventi.co.kr/new2022/menu/all.html";
const BASE_URL2 = "https://www.theventi.co.kr/new2022/menu/";

export async function theVenti() {
  const cafe = getCafeById("the-venti");
  const menus: MenuType[] = [];

  for (const category of cafe.category) {
    for (const sub of category.sub) {
      console.log("크롤링 드가자...", cafe.title, category.name, sub.name);

      const url = new URL(BASE_URL1);
      url.searchParams.set("mode", sub.code);

      const res = await fetch(url);
      const html = await res.text();
      const $ = cheerio.load(html);
      const list = $("div.menu_list > ul > li");

      for (const el of list.toArray()) {
        const link = $(el).find("a.popup-link").attr("href");
        if (!link) continue;

        const url2 = new URL(link, BASE_URL2);
        const res2 = await fetch(url2);
        const html2 = await res2.text();
        const $2 = cheerio.load(html2);

        const title = $2(".txt_bx .tit span").last().text().trim();
        const description = $2(".txt.scroll-con-y")
          .text()
          .trim()
          .replace(/\s+/g, " ");

        let volume = null;
        let allergy = null;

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

        $2("div.menu-ingredient table tbody tr").each((_, tr) => {
          const tds = $2(tr).find("td");

          volume = $2(tds[0]).text().trim() || null;
          nutrition.calories = $2(tds[1]).text().trim() || null;
          nutrition.sugar = $2(tds[2]).text().trim() || null;
          nutrition.protein = $2(tds[3]).text().trim() || null;
          nutrition.fat = $2(tds[4]).text().trim() || null;
          nutrition.sodium = $2(tds[5]).text().trim() || null;
          nutrition.caffein = $2(tds[6]).text().trim() || null;
          allergy = $2(tds[7]).text().trim() || null;
        });

        menus.push({
          cafeId: cafe.id,
          category: category.id,
          sub: sub.id,
          title: cleanText(title),
          titleEng: null,
          allergy: allergy,
          description: cleanText(description),
          nutrition: nutrition,
          volume: volume,
        });

        await sleep(1000);
        console.log(menus);
      }

      console.log("미쳐버렸구나...");
      await sleep(5000);
    }
  }

  await saveMenusToFile(cafe.id, menus);
  console.log(menus.length);
}
