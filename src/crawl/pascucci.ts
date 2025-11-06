import * as cheerio from "cheerio";
import { getCafeById } from "../lib/cafe-mapper.js";
import { cleanText, saveMenusToFile, sleep } from "../lib/utils.js";
import type { MenuType, NutritionType } from "../lib/custom-type.js";

const BASE_URL1 = "https://www.pascucci.co.kr/product/productList.asp";
const BASE_URL2 = "https://www.pascucci.co.kr/product/ajax/productDetail.asp";

export async function pascucci() {
  const cafe = getCafeById("pascucci");
  const menus: MenuType[] = [];

  for (const category of cafe.category) {
    for (const sub of category.sub) {
      console.log("크롤링 드가자...", cafe.title, category.name, sub.name);

      const url = new URL(BASE_URL1);
      url.searchParams.set("typeCode", sub.code);

      const res = await fetch(url);
      const html = await res.text();
      const $ = cheerio.load(html);
      const list = $("a.product");

      for (const el of list.toArray()) {
        const dataProductSeq = $(el).attr("data-productseq");
        if (isNaN(Number(dataProductSeq))) continue;

        const params = new URLSearchParams();
        params.append("productSeq", "3504");

        const res2 = await fetch(BASE_URL2, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
            "X-Requested-With": "XMLHttpRequest",
            Referer: url.toString(),
            Origin: "https://www.pascucci.co.kr",
          },
          body: params.toString(),
        });

        const html2 = await res2.text();
        const $2 = cheerio.load(html2);

        const title = $2("h1 strong").text().trim();
        const description = $2("p.desc").text().trim();
        const allergy = $2("li.allergy > p").text().trim();
        let volume = "";

        // 영양정보 추출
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

        $2("ul.nutri li").each((_, el) => {
          const key = $2(el).find("span").text().trim();
          const val = $2(el).find("p").text().trim();
          if (key.includes("용량") || val) volume = val;
          if (key.includes("kcal") || val) nutrition.calories = val;
          if (key.includes("단백질") || val) nutrition.protein = val;
          if (key.includes("포화지방") || val) nutrition.saturatedFat = val;
          if (key.includes("나트륨") || val) nutrition.sodium = val;
          if (key.includes("카페인") || val) nutrition.caffein = val;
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
      }
    }

    console.log("미쳐버렸구나...");
    await sleep(5000);
  }

  await saveMenusToFile(cafe.id, menus);
  console.log(menus.length);
}
