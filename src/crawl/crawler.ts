import { composeCoffee } from "./compose-coffee.js";
import { ediya } from "./ediya.js";
import { megaCoffee } from "./mega-coffee.js";
import { paiksCoffee } from "./paiks-coffee.js";
import { pascucci } from "./pascucci.js";
import { starbucks } from "./starbucks.js";
import { theVenti } from "./the-venti.js";

export const Crawlers = {
  "paiks-coffee": paiksCoffee,
  "mega-coffee": megaCoffee,
  "compose-coffee": composeCoffee,
  "the-venti": theVenti,
  ediya: ediya,
  starbucks: starbucks,
  pascucci: pascucci,
} as const;

export async function crawl(id: string) {
  const crawler = Crawlers[id as keyof typeof Crawlers];

  if (!crawler) {
    console.log("지원하지 않는 카페 ID입니다:", id);
    return;
  }

  console.log(`☕ ${id} 크롤링 중...`);
  await crawler();
}
