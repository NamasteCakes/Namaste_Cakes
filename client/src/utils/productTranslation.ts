export const translateBakeryTitle = (title: string): string => {
  if (!title) return "";
  let translated = title;

  const replacements: [RegExp, string][] = [
    [/\bTriple Chocolate\b/gi, "Drievoudige Chocolade"],
    [/\bChocolate\b/gi, "Chocolade"],
    [/\bVanilla Bean\b/gi, "Vanillemerg"],
    [/\bVanilla\b/gi, "Vanille"],
    [/\bStrawberry Compote\b/gi, "Aardbeiencompote"],
    [/\bStrawberry\b/gi, "Aardbeien"],
    [/\bRaspberry\b/gi, "Frambozen"],
    [/\bBlueberry\b/gi, "Bosbessen"],
    [/\bLemon\b/gi, "Citroen"],
    [/\bCitrus\b/gi, "Citrus"],
    [/\bCaramel\b/gi, "Karamel"],
    [/\bSalted Caramel\b/gi, "Gezouten Karamel"],
    [/\bCream Cheese\b/gi, "Roomkaas"],
    [/\bButtercream\b/gi, "Botercreme"],
    [/\bEggless\b/gi, "Eivrij"],
    [/\bSugar-Free\b/gi, "Suikervrij"],
    [/\bSugarless\b/gi, "Suikervrij"],
    [/\bGluten-Free\b/gi, "Glutenvrij"],
    [/\bPastel\b/gi, "Pastel"],
    [/\bHeart\b/gi, "Hart"],
    [/\bCelebration\b/gi, "Feest"],
    [/\bBirthday Cake\b/gi, "Verjaardagstaart"],
    [/\bBirthday\b/gi, "Verjaardag"],
    [/\bBento Cake\b/gi, "Bento Taart"],
    [/\bBento\b/gi, "Bento"],
    [/\bCupcake Dozen\b/gi, "Cupcakes (Doos van 12)"],
    [/\bCupcake\b/gi, "Cupcake"],
    [/\bCupcakes\b/gi, "Cupcakes"],
    [/\bDrip Cake\b/gi, "Driptaart"],
    [/\bNaked Cake\b/gi, "Naked Taart"],
    [/\bCake\b/gi, "Taart"],
    [/\bCakes\b/gi, "Taarten"],
    [/\bDelight\b/gi, "Lekkernij"],
    [/\bDelights\b/gi, "Lekkernijen"],
    [/\bMasterpiece\b/gi, "Meesterwerk"],
  ];

  for (const [pattern, repl] of replacements) {
    translated = translated.replace(pattern, repl);
  }

  return translated;
};

export const getLocalizedProductName = (
  product: { name: string; name_nl?: string },
  lang: "en" | "nl"
): string => {
  if (lang === "nl") {
    if (product.name_nl && product.name_nl.trim()) {
      return product.name_nl;
    }
    return translateBakeryTitle(product.name);
  }
  return product.name;
};

export const getLocalizedProductDesc = (
  product: { description: string; description_nl?: string },
  lang: "en" | "nl"
): string => {
  if (lang === "nl" && product.description_nl && product.description_nl.trim()) {
    return product.description_nl;
  }
  return product.description;
};

