export function Icon({
  direction = "",
  name = "arrow",
}: {
  direction?: string;
  name?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={"icon " + direction} aria-hidden="true">
      <path
        d={
          name === "plus"
            ? "M4 12h16M12 4v16"
            : name === "cross"
              ? "m5 5 14 14M19 5 5 19"
              : "M3 12h17M13 5l7 7-7 7"
        }
      />
    </svg>
  );
}
export function Fold({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 220 124" aria-hidden="true">
      {
        [
          <g key="flat">
            <path className="pale" d="M24 39 134 8 194 82 82 115Z" />
            <path d="m24 39 110-31 60 74-112 33Z" />
            <path className="dash" d="M24 39 194 82M134 8 82 115" />
          </g>,
          <g key="fold">
            <path className="pale" d="M20 74 119 27 196 70 122 114Z" />
            <path d="m20 74 99-47 77 43-74 44Z" />
            <path className="fold" d="M20 74 107 7 196 70Z" />
            <path className="dash" d="M107 7 122 114" />
          </g>,
          <g key="flight">
            <path className="pale" d="m19 64 177-52-74 100-31-29-24 23 1-33Z" />
            <path className="fold" d="M19 64 196 12 68 73Z" />
            <path d="m19 64 177-52-74 100-31-29-24 23 1-33Z M196 12 68 73M196 12 91 83" />
            <path className="dash" d="m67 106 129-94" />
          </g>,
        ][index]
      }
    </svg>
  );
}
