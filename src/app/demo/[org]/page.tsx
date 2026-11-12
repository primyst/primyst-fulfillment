import { notFound } from "next/navigation";
import Workspace from "@/components/demo/Workspace";
import { WORKSPACES } from "@/lib/demo/workspaces";

type Props = { params: Promise<{ org: string }> };

export function generateStaticParams() {
  return Object.keys(WORKSPACES).map((org) => ({ org }));
}

export async function generateMetadata({ params }: Props) {
  const { org } = await params;
  const ws = WORKSPACES[org];
  return { title: ws ? `${ws.name} demo | Primyst` : "Primyst demo" };
}

export default async function OrgPage({ params }: Props) {
  const { org } = await params;
  const ws = WORKSPACES[org];
  if (!ws) notFound();
  return <Workspace ws={ws} />;
}
