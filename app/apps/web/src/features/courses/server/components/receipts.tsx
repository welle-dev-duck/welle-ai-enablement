import Link from "next/link";
import { getT } from "@/i18n/server";
import type { ApiSchema } from "@/lib/api.types";
import { forints } from "../../courses.types";

export async function ReceiptStatus({ item }: { item: ApiSchema<"OrderDto"> }) {
  const t = await getT();
  return (
    <>
      {item.status === "completed"
        ? t("courses.simulated")
        : item.status === "failed"
          ? t("courses.failedReceipt")
          : t("courses.canceledReceipt")}{" "}
      {new Date(item.createdAt).toLocaleDateString("hu-HU", {
        timeZone: "Europe/Budapest",
      })}
    </>
  );
}
export async function ReceiptAmount({ item }: { item: ApiSchema<"OrderDto"> }) {
  const t = await getT();
  return (
    <>
      {item.quantity} × {forints(item.unitPrice)} = {forints(item.total)} (
      {item.currency}) {t("courses.vat")}
    </>
  );
}
export async function Paging({
  page,
  section,
}: {
  page: ApiSchema<"CursorPaginationMetadataResponseDto">;
  section?: string;
}) {
  const t = await getT();
  const prefix =
    section === "inbox"
      ? "/inbox?"
      : section === "certificates"
        ? "/library?"
        : section
          ? "/team?section=" + section + "&"
          : "/orders?";
  const anchor = section ? "#" + section : "";
  return (
    <div className="row">
      {page.previous_cursor && (
        <Link href={prefix + "before=" + page.previous_cursor + anchor}>
          {t("courses.newer")}
        </Link>
      )}
      {page.next_cursor && (
        <Link href={prefix + "cursor=" + page.next_cursor + anchor}>
          {t("courses.older")}
        </Link>
      )}
    </div>
  );
}
