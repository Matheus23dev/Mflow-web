import { HandCoins, UsersRound } from "lucide-react";

export function CustomerSummaryStrip({
  customers,
  activeContracts,
}: {
  customers: number;
  activeContracts: number;
}) {
  return (
    <div className="summary-strip mb-[17px] grid grid-cols-2 rounded-[13px] border border-[#e9e7ef] bg-white p-2.5 min-[641px]:flex min-[641px]:items-stretch min-[641px]:px-[18px] min-[641px]:py-[14px]">
      <div className="flex min-w-0 items-center gap-2 p-2 min-[641px]:min-w-48 min-[641px]:gap-2.5 min-[641px]:py-0 min-[641px]:pr-[26px]">
        <span className="summary-icon grid size-[35px] shrink-0 place-items-center rounded-[10px] bg-violet-50 text-violet-600">
          <UsersRound size={19} />
        </span>
        <p className="m-0 flex min-w-0 flex-col">
          <strong className="text-lg">{customers}</strong>
          <span className="text-[10px] leading-tight text-[#96919e] min-[421px]:text-[11px]">
            Total de clientes
          </span>
        </p>
      </div>
      <div className="flex min-w-0 items-center gap-2 border-l border-[#ece9f0] p-2 min-[641px]:min-w-48 min-[641px]:gap-2.5 min-[641px]:py-0 min-[641px]:pl-[27px] min-[641px]:pr-[26px]">
        <span className="summary-icon grid size-[35px] shrink-0 place-items-center rounded-[10px] bg-emerald-50 text-emerald-600">
          <HandCoins size={19} />
        </span>
        <p className="m-0 flex min-w-0 flex-col">
          <strong className="text-lg">{activeContracts}</strong>
          <span className="text-[10px] leading-tight text-[#96919e] min-[421px]:text-[11px]">
            Contratos ativos
          </span>
        </p>
      </div>
    </div>
  );
}
