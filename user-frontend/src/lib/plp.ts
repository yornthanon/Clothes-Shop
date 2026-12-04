export type PlpQuery = {
  gender?: string;
  category?: string;
  q?: string;
  collection?: string;
  sport?: string;
};

export type PlpMeta = PlpQuery & {
  title: string;
  crumb: string;
  seo: string;
};

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function genderLabel(gender?: string) {
  if (gender === "WOMEN") return "Women's";
  if (gender === "MEN") return "Men's";
  if (gender === "KIDS") return "Kids'";
  return "";
}

export function plpMetaFromQuery(query: PlpQuery): PlpMeta {
  const gender = genderLabel(query.gender);
  let heading = "SHOP ALL STYLES";
  let crumb = "Shop All";

  if (query.q) {
    heading = `SEARCH: ${query.q.toUpperCase()}`;
    crumb = `Search “${query.q}”`;
  } else if (query.collection === "sale") {
    heading = gender ? `SHOP ALL ${gender.toUpperCase()} SALE` : "SHOP ALL SALE STYLES";
    crumb = gender ? `${gender} Sale` : "Sale";
  } else if (query.collection === "lifestyle") {
    heading = gender ? `SHOP ALL ${gender.toUpperCase()} LIFESTYLE` : "SHOP ALL LIFESTYLE STYLES";
    crumb = gender ? `${gender} Lifestyle` : "Shop All Lifestyle";
  } else if (query.sport) {
    heading = `SHOP ALL ${query.sport.toUpperCase()} STYLES`;
    crumb = `Shop All ${titleCase(query.sport)}`;
  } else if (query.collection === "sport") {
    heading = "SHOP ALL SPORT STYLES";
    crumb = "Shop All Sport";
  } else if (query.gender && query.category) {
    heading = `SHOP ALL ${gender.toUpperCase()} ${query.category.toUpperCase()}`;
    crumb = `${gender} ${titleCase(query.category)}`;
  } else if (query.gender) {
    heading = `SHOP ALL ${gender.toUpperCase()} STYLES`;
    crumb = `Shop All ${gender}`;
  } else if (query.category) {
    heading = `SHOP ALL ${query.category.toUpperCase()}`;
    crumb = `Shop All ${titleCase(query.category)}`;
  }

  const subject = crumb.replace(/^Shop All\s+/i, "").toLowerCase();
  const seo = `Discover the complete range of ${subject} clothing, shoes, and accessories at VANNA. Whether you're looking for activewear that supports your workouts or casual pieces for everyday comfort, our collection combines style and functionality. From iconic sneakers to trendy apparel and accessories, VANNA offers versatile options that cater to your lifestyle. Embrace your individuality with our innovative designs and quality materials. Explore VANNA's comprehensive collection and find everything you need to express yourself confidently.`;

  return { ...query, title: heading, crumb, seo };
}

export function shopQueryFromSegments(segments: string[]): PlpQuery {
  const path = segments.join("/").toLowerCase();
  const query: PlpQuery = {};

  if (path.includes("women") || path.includes("womens")) query.gender = "WOMEN";
  else if (path.includes("kid")) query.gender = "KIDS";
  else if (path.startsWith("men") || path.includes("/men") || path.includes("mens") || path.includes("men's")) {
    query.gender = "MEN";
  }

  if (path.includes("sale") || path.includes("up-to-50")) query.collection = "sale";
  if (path.includes("lifestyle") || path.includes("classics") || path.includes("suede") || path.includes("speedcat")) {
    query.collection = query.collection || "lifestyle";
  }

  if (path.includes("soccer") || path.includes("football")) query.sport = "Soccer";
  else if (path.includes("running") || path.includes("run")) query.sport = "Running";
  else if (path.includes("basketball")) query.sport = "Basketball";
  else if (path.includes("motor")) query.sport = "Motorsport";
  else if (path.includes("train") || path.includes("gym") || path.includes("fitness") || path.includes("hyrox")) {
    query.sport = "Training";
  } else if (path.includes("golf")) query.sport = "Golf";
  else if (path.includes("yoga")) query.sport = "Yoga";
  else if ((path === "sport" || path.startsWith("sport/")) && !query.collection) {
    query.collection = "sport";
  }

  if (
    path.includes("shoe") ||
    path.includes("sneaker") ||
    path.includes("cleat") ||
    path.includes("boot") ||
    path.includes("slide") ||
    path.includes("sandal")
  ) {
    query.category = "shoes";
  } else if (
    path.includes("cloth") ||
    path.includes("hoodie") ||
    path.includes("pant") ||
    path.includes("shirt") ||
    path.includes("jacket") ||
    path.includes("short") ||
    path.includes("jersey")
  ) {
    query.category = "clothing";
  } else if (path.includes("accessor") || path.includes("hat") || path.includes("bag") || path.includes("sock")) {
    query.category = "accessories";
  }

  return query;
}

export function isCatalogPath(segments: string[]): boolean {
  if (!segments.length) return true;
  const path = segments.join("/").toLowerCase();
  if (
    path.startsWith("products/") ||
    path.startsWith("cart") ||
    path.startsWith("login") ||
    path.startsWith("checkout") ||
    path.startsWith("orders") ||
    path.startsWith("wishlist") ||
    path.startsWith("register") ||
    path.startsWith("account")
  ) {
    return false;
  }
  return true;
}

export function displayProductName(name: string) {
  return name.replace(/\s+\d{2,}$/g, "").trim();
}

