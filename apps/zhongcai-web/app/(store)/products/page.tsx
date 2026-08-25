import { ProductLibrary } from "components/product-library";

export const metadata = {
  title: "产品库",
  description: "产业采购选品库 — 找品、比价、询价",
};

/** 产品库页：数据由 Excel 配置驱动，后续可整体替换为后端接口。 */
export default function ProductsPage() {
  return <ProductLibrary />;
}
