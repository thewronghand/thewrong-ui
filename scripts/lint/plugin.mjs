/**
 * AI가 대충 짠 코드에서 자주 나오는 모양을 막는 규칙.
 *
 * aislop, anti-slop, eslint-plugin-llm-core, slop-scan을 이 저장소에 돌려 보고 쓸모 있던 것만 모았다. 넷의 코드는 쓰지 않는다.
 * ESLint에 이미 있는 규칙은 오류 문구만 바꿔 쓴다. 문구에는 왜 문제인지와 어떻게 고치는지를 함께 적는다.
 *
 * 전부터 있던 위반은 두 곳에 적혀 있다. 둘 다 줄이기만 한다.
 * - `limits.json`: 이미 복잡한 함수와 긴 파일의 지금 값. 더 커져도, 줄었는데 적힌 값을 낮추지 않아도 실패한다.
 * - `eslint-suppressions.json`: 나머지 규칙의 파일별 개수. 고친 뒤 `npm run lint -- --prune-suppressions`로 줄인다.
 *
 * ESLint가 알려 주지 않는 것(지운 파일의 기록, 이 규칙을 끄는 주석)은 `check-records.mjs`가 본다.
 */
import { relative, sep } from "node:path";
import { builtinRules } from "eslint/use-at-your-own-risk";
import tseslint from "typescript-eslint";

const LIMITS = "scripts/lint/limits.json";

/** 규칙이 걸리는 파일. 스토리, 테스트, 예제에는 걸지 않는다. */
export const SCOPE = { files: ["src/**/*.{ts,tsx}", "site/**/*.{ts,tsx}"], ignores: ["**/*.stories.tsx", "**/*.test.ts", "**/examples/**"] };

/** 있는 규칙의 문구만 바꾼다. 없는 문구의 이름을 적으면 바뀌지 않은 채 지나가므로 멈춘다. */
export function reword(rule, messages) {
  for (const id of Object.keys(messages)) if (!(id in rule.meta.messages)) throw new Error(`규칙에 ${id} 문구가 없습니다.`);
  return { ...rule, meta: { ...rule.meta, messages: { ...rule.meta.messages, ...messages } } };
}

const pathOf = (context) => relative(context.cwd, context.filename).split(sep).join("/");
const complexity = builtinRules.get("complexity");

const functionComplexity = {
  meta: {
    type: "suggestion",
    schema: [{ type: "object", properties: { max: { type: "integer" }, known: { type: "object" } }, required: ["max", "known"], additionalProperties: false }],
    messages: {
      tooComplex: "{{name}}의 복잡도가 한도보다 큽니다({{complexity}}, 한도 {{max}}). 갈래가 많으면 한 곳을 고칠 때 다른 갈래가 깨진 것을 알기 어렵습니다. `if`와 삼항뿐 아니라 `&&`, `??`, `?.`, 매개변수의 기본값도 갈래로 셉니다. 한 가지 일을 하는 함수나 훅, 작은 컴포넌트로 나누세요.",
      grew: `{{name}}의 복잡도가 늘었습니다({{known}} → {{complexity}}). 이미 복잡한 함수는 더 복잡하게 만들지 않습니다. 새로 더한 갈래를 함수나 훅으로 빼세요. ${LIMITS}의 값을 올리지 않습니다.`,
      shrank: `{{name}}의 복잡도가 줄었습니다({{known}} → {{complexity}}). 다시 늘지 않게 ${LIMITS}에 적힌 값을 낮추세요.`,
      gone: `${LIMITS}에 적힌 {{name}}({{known}}) 함수가 이 파일에 없거나, 복잡도가 한도({{max}}) 안으로 줄었습니다. 그 항목을 지우세요.`,
    },
  },
  create(context) {
    const { max, known } = context.options[0];
    const found = new Map();
    // 세는 일은 ESLint의 규칙에 맡기고, 알리기 직전에 가로채 적어 둔 값과 견준다.
    const counter = complexity.create(Object.create(context, {
      options: { value: [max] },
      report: { value: ({ node, loc, data }) => found.set(data.name, [...(found.get(data.name) ?? []), { node, loc, complexity: data.complexity }]) },
    }));
    return {
      ...counter,
      "Program:exit"(program) {
        const names = known[pathOf(context)] ?? {};
        for (const name of new Set([...found.keys(), ...Object.keys(names)])) {
          // 이름 없는 함수는 여럿일 수 있어 큰 것부터 짝짓는다.
          const now = (found.get(name) ?? []).sort((a, b) => b.complexity - a.complexity);
          const before = [...(names[name] ?? [])].sort((a, b) => b - a);
          for (let index = 0; index < Math.max(now.length, before.length); index += 1) {
            const current = now[index];
            const data = { name, max, complexity: current?.complexity, known: before[index] };
            if (!current) context.report({ node: program, loc: { line: 1, column: 0 }, messageId: "gone", data });
            else if (before[index] === undefined) context.report({ node: current.node, loc: current.loc, messageId: "tooComplex", data });
            else if (current.complexity !== before[index])
              context.report({ node: current.node, loc: current.loc, messageId: current.complexity > before[index] ? "grew" : "shrank", data });
          }
        }
      },
    };
  },
};

