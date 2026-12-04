export const PAYMENT_METHODS = [
  {
    id: "khqr",
    name: "KHQR",
    src: "/payments/KHQR-logo.webp",
    width: 96,
    height: 36,
  },
  {
    id: "aba",
    name: "ABA PayWay",
    src: "/payments/ABA-payway-logo.svg",
    width: 132,
    height: 22,
  },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];

export function PaymentLogos({
  variant = "light",
  className = "",
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  return (
    <ul
      className={`flex flex-wrap items-center gap-2 ${className}`}
      aria-label="Accepted payment methods"
    >
      {PAYMENT_METHODS.map((method) => (
        <li key={method.id}>
          <span
            className={`inline-flex h-9 items-center justify-center px-2.5 ${
              variant === "dark" ? "rounded-sm bg-white" : "rounded border border-neutral-200 bg-white"
            }`}
          >
            <img
              src={method.src}
              alt={method.name}
              width={method.width}
              height={method.height}
              className="h-[18px] w-auto"
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
