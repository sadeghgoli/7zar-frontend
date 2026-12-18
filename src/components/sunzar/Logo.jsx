import Link from "next/link";

export const LOGO_PATH =
  "M100 42L1098 42L1040 121L1070 143L1145 42L1236 42L1236 97L328 1298L820 1298C930 1296 1000 1288 1035 1270C1075 1250 1105 1215 1125 1180C1145 1140 1158 1050 1161 982L1211 982L1196 1398L132 1398L190 1320L160 1297L85 1398L0 1398L0 1345L900 147L460 147C330 147 285 152 262 165C190 205 155 320 150 418L91 418ZM998 177L1028 200L903 367L873 345ZM831 401L861 424L735 591L705 569ZM663 625L693 648L568 815L538 793ZM496 849L526 872L400 1040L370 1017ZM328 1073L358 1096L232 1264L202 1241Z";

export function LogoMark({ className, style }) {
  return (
    <svg viewBox="0 0 1236 1398" aria-hidden="true" className={className} style={style}>
      <path fill="currentColor" fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}

export function Brand({ href = "/", onClick }) {
  return (
    <Link href={href} className="sz-brand" onClick={onClick} aria-label="سون زر - صفحه اصلی">
      <LogoMark />
      <span>سون زر</span>
    </Link>
  );
}

export default Brand;
