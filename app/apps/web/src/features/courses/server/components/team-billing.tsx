import { pageCursor } from "@/features/courses/server/cursor";
import Link from "next/link";
import { getT } from "@/i18n/server";
import {
  SeatRequestsPageDtoSchema,
  TeamOrdersPageDtoSchema,
} from "@/generated/api.schemas";
import { Paging, ReceiptStatus, ReceiptAmount } from "./receipts";
import { catalog, courseRead } from "../../server";
export async function TeamBilling({
  query,
}: {
  query: Record<string, string | string[] | undefined>;
}) {
  const t = await getT();
  const suffix = pageCursor(query);
  const [history, pending, courses] = await Promise.all([
    courseRead(
      "/orders/team" + (query.section === "history" ? suffix : ""),
      TeamOrdersPageDtoSchema,
    ),
    courseRead(
      "/orders/requests" + (query.section === "requests" ? suffix : ""),
      SeatRequestsPageDtoSchema,
    ),
    catalog(),
  ]);
  const canReviewRequests = history !== null;
  const title = (slug: string) =>
    courses.find((course) => course.slug === slug)?.title;
  return (
    <>
      {pending &&
        (pending.data.length > 0 ||
          (query.section === "requests" && suffix)) && (
          <section id="requests" className="box">
            <h2>{t("courses.seatRequests")}</h2>
            {pending.data.map((request) => (
              <div key={request.id} className="row">
                <strong>{title(request.course) ?? request.course}</strong>
                <span>
                  {t("courses.requested", { count: request.quantity })}
                </span>
                {canReviewRequests && title(request.course) && (
                  <Link
                    href={
                      "/courses/" +
                      request.course +
                      "?seats=" +
                      request.quantity +
                      "&request=" +
                      request.id
                    }
                  >
                    {t("courses.reviewRequest")}
                  </Link>
                )}
              </div>
            ))}
            <Paging page={pending.pagination} section="requests" />
          </section>
        )}
      {history &&
        (history.data.length > 0 ||
          (query.section === "history" && suffix)) && (
          <section id="history" className="box">
            <h2>{t("courses.teamOrders")}</h2>
            {history.data.map((order) => (
              <article key={order.id} className="teamReceipt">
                <strong>
                  {order.courseTitle ?? title(order.course) ?? order.course}
                </strong>
                <span>
                  <ReceiptAmount item={order} />
                </span>
                <small>
                  <ReceiptStatus item={order} />
                </small>
                {order.fulfillmentId && (
                  <a
                    className="textButton"
                    href={"#batch-" + order.fulfillmentId}
                  >
                    {t("courses.showBatch")}
                  </a>
                )}
              </article>
            ))}
            <Paging page={history.pagination} section="history" />
          </section>
        )}
    </>
  );
}
