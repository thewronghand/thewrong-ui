import type { MouseEventHandler, ReactNode } from "react";

/** 라우터 링크로 바꿔 그릴 때 받는 값. 전부 링크 요소에 그대로 펼친다. */
export interface RenderLinkProps {
  href: string;
  className: string;
  children: ReactNode;
  "aria-current"?: "page";
  tabIndex?: number;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

/**
 * 링크를 그리는 함수. Next.js의 `Link`나 React Router의 `Link`를 쓸 때 넘긴다. 생략하면 `<a>`를 그린다.
 *
 * @example
 * renderLink={({ href, ...props }) => <RouterLink to={href} {...props} />}
 */
export type RenderLink = (props: RenderLinkProps) => ReactNode;
