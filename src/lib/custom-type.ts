export type MenuType = {
  cafeId: string;
  category: string;
  sub: string;
  title: string | null;
  titleEng: string | null;
  description: string | null;
  allergy: string | null;
  volume: string | null;
  nutrition: NutritionType;
};

export type NutritionType = {
  fat: string | null;
  saturatedFat: string | null;
  sugar: string | null;
  sodium: string | null;
  protein: string | null;
  caffein: string | null;
  calories: string | null;
  carbs: string | null;
};
