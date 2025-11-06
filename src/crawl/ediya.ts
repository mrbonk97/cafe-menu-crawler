import * as cheerio from "cheerio";
import { getCafeById } from "../lib/cafe-mapper.js";
import { cleanText, saveMenusToFile, sleep } from "../lib/utils.js";
import type { MenuType, NutritionType } from "../lib/custom-type.js";

const BASE_URL = "https://www.ediya.com/inc/ajax_brand.php";

export async function ediya() {
  const cafe = getCafeById("ediya");
  const menus: MenuType[] = [];

  for (const category of cafe.category) {
    for (const sub of category.sub) {
      console.log("크롤링 드가자...", cafe.title, category.name, sub.name);
      let page = 1;

      while (true) {
        const url = new URL(BASE_URL);
        url.searchParams.set("gubun", "menu_more");
        url.searchParams.set("product_cate", category.code!);
        url.searchParams.set("chked_val", sub.code + ",");
        url.searchParams.set("skeyword", "");
        url.searchParams.set("page", page.toString());

        const res = await fetch(url);
        const html = await res.text();
        const $ = cheerio.load(html);
        const list = $("li");

        list.each((_, el) => {
          const item = $(el);

          const title = item
            .find(".pro_detail h2")
            .clone()
            .children()
            .remove()
            .end()
            .text()
            .trim();
          const titleEng = item.find(".pro_detail h2 span").text().trim();
          const description = item.find(".detail_txt p span").text().trim();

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

          item.find(".pro_nutri dl").each((_, dl) => {
            const key = $(dl).find("dt").text().trim();
            const val = $(dl).find("dd").text().replace(/[()]/g, "").trim();
            if (key === "칼로리" && val) nutrition.calories = val;
            if (key === "당류" && val) nutrition.sugar = val;
            if (key === "단백질" && val) nutrition.protein = val;
            if (key === "포화지방" && val) nutrition.saturatedFat = val;
            if (key === "나트륨" && val) nutrition.sodium = val;
            if (key === "카페인" && val) nutrition.caffein = val;
          });

          const allergy = item.find(".pro_allergy").text().trim();
          const volume = item.find(".pro_size").text().trim();

          menus.push({
            cafeId: cafe.id,
            category: category.id,
            sub: sub.id,
            title: cleanText(title),
            titleEng: cleanText(titleEng) || null,
            description: cleanText(description) || null,
            nutrition: nutrition,
            allergy: cleanText(allergy) || null,
            volume: cleanText(volume) || null,
          });
        });

        console.log("미쳐버렸구나...");
        await sleep(5000);
        if (page > 50 || list.length < 8) break;
        page++;
      }
    }
  }

  await saveMenusToFile(cafe.id, menus);
  console.log(menus.length);
}
