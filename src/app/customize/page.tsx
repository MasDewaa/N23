import CustomizerApp from "@/components/CustomizerApp";

export default async function CustomizePage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string }>;
}) {
  const params = await searchParams;
  return <CustomizerApp initialSite={params.site || "next"} />;
}
