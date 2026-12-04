export type NavLink = {
  label: string;
  href: string;
  accent?: boolean;
  bold?: boolean;
};

export type NavColumn = {
  title?: string;
  links: NavLink[];
};

export type NavItem = {
  label: string;
  href: string;
  accent?: boolean;
  columns: NavColumn[];
};

const g = (gender: string, extra = "") => `/shop?gender=${gender}${extra}`;
const sale = (gender?: string) => (gender ? `/sale?gender=${gender}` : "/sale");

export const NAV: NavItem[] = [
  {
    label: "Women",
    href: g("WOMEN"),
    columns: [
      {
        links: [
          { label: "Launch Calendar", href: "/lifestyle", bold: true },
          { label: "New Arrivals", href: g("WOMEN"), bold: true },
          { label: "Best Sellers", href: g("WOMEN"), bold: true },
          { label: "Fall Shop", href: "/lifestyle", bold: true },
          { label: "The Classics Club", href: "/lifestyle", bold: true },
          { label: "Studio Pack", href: "/sport", bold: true },
          { label: "Running Shoe Finder", href: "/sport", bold: true },
          { label: "Shop All Women's", href: g("WOMEN"), bold: true },
          { label: "Up to 50% Off", href: sale("WOMEN"), accent: true, bold: true },
        ],
      },
      {
        title: "Shoes",
        links: [
          { label: "Speedline", href: g("WOMEN", "&category=shoes") },
          { label: "Lifestyle", href: g("WOMEN", "&category=shoes") },
          { label: "Suede", href: g("WOMEN", "&category=shoes") },
          { label: "Low Profile", href: g("WOMEN", "&category=shoes") },
          { label: "Platform", href: g("WOMEN", "&category=shoes") },
          { label: "Ballerinas", href: g("WOMEN", "&category=shoes") },
          { label: "Walking", href: g("WOMEN", "&category=shoes") },
          { label: "Running", href: g("WOMEN", "&category=shoes") },
          { label: "Training & Gym", href: g("WOMEN", "&category=shoes") },
          { label: "Basketball", href: "/sport" },
          { label: "Motorsport", href: "/sport" },
          { label: "Soccer", href: "/sport" },
          { label: "Boots & Mids", href: g("WOMEN", "&category=shoes") },
          { label: "Slides & Sandals", href: g("WOMEN", "&category=shoes") },
          { label: "All Shoes", href: g("WOMEN", "&category=shoes") },
        ],
      },
      {
        title: "Clothing",
        links: [
          { label: "T-Shirts & Tops", href: g("WOMEN", "&category=clothing") },
          { label: "Pants", href: g("WOMEN", "&category=clothing") },
          { label: "Dresses & Skirts", href: g("WOMEN", "&category=clothing") },
          { label: "Matching Sets", href: g("WOMEN", "&category=clothing") },
          { label: "Hoodies & Sweatshirts", href: g("WOMEN", "&category=clothing") },
          { label: "Leggings", href: g("WOMEN", "&category=clothing") },
          { label: "Shorts", href: g("WOMEN", "&category=clothing") },
          { label: "Jackets & Outerwear", href: g("WOMEN", "&category=clothing") },
          { label: "Tracksuits", href: g("WOMEN", "&category=clothing") },
          { label: "Sports Bras", href: g("WOMEN", "&category=clothing") },
          { label: "Loungewear", href: g("WOMEN", "&category=clothing") },
          { label: "Jerseys", href: g("WOMEN", "&category=clothing") },
          { label: "All Clothing", href: g("WOMEN", "&category=clothing") },
        ],
      },
      {
        title: "Accessories",
        links: [
          { label: "Bags & Backpacks", href: g("WOMEN", "&category=accessories") },
          { label: "Hats & Beanies", href: g("WOMEN", "&category=accessories") },
          { label: "Socks", href: g("WOMEN", "&category=accessories") },
          { label: "Sports Equipment", href: g("WOMEN", "&category=accessories") },
        ],
      },
      {
        title: "Sports",
        links: [
          { label: "Running", href: "/sport" },
          { label: "Training & Gym", href: "/sport" },
          { label: "Soccer", href: "/sport" },
          { label: "Yoga", href: "/sport" },
          { label: "Basketball", href: "/sport" },
          { label: "Motorsport", href: "/sport" },
          { label: "Golf", href: "/sport" },
        ],
      },
    ],
  },
  {
    label: "Men",
    href: g("MEN"),
    columns: [
      {
        links: [
          { label: "Launch Calendar", href: "/lifestyle", bold: true },
          { label: "New Arrivals", href: g("MEN"), bold: true },
          { label: "The Classics Club", href: "/lifestyle", bold: true },
          { label: "Best Sellers", href: g("MEN"), bold: true },
          { label: "Fall Shop", href: "/lifestyle", bold: true },
          { label: "Studio Pack", href: "/sport", bold: true },
          { label: "Running Shoe Finder", href: "/sport", bold: true },
          { label: "Shop All Men's", href: g("MEN"), bold: true },
          { label: "Up to 50% Off", href: sale("MEN"), accent: true, bold: true },
        ],
      },
      {
        title: "Shoes",
        links: [
          { label: "Speedline", href: g("MEN", "&category=shoes") },
          { label: "Lifestyle", href: g("MEN", "&category=shoes") },
          { label: "Suede", href: g("MEN", "&category=shoes") },
          { label: "Low Profile", href: g("MEN", "&category=shoes") },
          { label: "White Shoes", href: g("MEN", "&category=shoes") },
          { label: "Running", href: g("MEN", "&category=shoes") },
          { label: "Basketball", href: "/sport" },
          { label: "Training & Gym", href: g("MEN", "&category=shoes") },
          { label: "Motorsport", href: "/sport" },
          { label: "Soccer Cleats", href: "/sport" },
          { label: "Boots & Mids", href: g("MEN", "&category=shoes") },
          { label: "Slides & Sandals", href: g("MEN", "&category=shoes") },
          { label: "All Shoes", href: g("MEN", "&category=shoes") },
        ],
      },
      {
        title: "Clothing",
        links: [
          { label: "T-Shirts & Tops", href: g("MEN", "&category=clothing") },
          { label: "Pants", href: g("MEN", "&category=clothing") },
          { label: "Hoodies & Sweatshirts", href: g("MEN", "&category=clothing") },
          { label: "Shorts", href: g("MEN", "&category=clothing") },
          { label: "Jackets & Outerwear", href: g("MEN", "&category=clothing") },
          { label: "Tracksuits", href: g("MEN", "&category=clothing") },
          { label: "Jerseys", href: g("MEN", "&category=clothing") },
          { label: "Polos", href: g("MEN", "&category=clothing") },
          { label: "Matching Sets", href: g("MEN", "&category=clothing") },
          { label: "Loungewear", href: g("MEN", "&category=clothing") },
          { label: "All Clothing", href: g("MEN", "&category=clothing") },
        ],
      },
      {
        title: "Accessories",
        links: [
          { label: "Hats & Beanies", href: g("MEN", "&category=accessories") },
          { label: "Bags & Backpacks", href: g("MEN", "&category=accessories") },
          { label: "Sports Equipment", href: g("MEN", "&category=accessories") },
          { label: "Socks & Underwear", href: g("MEN", "&category=accessories") },
        ],
      },
      {
        title: "Sports",
        links: [
          { label: "Basketball", href: "/sport" },
          { label: "Running", href: "/sport" },
          { label: "Training & Gym", href: "/sport" },
          { label: "Motorsport", href: "/sport" },
          { label: "Soccer", href: "/sport" },
          { label: "Golf", href: "/sport" },
        ],
      },
    ],
  },
  {
    label: "Kids",
    href: g("KIDS"),
    columns: [
      {
        links: [
          { label: "New Arrivals", href: g("KIDS"), bold: true },
          { label: "Best Sellers", href: g("KIDS"), bold: true },
          { label: "The Classics Club", href: "/lifestyle", bold: true },
          { label: "Mini Me Styles", href: g("KIDS"), bold: true },
          { label: "Speedline", href: g("KIDS", "&category=shoes"), bold: true },
          { label: "Shop All Kids", href: g("KIDS"), bold: true },
          { label: "Up to 50% Off", href: sale("KIDS"), accent: true, bold: true },
        ],
      },
      {
        title: "Shoes",
        links: [
          { label: "Babies & Toddlers", href: g("KIDS", "&category=shoes") },
          { label: "Little Kids", href: g("KIDS", "&category=shoes") },
          { label: "Big Kids", href: g("KIDS", "&category=shoes") },
          { label: "Lifestyle Shoes", href: g("KIDS", "&category=shoes") },
          { label: "Boots & Mids", href: g("KIDS", "&category=shoes") },
          { label: "Easy On & Off Shoes", href: g("KIDS", "&category=shoes") },
          { label: "All Shoes", href: g("KIDS", "&category=shoes") },
        ],
      },
      {
        title: "Clothing",
        links: [
          { label: "Babies & Toddlers", href: g("KIDS", "&category=clothing") },
          { label: "Little Kids", href: g("KIDS", "&category=clothing") },
          { label: "Big Kids", href: g("KIDS", "&category=clothing") },
          { label: "Matching Sets", href: g("KIDS", "&category=clothing") },
          { label: "Hoodies & Sweatshirts", href: g("KIDS", "&category=clothing") },
          { label: "Pants & Shorts", href: g("KIDS", "&category=clothing") },
          { label: "T-Shirts & Tops", href: g("KIDS", "&category=clothing") },
          { label: "All Clothing", href: g("KIDS", "&category=clothing") },
        ],
      },
      {
        title: "Accessories",
        links: [
          { label: "Hats & Beanies", href: g("KIDS", "&category=accessories") },
          { label: "Bags & Backpacks", href: g("KIDS", "&category=accessories") },
          { label: "Socks", href: g("KIDS", "&category=accessories") },
          { label: "All Accessories", href: g("KIDS", "&category=accessories") },
        ],
      },
      {
        title: "Sports",
        links: [
          { label: "Basketball", href: "/sport" },
          { label: "Soccer", href: "/sport" },
          { label: "Jerseys", href: g("KIDS", "&category=clothing") },
          { label: "Running", href: "/sport" },
          { label: "Motorsport", href: "/sport" },
          { label: "All Sports", href: "/sport" },
        ],
      },
    ],
  },
  {
    label: "Lifestyle",
    href: "/lifestyle",
    columns: [
      {
        links: [
          { label: "SELECT Collections", href: "/lifestyle", bold: true },
          { label: "Launch Calendar", href: "/lifestyle", bold: true },
          { label: "Best Sellers", href: "/shop", bold: true },
          { label: "Fall Shop", href: "/lifestyle", bold: true },
          { label: "The Classics Club", href: "/lifestyle", bold: true },
        ],
      },
      {
        title: "Shoes",
        links: [
          { label: "Low Profile", href: "/shop?category=shoes" },
          { label: "Suede", href: "/shop?category=shoes" },
          { label: "Speedline", href: "/shop?category=shoes" },
          { label: "Court Classic", href: "/shop?category=shoes" },
        ],
      },
      {
        title: "Clothing",
        links: [
          { label: "Graphic Tops", href: "/shop?category=clothing" },
          { label: "T7 Collection", href: "/shop?category=clothing" },
          { label: "Tracksuits", href: "/shop?category=clothing" },
        ],
      },
      {
        title: "Collaborations",
        links: [
          { label: "Shop All Collaborations", href: "/lifestyle" },
        ],
      },
    ],
  },
  {
    label: "Sport",
    href: "/sport",
    columns: [
      {
        title: "Soccer",
        links: [
          { label: "Soccer Cleats & Shoes", href: "/shop?category=shoes" },
          { label: "Soccer Clothing", href: "/shop?category=clothing" },
          { label: "Soccer Balls & Accessories", href: "/shop?category=accessories" },
          { label: "Soccer Jerseys", href: "/shop?category=clothing" },
          { label: "Shop All Soccer", href: "/sport" },
        ],
      },
      {
        title: "Running",
        links: [
          { label: "Running Shoes", href: "/shop?category=shoes" },
          { label: "Running Clothing", href: "/shop?category=clothing" },
          { label: "Running Accessories", href: "/shop?category=accessories" },
          { label: "Road Running", href: "/sport" },
          { label: "Trail Running", href: "/sport" },
          { label: "Shop All Running", href: "/sport" },
        ],
      },
      {
        title: "Basketball",
        links: [
          { label: "Basketball Shoes", href: "/shop?category=shoes" },
          { label: "Basketball Clothing", href: "/shop?category=clothing" },
          { label: "Shop All Basketball", href: "/sport" },
        ],
      },
      {
        title: "Motorsport",
        links: [
          { label: "Motorsport Shoes", href: "/shop?category=shoes" },
          { label: "Motorsport Clothing", href: "/shop?category=clothing" },
          { label: "Motorsport Accessories", href: "/shop?category=accessories" },
          { label: "Shop All Motorsport", href: "/sport" },
        ],
      },
      {
        title: "Training & Fitness",
        links: [
          { label: "Training Shoes", href: "/shop?category=shoes" },
          { label: "Training Clothing", href: "/shop?category=clothing" },
          { label: "Yoga", href: "/sport" },
          { label: "Shop All Training", href: "/sport" },
        ],
      },
    ],
  },
  {
    label: "Sale",
    href: "/sale",
    columns: [
      {
        links: [
          { label: "New to Sale", href: "/sale", bold: true },
          { label: "Fall Essentials", href: "/sale", bold: true },
          { label: "Tee Deals", href: "/sale", bold: true },
          { label: "Final Sale", href: "/sale", bold: true },
          { label: "Up to 50% Off", href: "/sale", accent: true, bold: true },
        ],
      },
      {
        title: "Women",
        links: [
          { label: "Shoes", href: "/sale?gender=WOMEN&category=shoes" },
          { label: "Clothing", href: "/sale?gender=WOMEN&category=clothing" },
          { label: "Accessories", href: "/sale?gender=WOMEN&category=accessories" },
          { label: "Shop All Women's Sale", href: sale("WOMEN") },
        ],
      },
      {
        title: "Men",
        links: [
          { label: "Shoes", href: "/sale?gender=MEN&category=shoes" },
          { label: "Clothing", href: "/sale?gender=MEN&category=clothing" },
          { label: "Accessories", href: "/sale?gender=MEN&category=accessories" },
          { label: "Shop All Men's Sale", href: sale("MEN") },
        ],
      },
      {
        title: "Kids",
        links: [
          { label: "Shoes", href: "/sale?gender=KIDS&category=shoes" },
          { label: "Clothing", href: "/sale?gender=KIDS&category=clothing" },
          { label: "Accessories", href: "/sale?gender=KIDS&category=accessories" },
          { label: "Shop All Kids' Sale", href: sale("KIDS") },
        ],
      },
      {
        title: "Sports",
        links: [
          { label: "Motorsport", href: "/sale" },
          { label: "Basketball", href: "/sale" },
          { label: "Running & Training", href: "/sale" },
          { label: "Soccer", href: "/sale" },
          { label: "Shop All Sports Sale", href: "/sale" },
        ],
      },
    ],
  },
];

