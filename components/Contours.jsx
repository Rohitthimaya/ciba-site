import { useId } from "react";

export default function Contours() {
  const id = useId();

  return (
    <svg className="site-contours" viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <path id={id} d="M-180 713C-32 635 64 650 166 682c141 45 212 24 268-46 75-94 107-183 239-200 130-17 232 78 346-1 92-64 95-213 205-244 82-24 137 43 258 31 73-7 143-44 227-87" />
      </defs>
      <g fill="none" stroke="currentColor">
        {Array.from({ length: 15 }, (_, i) => (
          <use key={i} href={`#${id}`} transform={`translate(${i * 6} ${i * 17 - 75})`} />
        ))}
      </g>
    </svg>
  );
}
