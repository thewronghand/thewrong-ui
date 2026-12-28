/** SVG를 CSS의 `url()`에 넣는다. 모두 인코딩하면 테마 CSS가 두 배 가까이 커지므로 주소에 쓸 수 없는 글자만 바꾼다. */
export const svgUrl = (svg: string): string => `url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/[#<>%]/g, encodeURIComponent)}")`;
