import type { ComponentType } from "react";
import {
  IconBag,
  IconBasket,
  IconFruit,
  IconMixed,
  IconOther,
  IconScale,
  IconVegetable,
} from "@/components/visuals/icons";
import type { Unit, WasteType } from "@/lib/demo/types";

type IconComponent = ComponentType<{ className?: string }>;

export const WASTE_TYPE_ICONS: Record<WasteType, IconComponent> = {
  frutas: IconFruit,
  verduras: IconVegetable,
  mixto: IconMixed,
  otros: IconOther,
};

export const UNIT_ICONS: Record<Unit, IconComponent> = {
  kg: IconScale,
  bolsas: IconBag,
  canastos: IconBasket,
};