const fileLength = {
  meta: {
    type: "suggestion",
    schema: functionComplexity.meta.schema,
    messages: {
      tooLong: "파일이 한도보다 깁니다({{lines}}줄, 한도 {{max}}줄). 한 번에 읽기 어렵고 서로 다른 일이 섞이기 쉽습니다. 따로 쓸 수 있는 훅, 컴포넌트, 계산을 같은 폴더의 파일로 옮기세요.",
      grew: `파일이 늘었습니다({{known}}줄 → {{lines}}줄). 이미 긴 파일은 더 늘리지 않습니다. 더한 것이나 있던 것을 다른 파일로 옮기세요. ${LIMITS}의 값을 올리지 않습니다.`,
      shrank: `파일이 줄었습니다({{known}}줄 → {{lines}}줄). 다시 늘지 않게 ${LIMITS}에 적힌 값을 낮추세요. {{max}}줄 이하면 지우세요.`,
    },
  },
  create(context) {
    const { max, known } = context.options[0];
    return {
      "Program:exit"(node) {
        const text = context.sourceCode.lines;
        const lines = text.at(-1) === "" ? text.length - 1 : text.length;
        const before = known[pathOf(context)];
        const messageId = before === undefined ? lines > max && "tooLong" : lines > before ? "grew" : lines < before && "shrank";
        if (messageId) context.report({ node, loc: { line: 1, column: 0 }, messageId, data: { lines, max, known: before } });
      },
    };
  },
};

const isAssertion = (node) => node.type === "TSAsExpression" || node.type === "TSTypeAssertion";
const isConst = ({ typeAnnotation }) => typeAnnotation.type === "TSTypeReference" && typeAnnotation.typeName.name === "const";

const noDoubleAssertion = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      double: "타입 단언을 겹쳐 썼습니다(`as unknown as`). 타입 검사를 통째로 꺼서, 모양이 달라져도 컴파일러가 알려 주지 않습니다. 타입 가드로 확인하거나, 받는 쪽의 타입을 실제 모양에 맞게 고치세요.",
    },
  },
  create(context) {
    const check = (node) => {
      if (!isAssertion(node.expression) || isConst(node) || isConst(node.expression)) return;
      // 셋 이상 겹쳤으면 가장 바깥에서 한 번만 알린다.
      if (!isAssertion(node.parent)) context.report({ node, messageId: "double" });
    };
    return { TSAsExpression: check, TSTypeAssertion: check };
  },
};

const isLog = (node) => node.type === "CallExpression" && node.callee.type === "MemberExpression" && (node.callee.object.name ?? node.callee.object.property?.name) === "console";
const isError = ({ type, callee }) => ["CallExpression", "NewExpression"].includes(type) && /Error$/.test(callee.name);
/** 부르기만 해서는 아무 일도 일어나지 않는 것. 담긴 값을 보고 정한다. `String(error)`, `error.toString()`, `Promise.resolve(null)`, `new Map()`. */
function isConversion(node) {
  const { type, callee } = node;
  if (type === "NewExpression") return isError(node) || (["Map", "Set"].includes(callee.name) && node.arguments.length === 0);
  if (type !== "CallExpression") return false;
  if (callee.type !== "MemberExpression") return isError(node) || ["String", "Number", "Boolean"].includes(callee.name);
  return callee.object.name === "JSON" || callee.property.name === "toString" || (callee.object.name === "Promise" && callee.property.name === "resolve");
}
const TYPE_ONLY = ["TSAsExpression", "TSTypeAssertion", "TSSatisfiesExpression", "TSNonNullExpression"];
const EFFECTS = ["ThrowStatement", "CallExpression", "NewExpression", "TaggedTemplateExpression", "ImportExpression", "YieldExpression"];
const FUNCTIONS = ["ArrowFunctionExpression", "FunctionExpression"];

/**
 * 오류를 잡은 곳이 무언가 하는지 본다. 하는 일은 둘이다. 바깥에 영향을 주거나(던지기, 부르기, 바깥 변수 바꾸기), 실패를 알 수 있는 값을 돌려준다.
 * 조용한 모양을 늘어놓고 견주면 늘 빠지는 모양이 있어, 거꾸로 하는 일을 찾고 없으면 조용한 것으로 본다. 로그와 갈래의 조건은 하는 일로 치지 않는다.
 */
