import { ProjectCardProps } from "components/project/project-card";
import { Plan } from "lib/types";

/** 把「计划」数据转换成前台卡片所需结构（数据驱动：Excel 计划 → ProjectCardProps）。 */
export function toProjectCards(plans: Plan[]): ProjectCardProps[] {
  return plans.map((p) => ({
    id: p.id,
    title: p.title,
    subtitle: p.subtitle,
    image: p.image,
    raisedCents: p.raisedCents,
    goalCents: p.goalCents,
    unitPriceCents: p.unitPriceCents,
    minQty: p.minQty,
    backers: p.backers,
    daysLeft: p.daysLeft,
    category: p.category,
    status: p.status,
    supplier: {
      name: p.supplierName,
      contactPerson: p.supplierContact,
      phone: p.supplierPhone,
      verified: p.supplierVerified,
    },
  }));
}
