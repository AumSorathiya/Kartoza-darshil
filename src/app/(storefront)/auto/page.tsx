import { DepartmentView } from "@/components/shop/DepartmentView";
import { departmentMap } from "@/data/departments";
import { buildMetadata } from "@/lib/seo";

const department = departmentMap.auto;

export const metadata = buildMetadata({
  title: department.seoTitle,
  description: department.seoDescription,
  path: department.href,
  image: department.image,
});

export default function AutoPage() {
  return <DepartmentView department={department} />;
}