function handlesError(sourceCode, node, body) {
  /** 오류나 실패를 담은 변수, 그리고 이 안에서 만든 변수의 이름. */
  const telling = new Set(sourceCode.getDeclaredVariables(node).map(({ name }) => name));
  const inner = new Set(telling);

  const childrenOf = (parent) => {
    if (isLog(parent)) return [];
    if (TYPE_ONLY.includes(parent.type)) return [parent.expression];
    if (parent.type.startsWith("TS")) return [];
    const skipped = ["test", "discriminant", ...(parent.operator === "&&" ? ["left"] : []), ...(parent.type === "MemberExpression" ? ["property"] : [])];
    return sourceCode.visitorKeys[parent.type].filter((key) => !skipped.includes(key)).flatMap((key) => parent[key]).filter(Boolean); // `[, a]`의 빈 칸은 null이다.
  };

  /** 받은 쪽이 실패를 알 수 있는 값인지. 오류에서 나온 값, 내용이 든 객체와 배열과 글(`{ ok: false }`, `"실패"`), 화면. */
  const tells = (value) => {
    if (!value || (value.type === "UnaryExpression" && value.operator === "void")) return false;
    if (value.type === "Identifier") return telling.has(value.name);
    if (value.type === "Literal") return typeof value.value === "string" && value.value !== "";
    if (value.type === "TemplateElement") return value.value.raw !== "";
    if (value.type === "ObjectExpression") return value.properties.length > 0;
    if (value.type === "ArrayExpression") return value.elements.length > 0;
    return value.type.startsWith("JSX") || isError(value) || childrenOf(value).some(tells);
  };

  const acts = (part) => {
    if (EFFECTS.includes(part.type) && !isLog(part) && !isConversion(part)) return true;
    if (part.type === "UnaryExpression" && part.operator === "delete") return true;
    if (part.type === "ReturnStatement" && tells(part.argument)) return true;
    if (part.type === "UpdateExpression" && !inner.has(part.argument.name)) return true;
    if (part.type === "AssignmentExpression") {
      if (!inner.has(part.left.name)) return true;
      if (tells(part.right)) telling.add(part.left.name);
    }
    if (part.type === "VariableDeclarator")
      for (const { name } of sourceCode.getDeclaredVariables(part)) {
        inner.add(name);
        if (tells(part.init)) telling.add(name);
      }
    return childrenOf(part).some(acts);
  };

  return acts(body) || (body.type !== "BlockStatement" && tells(body));
}

const noSilentCatch = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      silent: "오류를 버리거나 로그만 남기고 넘어갑니다. 실패해도 성공한 것처럼 보여 원인을 찾기 어렵습니다. 다시 던지거나 화면에 알리세요. 넘어가도 되는 오류면 이 안에 까닭을 주석으로 적으세요.",
    },
  },
  create(context) {
    const hasReason = (node) => context.sourceCode.getCommentsInside(node).some(({ value }) => !/^\s*(eslint|@ts-)/.test(value) && value.trim() !== "");
    const check = (node) => {
      if (!hasReason(node) && !handlesError(context.sourceCode, node, node.body)) context.report({ node, messageId: "silent" });
    };
    return {
      CatchClause: check,
      "CallExpression[callee.type='MemberExpression']"({ callee, arguments: args }) {
        const handler = callee.property.name === "catch" ? args[0] : callee.property.name === "then" ? args[1] : undefined;
        if (FUNCTIONS.includes(handler?.type)) check(handler);
      },
    };
  },
};

const oneStatementPerLine = {
  meta: {
    type: "suggestion",
    schema: [],
    messages: { crowded: "한 줄에 문장을 여러 개 적었습니다. 뒤의 문장을 놓치기 쉽습니다. 한 줄에 하나씩 적으세요." },
  },
  create(context) {
    // ESLint의 max-statements-per-line은 `const f = () => { a(); };`도 두 문장으로 세어 쓰지 않는다.
    const check = (statements) => statements.forEach((statement, index) => {
      if (index > 0 && statements[index - 1].loc.end.line === statement.loc.start.line) context.report({ node: statement, messageId: "crowded" });
    });
    return { Program: ({ body }) => check(body), BlockStatement: ({ body }) => check(body), SwitchCase: ({ consequent }) => check(consequent) };
  },
};

export default {
  rules: {
    "function-complexity": functionComplexity,
    "file-length": fileLength,
    "no-double-assertion": noDoubleAssertion,
    "no-silent-catch": noSilentCatch,
    "no-nested-ternary": reword(builtinRules.get("no-nested-ternary"), {
      noNestedTernary: "삼항 연산자를 겹쳐 썼습니다. 어느 조건이 어느 값과 짝인지 눈으로 좇아야 합니다. 이름을 이름으로 바꾸는 것이면 표(`Record`)로, 조건이 섞였으면 일찍 반환하는 함수로, JSX 안이면 변수나 작은 컴포넌트로 빼세요.",
    }),
    "one-statement-per-line": oneStatementPerLine,
    "no-non-null-assertion": reword(tseslint.plugin.rules["no-non-null-assertion"], {
      noNonNull: "`!`로 값이 있다고 우겼습니다. 없을 때 엉뚱한 곳에서 오류가 납니다. 없을 때를 먼저 처리하거나 `?.`, `??`를 쓰세요. 늘 있는 값이면 타입이 그것을 알게 하세요.",
    }),
  },
};
