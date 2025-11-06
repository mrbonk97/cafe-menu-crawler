import { ask } from "./lib/ask.js";
import { crawl } from "./crawl/crawler.js";
import { CAFES, getCafeByIdx } from "./lib/cafe-mapper.js";

async function main() {
  let question = "크롤링 할 카페를 선택해주세요\n";

  CAFES.map((item) => {
    question += `${item.idx}. ${item.title}\n`;
  });

  question += "입력: ";

  let _answer = await ask(question);
  const answer = Number(_answer);
  const cafe = getCafeByIdx(answer);

  console.log(`선택한 카페: ${cafe.title}`);
  crawl(cafe.id);
}

main();
