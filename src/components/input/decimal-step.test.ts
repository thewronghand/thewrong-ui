import { describe, expect, it } from "vitest";
import { stepDecimal } from "./decimal-step";

const defaults = { decimalPlaces: 2, allowNegative: false };
describe("화살표 키 단계 계산", () => {
  it("이진 소수 오차 없이 더하고 끝자리 0을 뺀다", () => {
    expect(stepDecimal("0.1", 0.2, 1, defaults)).toBe("0.3");
    expect(stepDecimal("5.5", 0.5, 1, defaults)).toBe("6");
    expect(stepDecimal("5.25", 0.5, 1, defaults)).toBe("5.75");
    expect(stepDecimal("0", 0.57, 10, defaults)).toBe("5.7");
    expect(stepDecimal("9", 1, 1, { ...defaults, decimalPlaces: 0 })).toBe(
      "10",
    );
  });
  it("범위를 넘으면 경계에서 멈춘다", () => {
    const options = { ...defaults, min: 10, max: 100 };
    expect(stepDecimal("99.5", 1, 1, options)).toBe("100");
    expect(stepDecimal("12", 1, -10, options)).toBe("10");
    expect(stepDecimal("5", 1, 1, options)).toBe("10");
    expect(stepDecimal("1", 1, -1, { ...defaults, min: 0.005 })).toBe("0.01");
  });
  it("음수를 허용할 때만 0 아래로 내려가고 -0을 만들지 않는다", () => {
    const negative = { ...defaults, allowNegative: true };
    expect(stepDecimal("0.5", 1, -1, defaults)).toBe("0");
    expect(stepDecimal("0", 0.5, -1, negative)).toBe("-0.5");
    expect(stepDecimal("-0.5", 0.5, 1, negative)).toBe("0");
  });
  it("빈 값과 완성되지 않은 초안에서도 시작한다", () => {
    const negative = { ...defaults, allowNegative: true };
    expect(stepDecimal("", 1, 1, defaults)).toBe("1");
    expect(stepDecimal("-", 1, 1, negative)).toBe("1");
    expect(stepDecimal("1.", 1, 1, defaults)).toBe("2");
    expect(stepDecimal(".5", 1, 1, defaults)).toBe("1.5");
  });
  it("지수로 표기되는 작은 단위도 자릿수대로 더한다", () => {
    expect(stepDecimal("0", 1e-7, 1, { ...defaults, decimalPlaces: 7 })).toBe(
      "0.0000001",
    );
  });
  it("지수로 표기된 초안은 실제 크기로 읽는다", () => {
    expect(stepDecimal(String(0.1 + 0.2 - 0.3), 1, 1, defaults)).toBe("1");
    expect(stepDecimal("1e-7", 1, 1, defaults)).toBe("1");
    expect(stepDecimal("1e+21", 1, 1, defaults)).toBe("1000000000000000000001");
  });
  it("숫자로 읽을 수 없으면 계산하지 않는다", () => {
    for (const draft of ["NaN", "Infinity", "1,000"])
      expect(stepDecimal(draft, 1, 1, defaults)).toBeUndefined();
    expect(stepDecimal("1", NaN, 1, defaults)).toBeUndefined();
  });
  it("범위 밖 초안은 누른 방향과 상관없이 가까운 경계가 된다", () => {
    const options = { ...defaults, min: 10, max: 100 };
    expect(stepDecimal("1", 1, -1, options)).toBe("10");
    expect(stepDecimal("200", 1, 1, options)).toBe("100");
  });
  it("크기가 그대로면 완성되지 않은 초안만 완성한다", () => {
    const options = { ...defaults, min: 3, max: 20 };
    expect(stepDecimal("20", 1, 1, options)).toBeUndefined();
    expect(stepDecimal("20.00", 1, 1, options)).toBeUndefined();
    expect(stepDecimal("3.", 1, -1, options)).toBe("3");
    expect(stepDecimal("0.", 1, -1, defaults)).toBe("0");
    expect(stepDecimal("", 1, -1, defaults)).toBe("0");
  });
  it("Number로 구분되지 않는 큰 수도 한 단위씩 바꾼다", () => {
    expect(stepDecimal("9007199254740992", 1, 1, defaults)).toBe(
      "9007199254740993",
    );
  });
});
