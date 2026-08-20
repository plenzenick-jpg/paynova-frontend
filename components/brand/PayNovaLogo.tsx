interface PayNovaLogoProps {
  size?: "sm" | "md" | "lg";
  showName?: boolean;
  dark?: boolean;
}

export default function PayNovaLogo({
  size = "md",
  showName = true,
  dark = false,
}: PayNovaLogoProps) {
  const sizes = {
    sm: {
      box: "h-8 w-8 rounded-lg",
      symbol: "text-sm",
      name: "text-base",
    },

    md: {
      box: "h-10 w-10 rounded-xl",
      symbol: "text-sm",
      name: "text-lg",
    },

    lg: {
      box: "h-14 w-14 rounded-2xl",
      symbol: "text-xl",
      name: "text-2xl",
    },
  };

  const current = sizes[size];

  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex ${current.box} items-center justify-center bg-[#635BFF] ${current.symbol} font-black text-white shadow-lg shadow-[#635BFF]/20`}
        aria-label="PayNova logo"
      >
        P
      </div>

      {showName && (
        <span
          className={`${current.name} font-black tracking-[-0.04em] ${
            dark ? "text-white" : "text-gray-950"
          }`}
        >
          PayNova
        </span>
      )}
    </div>
  );
}