export const FOOTER = {
  supportLeft: [
    { label: "Contact Us", href: "/login" },
    { label: "Shipping and Delivery", href: "/shop" },
    { label: "Return Policy", href: "/shop" },
    { label: "Gift Card Balance", href: "/shop" },
    { label: "Service Discount", href: "/shop" },
    { label: "Student Discount", href: "/sale" },
    { label: "Transparency in Supply Chain", href: "/shop" },
    { label: "Cookie Settings", href: "/shop" },
  ],
  supportRight: [
    { label: "FAQ", href: "/shop" },
    { label: "Store Locator", href: "/shop" },
    { label: "Terms & Conditions", href: "/shop" },
    { label: "Privacy Policy", href: "/shop" },
    { label: "Promotion Exclusions", href: "/sale" },
    { label: "Do Not Sell or Share My Information", href: "/shop" },
    { label: "Sitemap", href: "/shop" },
  ],
  about: [
    { label: "Company", href: "/" },
    { label: "Corporate News", href: "/" },
    { label: "Press Center", href: "/" },
    { label: "Investors", href: "/" },
    { label: "Sustainability", href: "/" },
    { label: "Careers", href: "/" },
    { label: "NYC Flagship Store", href: "/" },
    { label: "Las Vegas Flagship Store", href: "/" },
  ],
};
