import { pageCursor } from "@/features/courses/server/cursor";
import { z } from "zod";
import { getT } from "@/i18n/server";
import Link from "next/link";
import { catalog, courseRead, requireLearner } from "@/features/courses/server";
import {
  OrderDtoSchema,
  TeamOrdersPageDtoSchema,
} from "@/generated/api.schemas";
import {
  Paging,
  ReceiptStatus,
  ReceiptAmount,
} from "@/features/courses/server/components/receipts";
export default async function Orders({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const t = await getT();

  const query = await searchParams;
  const receipt = z.uuidv7().safeParse(query.receipt);
  await requireLearner(
    receipt.success ? "/orders?receipt=" + receipt.data : "/orders",
  );
  const suffix = pageCursor(query);
  const single = receipt.success
    ? await courseRead(
        "/orders/receipt/" + receipt.data,
        OrderDtoSchema,
        "empty",
      )
    : null;
  const history = single
    ? null
    : await courseRead("/orders/history" + suffix, TeamOrdersPageDtoSchema);
  const list = single ? [single] : history?.data;
  const courses = await catalog();
  return (
    <>
      <h1>{t("courses.orders")}</h1>
      {list?.length ? (
        list.map((item) => (
          <div id={item.requestId} key={item.id} className="box">
            <p className="eyebrow">
              <ReceiptStatus item={item} />
            </p>
            <h2>
              {item.courseTitle ??
                courses.find((c) => c.slug === item.course)?.title ??
                item.course}
            </h2>
            <p>
              {item.teamName && <strong>{item.teamName} · </strong>}
              {item.buyerEmail}
            </p>
            <p>
              <ReceiptAmount item={item} />
            </p>
            <small>
              {t("courses.receiptNumber")} · {item.id}
            </small>
            {item.status !== "completed" &&
              courses.some((c) => c.slug === item.course) && (
                <>
                  <p>{t("courses.noAccess")}</p>
                  <Link
                    className="textButton"
                    href={
                      "/courses/" +
                      item.course +
                      (item.teamName ? "?seats=" + item.quantity : "")
                    }
                  >
                    {t("courses.tryAgain")}
                  </Link>
                </>
              )}
          </div>
        ))
      ) : (
        <p>{t("courses.noOrders")}</p>
      )}
      {history && <Paging page={history.pagination} />}
      {single && <Link href="/orders">{t("courses.orders")}</Link>}
    </>
  );
}