export function productSubtitle(product: {
  name: string;
  gender: string;
  categorySlug: string;
  categoryName: string;
}) {
  const name = product.name.toLowerCase();
  const prefix =
    product.gender === "WOMEN" ? "Women's " : product.gender === "MEN" ? "Men's " : product.gender === "KIDS" ? "Kids' " : "";

  if (name.includes("cleat")) return `${prefix}Soccer Cleats`.trim();
  if (name.includes("boot")) return `${prefix}Boots`.trim();
  if (name.includes("slide") || name.includes("sandal")) return `${prefix}Slides & Sandals`.trim();
  if (name.includes("runner") || name.includes("nitro") || name.includes("marathon")) {
    return `${prefix}Road Running Shoes`.trim() || "Running Shoes";
  }
  if (product.categorySlug === "shoes") return `${prefix}Sneakers`.trim() || "Sneakers";
  if (name.includes("hoodie") || name.includes("crew")) return `${prefix}Hoodie`.trim() || "Hoodie";
  if (name.includes("jacket") || name.includes("windbreaker")) return `${prefix}Jacket`.trim() || "Jacket";
  if (name.includes("jogger") || name.includes("pant") || name.includes("tight") || name.includes("legging")) {
    return `${prefix}Pants`.trim() || "Pants";
  }
  if (name.includes("short")) return `${prefix}Shorts`.trim() || "Shorts";
  if (name.includes("tee") || name.includes("tank") || name.includes("polo") || name.includes("top")) {
    return `${prefix}T-Shirt`.trim() || "T-Shirt";
  }
  if (product.categorySlug === "clothing") return `${prefix}Apparel`.trim() || "Apparel";
  if (name.includes("sock")) return `${prefix}Socks`.trim() || "Socks";
  if (name.includes("hat") || name.includes("cap") || name.includes("visor") || name.includes("beanie")) {
    return `${prefix}Hats`.trim() || "Hats";
  }
  if (name.includes("bag") || name.includes("duffel") || name.includes("backpack")) {
    return `${prefix}Bags`.trim() || "Bags";
  }
  return `${prefix}${product.categoryName || "Accessories"}`.trim();
}

export function productSport(name: string, categorySlug: string) {
  const n = name.toLowerCase();
  if (n.includes("cleat") || n.includes("king") || n.includes("soccer") || n.includes("jersey")) return "Soccer";
  if (n.includes("runner") || n.includes("nitro") || n.includes("marathon") || n.includes("sprint") || n.includes("aero")) {
    return "Running";
  }
  if (n.includes("court") || n.includes("basket")) return "Basketball";
  if (n.includes("motor") || n.includes("ferrari") || n.includes("bmw")) return "Motorsport";
  if (n.includes("studio") || n.includes("yoga")) return "Studio";
  if (n.includes("racquet") || n.includes("tennis") || n.includes("padel")) return "Racquet";
  if (n.includes("train") || n.includes("gym") || n.includes("flex")) return "Training";
  if (n.includes("track")) return "Track and Field";
  if (categorySlug === "shoes" && (n.includes("speedcat") || n.includes("classic") || n.includes("suede") || n.includes("walker"))) {
    return "Lifestyle";
  }
  return "Lifestyle";
}

export function productStyle(name: string, categorySlug: string) {
  const n = name.toLowerCase();
  if (n.includes("backpack")) return "Backpacks";
  if (n.includes("beanie") || n.includes("cap") || n.includes("visor") || n.includes("hat")) return "Beanies";
  if (n.includes("belt")) return "Belts";
  if (n.includes("ball")) return "Balls";
  if (n.includes("sock")) return "Socks";
  if (n.includes("duffel") || n.includes("tote") || n.includes("bag")) return "Bags";
  if (n.includes("wrist")) return "Wristbands";
  if (n.includes("speedcat")) return "Speedcat";
  if (n.includes("suede")) return "Suede";
  if (n.includes("ballerina")) return "Ballerinas";
  if (n.includes("classic") || n.includes("court")) return "Low Profile";
  if (n.includes("boot")) return "Boots";
  if (n.includes("slide") || n.includes("sandal")) return "Slides & Sandals";
  if (n.includes("hoodie") || n.includes("crew")) return "Hoodies & Sweatshirts";
  if (n.includes("tee") || n.includes("tank") || n.includes("polo") || n.includes("jersey")) return "T-Shirts & Tops";
  if (n.includes("legging")) return "Leggings";
  if (n.includes("pant") || n.includes("jogger")) return "Pants";
  if (n.includes("short")) return "Shorts";
  if (n.includes("jacket") || n.includes("windbreaker") || n.includes("bomber") || n.includes("coat")) {
    return "Jackets & Outerwear";
  }
  if (categorySlug === "shoes") return "Lifestyle";
  if (categorySlug === "clothing") return "Apparel";
  return "Accessories";
}

export function productFit(name: string) {
  const n = name.toLowerCase();
  if (n.includes("tight") || n.includes("legging") || n.includes("slim")) return "Tight";
  if (n.includes("relax")) return "Relaxed";
  if (n.includes("oversize")) return "Oversized";
  if (n.includes("wide")) return "Wide";
  if (n.includes("narrow")) return "Narrow";
  if (n.includes("boxy")) return "Boxy";
  if (n.includes("comfort")) return "Comfort";
  if (n.includes("standard")) return "Standard";
  return "Regular";
}

export const PRICE_BUCKETS = [
  { id: "0-50", label: "Under $50", min: 0, max: 50 },
  { id: "50-100", label: "$50 - $100", min: 50, max: 100 },
  { id: "100-150", label: "$100 - $150", min: 100, max: 150 },
  { id: "150+", label: "$150+", min: 150, max: Infinity },
] as const;
