import type { Metadata } from "next";
import FruitNinjaGame from "@/components/FruitNinjaGame";

export const metadata: Metadata = {
  title: "小遊戲｜果物誌 KUDAMONO",
  description: "15 秒台灣旬果忍者挑戰，用滑鼠點擊四面八方飛來的水果得分！",
};

export default function GamePage() {
  return (
    <main className="bg-[#f6f2ea] text-[#252320]">
      <FruitNinjaGame />
    </main>
  );
}
