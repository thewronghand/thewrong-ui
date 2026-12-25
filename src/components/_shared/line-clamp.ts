/**
 * 정한 줄 수를 넘으면 말줄임하는 클래스. 인라인 요소는 폭이 없어 말줄임이 걸리지 않으므로 블록으로 바꾼다.
 *
 * 여러 줄이면 줄바꿈을 되살린다. 표의 셀과 목록은 줄바꿈을 막아 두어 그 안에서는 한 줄로 잘리고,
 * 띄어쓰기 없는 파일 이름과 경로는 낱말 안에서 끊지 않으면 옆으로 넘친다.
 * `whitespace-normal`은 쓰지 않는다. 대화와 확인 창에서 물려받은 `\n`의 줄바꿈까지 지운다.
 */
export const LINE_CLAMP_CLASS = {
  1: "block truncate",
  2: "line-clamp-2 text-wrap wrap-break-word",
  3: "line-clamp-3 text-wrap wrap-break-word",
  4: "line-clamp-4 text-wrap wrap-break-word",
};
