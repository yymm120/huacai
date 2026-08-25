import { ProjectForm } from "components/project/project-form";

export const metadata = {
  title: "发起计划",
};

export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">发起联采计划</h1>
      <p className="mt-2 text-sm text-neutral-500">
        填写产品、募集与供应商信息，创建后自动生成计划采购合同，供应商信息经平台核实后展示给参与者。
      </p>
      <ProjectForm />
    </div>
  );
}
