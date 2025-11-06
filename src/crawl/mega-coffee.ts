import * as cheerio from "cheerio";
import { getCafeById } from "../lib/cafe-mapper.js";
import { cleanText, saveMenusToFile, sleep } from "../lib/utils.js";
import type { MenuType, NutritionType } from "../lib/custom-type.js";

const BASE_URL = "https://www.mega-mgccoffee.com/menu/menu.php";

export async function megaCoffee() {
  const cafe = getCafeById("mega-coffee");
  const menus: MenuType[] = [];

  for (const category of cafe.category) {
    for (const sub of category.sub) {
      console.log("크롤링 드가자...", cafe.title, category.name, sub.name);
      let page = 1;

      while (true) {
        const url = new URL(BASE_URL);
        url.searchParams.set("menu_category1", category.code!);
        url.searchParams.set("menu_category2", category.code!);
        url.searchParams.set("category", sub.code);
        url.searchParams.set("page", page.toString());

        const res = await fetch(url);
        const html = await res.text();
        const $ = cheerio.load(html);
        const list = $("ul#menu_list > li");

        list.each((_, el) => {
          const item = $(el);

          const title = item.find(".cont_text_title b").first().text().trim();
          const titleEng = item
            .find(".cont_text_info .text.text1")
            .first()
            .text()
            .trim();
          let description =
            item.find(".inner_modal .cont_text").eq(2).text().trim() ||
            item.find(".cont_text .text.text2").text().trim();

          const modal = item.find(".inner_modal");
          const volume = modal
            .find(".cont_text .cont_text_inner")
            .filter(
              (_, el) =>
                !!$(el)
                  .text()
                  .match(/\d+(\.\d+)?\s*(ml|g|mg|kcal)/i)
            )
            .first()
            .text()
            .trim();

          const allergy = modal
            .find(".cont_text.cont_text_info")
            .filter((_, el) => $(el).text().includes("알레르기"))
            .text()
            .replace(/^알레르기\s*성분\s*:\s*/i, "");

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

          item.find(".inner_modal .cont_list li").each((_, el) => {
            const text = $(el).text().trim(); // 예: "포화지방 4.1g"
            const [key, val] = text.split(/\s+/); // 띄어쓰기 기준 분리
            if (key === "포화지방" && val) nutrition.saturatedFat = val;
            if (key === "당류" && val) nutrition.sugar = val;
            if (key === "나트륨" && val) nutrition.sodium = val;
            if (key === "단백질" && val) nutrition.protein = val;
            if (key === "카페인" && val) nutrition.caffein = val;
            if (key === "칼로리" && val) nutrition.calories = val;
          });

          const kcalText = item
            .find(".inner_modal .cont_text_inner")
            .filter((_, el) => $(el).text().includes("1회 제공량"))
            .text()
            .trim();
          if (kcalText) {
            const [, , val] = kcalText.split(/\s+/);
            if (val) nutrition.calories = val;
          }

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
        if (page > 50 || list.length < 20) break;
        page++;
      }
    }
  }

  await saveMenusToFile(cafe.id, menus);
  console.log(menus.length);
}
