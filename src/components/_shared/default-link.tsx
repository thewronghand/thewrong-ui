import type { RenderLink } from "./render-link";

/** `renderLink`를 넘기지 않았을 때 쓰는 기본 링크. */
export const renderDefaultLink: RenderLink = (props) => <a {...props} />;
