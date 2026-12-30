/**
 * 쓰는 동안 새로 들어온 요소에 `data-new`를 붙이고, 들어오는 움직임이 끝나면 뗀다. 테마가 새로 온 것만 움직일 수 있게 한다.
 * 컴포넌트의 움직임을 시작한 뒤에 부른다. 떼지 않으면 숨겼다 다시 보일 때 테마의 움직임이 또 돈다.
 */
export function markNew(elements: readonly Element[]) {
  for (const element of elements) element.setAttribute("data-new", "");
  for (const element of elements) {
    // 테마가 가상 요소와 안쪽에 넣은 것도 센다. 끝나지 않는 것과 스크롤에 매인 것, 앱이 안쪽에 멈춰 둔 것은 기다리지 않는다.
    const running = (element.getAnimations?.({ subtree: true }) ?? []).filter(
      ({ effect, playState, timeline }) => timeline === document.timeline && (playState !== "paused" || (effect as KeyframeEffect).target === element) && Number.isFinite(effect?.getComputedTiming().endTime),
    );
    void Promise.allSettled(running.map((animation) => animation.finished)).then(() => element.removeAttribute("data-new"));
  }
}
