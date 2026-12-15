import { getT } from "@/i18n/server";
import { catalog, courseRead, requireLearner } from "@/features/courses/server";
import { OrderDtoSchema } from "@/generated/api.schemas";
import { forints } from "@/features/courses/courses.types";
export default async function Orders() {
  const t = await getT();

  await requireLearner("/orders");
  const list = await courseRead("/orders", OrderDtoSchema.array());
  const courses = await catalog();
  return (
    <>
      <h1>{t("courses.orders")}</h1>
      {list?.length ? (
        list.map((item) => (
          <div key={item.id} className="box">
            <p className="eyebrow">
              {t("courses.simulated")}{" "}
              {new Date(item.createdAt).toLocaleDateString("hu-HU", {
                timeZone: "Europe/Budapest",
              })}
            </p>
            <h2>{courses.find((c) => c.slug === item.course)?.title}</h2>
            <p>
              {item.quantity} × {forints(item.unitPrice)} ={" "}
              {forints(item.quantity * item.unitPrice)} {t("courses.vat")}{" "}
            </p>
          </div>
        ))
      ) : (
        <p>{t("courses.noOrders")}</p>
      )}
    </>
  );
}
