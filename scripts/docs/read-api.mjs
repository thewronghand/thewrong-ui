import { existsSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import ts from "typescript";

const PRINT_FLAGS =
  ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

const isPascalCase = (name) => /^[A-Z][a-zA-Z0-9]*[a-z][a-zA-Z0-9]*$/.test(name);
const unquote = (text) => text.replace(/^["'`](.*)["'`]$/, "$1");
const isExternal = (specifier) => !specifier.startsWith(".") && !specifier.startsWith("@/");

/** 네이티브에서 물려받아도 모양을 바꾸는 상태. 그 밖의 네이티브 속성은 이름을 알리지 않는다. */
const NATIVE_STATES = ["disabled", "readOnly", "checked"];

/** `src/components` 밖의 공개 진입점. */
export const SHARED_ENTRIES = ["hooks", "lib", "theme"];

/**
 * 진입점 폴더의 공개 API를 TypeScript 타입과 JSDoc에서 읽는다.
 * 문서에 적는 이름·타입·기본값·필요한 peer는 전부 여기서 나오므로 손으로 옮겨 적지 않는다.
 */
export function createApiReader(root, peerNames) {
  const src = join(root, "src");
  const { config } = ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
  const folders = readdirSync(join(src, "components"))
    .filter((name) => existsSync(join(src, "components", name, "index.ts")))
    .sort();
  const entry = (folder) => join(src, SHARED_ENTRIES.includes(folder) ? folder : join("components", folder), "index.ts");
  const program = ts.createProgram({
    rootNames: [
      join(src, "vite-env.d.ts"),
      join(src, "index.ts"),
      ...[...SHARED_ENTRIES, ...folders].map(entry),
    ].filter(existsSync),
    options: { ...options, noEmit: true },
  });
  const checker = program.getTypeChecker();
  const isLibrary = (node) => resolve(node.getSourceFile().fileName).startsWith(src);
  const unalias = (symbol) =>
    symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  const docOf = (symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
  const tagOf = (symbol, name) => {
    const tag = symbol.getJsDocTags(checker).find((item) => item.name === name);
    return tag && ts.displayPartsToString(tag.text).trim();
  };

  /** 유니언을 선언에 적힌 순서로 읽는다. 타입 검사기는 순서를 보존하지 않는다. */
  function literalOrder(typeNode) {
    if (!typeNode) return [];
    if (ts.isUnionTypeNode(typeNode)) return typeNode.types.flatMap(literalOrder);
    if (ts.isLiteralTypeNode(typeNode) && ts.isStringLiteral(typeNode.literal)) return [typeNode.literal.text];
    if (ts.isTypeReferenceNode(typeNode)) {
      const symbol = checker.getSymbolAtLocation(typeNode.typeName);
      const declaration = symbol && unalias(symbol).declarations?.[0];
      if (declaration && ts.isTypeAliasDeclaration(declaration)) return literalOrder(declaration.type);
    }
    return [];
  }

  /** 문자열 유니언은 별칭 대신 값을 보여 준다. 에이전트가 고를 수 있는 값을 바로 알아야 하기 때문이다. */
  function printType(type, node, typeNode) {
    const parts = (type.isUnion() ? type.types : [type]).filter(
      (item) => !(item.flags & ts.TypeFlags.Undefined),
    );
    const isLiteral = (item) =>
      item.isStringLiteral() || item.isNumberLiteral() || item.flags & ts.TypeFlags.BooleanLiteral;
    if (type.isUnion() && parts.length > 1 && parts.every((item) => item.isStringLiteral()))
      return sortLiterals(parts, typeNode).map((item) => JSON.stringify(item.value)).join(" | ");
    if (type.isUnion() && parts.some(isLiteral) && type.aliasSymbol === undefined) {
      const booleans = parts.filter((item) => item.flags & ts.TypeFlags.BooleanLiteral);
      const rest = parts.filter((item) => !booleans.includes(item));
      const names = rest.map((item) => checker.typeToString(item, node, PRINT_FLAGS));
      if (booleans.length === 2) names.push("boolean");
      else names.push(...booleans.map((item) => checker.typeToString(item, node, PRINT_FLAGS)));
      return names.join(" | ");
    }
    return checker
      .typeToString(type, node, PRINT_FLAGS)
      .replace(/ \| undefined$/, "")
      .replace(/^undefined \| /, "")
      .replace(/import\("[^"]+"\)\./g, "");
  }

  function sortLiterals(parts, typeNode) {
    const order = literalOrder(typeNode);
    const rank = (item) => (order.includes(item.value) ? order.indexOf(item.value) : order.length);
    return [...parts].sort((a, b) => rank(a) - rank(b));
  }

  /** ReactNode와 다른 타입의 유니언은 검사기가 낱낱이 풀어 버리므로 소스에 적힌 대로 보여 준다. */
  function readTypeText(symbol, type, node) {
    const typeNode = symbol.valueDeclaration?.type;
    const text = printType(type, node, typeNode);
    const readable = typeNode && text.includes("JSXElementConstructor") ? typeNode.getText() : text;
    return type.isUnion() && type.types.filter((item) => !(item.flags & ts.TypeFlags.Undefined)).length === 1
      ? readable.replace(/^\((.*)\)$/s, "$1")
      : readable;
  }

  /** 고를 수 있는 값. boolean이면 `[false, true]`, 문자열·숫자 리터럴이 있으면 그 값들이고, 정해진 값이 없으면 비어 있다. */
  function readChoices(type) {
    const parts = (type.isUnion() ? type.types : [type]).filter((item) => !(item.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)));
    // ReactNode에도 boolean이 들어 있으므로 다른 것이 섞이지 않았을 때만 켜고 끄는 값으로 본다.
    if (parts.length === 2 && parts.every((item) => item.flags & ts.TypeFlags.BooleanLiteral)) return [false, true];
    return parts.filter((item) => item.isStringLiteral() || item.isNumberLiteral()).map((item) => item.value);
  }

  function readMember(symbol, node) {
    const type = checker.getTypeOfSymbolAtLocation(symbol, node);
    return {
      name: symbol.getName(),
      type: readTypeText(symbol, type, node),
      required: !(symbol.flags & ts.SymbolFlags.Optional),
      description: docOf(symbol),
      default: tagOf(symbol, "default"),
      choices: readChoices(type),
    };
  }

  /** 유니언 props(Select의 searchable 등)는 갈래마다 다른 prop까지 모은다. */
  function readMembers(type, node) {
    const own = new Map();
    let nativeCount = 0;
    const nativeStates = new Set();
    const branches = type.isUnion() ? type.types : [type];
    for (const branch of branches) {
      for (const symbol of checker.getPropertiesOfType(branch)) {
        const declarations = symbol.declarations ?? [];
        if (!declarations.some(isLibrary)) {
          nativeCount += 1;
          if (NATIVE_STATES.includes(symbol.getName()) && readChoices(checker.getTypeOfSymbolAtLocation(symbol, node)).length > 0) nativeStates.add(symbol.getName());
          continue;
        }
        const member = readMember(symbol, node);
        if (member.type === "undefined" || member.type === "never") continue;
        const previous = own.get(member.name);
        if (!previous) own.set(member.name, member);
        else {
          if (!previous.type.split(" | ").includes(member.type) && previous.type !== member.type)
            previous.type = [...new Set([...previous.type.split(" | "), ...member.type.split(" | ")])]
              .join(" | ")
              .replace("false | true", "boolean")
              .replace("true | false", "boolean");
          previous.choices = [...new Set([...previous.choices, ...member.choices])];
          previous.required &&= member.required;
          previous.description ||= member.description;
          previous.default ??= member.default;
        }
      }
    }
    // 어느 갈래에도 없는 prop이 있으면 필수가 아니다.
    for (const member of own.values())
      if (branches.some((branch) => !checker.getPropertyOfType(branch, member.name))) member.required = false;
    return { members: [...own.values()], extendsNative: nativeCount > 0, nativeStates: [...nativeStates] };
  }

  /** 구조 분해 기본값을 코드에서 읽는다. JSDoc @default와 다르면 문서가 틀린 것이므로 오류로 알린다. */
  function readDefaults(declaration) {
    const defaults = new Map();
    let found;
    const visit = (node) => {
      if (found) return;
      if (ts.isFunctionLike(node) && node.parameters.length > 0) {
        found = node.parameters[0];
        return;
      }
      ts.forEachChild(node, visit);
    };
    visit(declaration);
    if (!found || !ts.isObjectBindingPattern(found.name)) return defaults;
    for (const element of found.name.elements) {
      const { initializer } = element;
      if (!initializer) continue;
      const isLiteral =
        ts.isStringLiteral(initializer) ||
        ts.isNumericLiteral(initializer) ||
        initializer.kind === ts.SyntaxKind.TrueKeyword ||
        initializer.kind === ts.SyntaxKind.FalseKeyword;
      if (!isLiteral) continue;
      const name = (element.propertyName ?? element.name).getText().replace(/^["']|["']$/g, "");
      defaults.set(name, ts.isStringLiteral(initializer) ? JSON.stringify(initializer.text) : initializer.getText());
    }
    return defaults;
  }

  function readComponent(name, symbol, declaration) {
    const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
    const constructor = type.getConstructSignatures()[0];
    const isClassComponent = constructor && checker.getPropertyOfType(constructor.getReturnType(), "render");
    const signature = type.getCallSignatures()[0] ?? (isClassComponent ? constructor : undefined);
    if (!signature) return undefined;
    const parameter = signature.getParameters()[0];
    const props = parameter && checker.getTypeOfSymbolAtLocation(parameter, declaration);
    const { members, extendsNative, nativeStates } = props
      ? readMembers(props, declaration)
      : { members: [], extendsNative: false, nativeStates: [] };
    const defaults = isLibrary(declaration) ? readDefaults(declaration) : new Map();
    const mismatches = [];
    for (const member of members) {
      const actual = defaults.get(member.name);
      if (actual === undefined) continue;
      if (member.default !== undefined && unquote(member.default) !== unquote(actual))
        mismatches.push(`${name}.${member.name}: 코드 ${actual}, JSDoc ${member.default}`);
      member.default = actual;
    }
    return { kind: "component", name, description: docOf(symbol), example: tagOf(symbol, "example"), members, extendsNative, nativeStates, mismatches, source: relative(root, declaration.getSourceFile().fileName) };
  }

  /** `tagSlot(ToolbarLeft, "left")`처럼 감싼 식에서 원래 컴포넌트의 이름을 찾는다. */
  function componentIdentifier(expression) {
    if (!expression) return undefined;
    if (ts.isIdentifier(expression)) return expression;
    if (ts.isCallExpression(expression)) return componentIdentifier(expression.arguments[0]);
    return undefined;
  }

  /** Radio.Group, Toolbar.Left, Toolbar.Summary.Item처럼 묶어 내보내는 컴포넌트를 읽는다. */
  function readParts(prefix, type, node) {
    return type.getProperties().flatMap((property) => {
      const name = `${prefix}.${property.getName()}`;
      if (!isPascalCase(property.getName()) || !property.valueDeclaration) return [];
      const { valueDeclaration } = property;
      const identifier = componentIdentifier(
        valueDeclaration.initializer ?? ts.findAncestor(valueDeclaration, ts.isBinaryExpression)?.right,
      );
      const symbol = ts.isShorthandPropertyAssignment(valueDeclaration)
        ? checker.getShorthandAssignmentValueSymbol(valueDeclaration)
        : identifier && checker.getSymbolAtLocation(identifier);
      const target = symbol && unalias(symbol);
      if (!target?.valueDeclaration) return [];
      const part = readComponent(name, target, target.valueDeclaration);
      const nested = readParts(name, checker.getTypeOfSymbolAtLocation(property, node), node);
      return [...(part ? [{ ...part, target: target.getName() }] : []), ...nested];
    });
  }

  /** 색인 파일이 다시 내보내는 심볼까지 따라가 실제 선언을 찾는다. */
  function readExport(exported) {
    const name = exported.getName();
    const symbol = unalias(exported);
    const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
    if (!declaration) return [];
    if (!(symbol.flags & ts.SymbolFlags.Value)) {
      const type = checker.getDeclaredTypeOfSymbol(symbol);
      const isObject =
        ts.isInterfaceDeclaration(declaration) ||
        (ts.isTypeAliasDeclaration(declaration) && ts.isTypeLiteralNode(declaration.type));
      return [
        isObject
          ? { kind: "type", name, description: docOf(symbol), ...readMembers(type, declaration) }
          : { kind: "alias", name, description: docOf(symbol), type: checker.typeToString(type, declaration, PRINT_FLAGS | ts.TypeFormatFlags.InTypeAlias) },
      ];
    }
    if (isPascalCase(name)) {
      const component = readComponent(name, symbol, declaration);
      const parts = readParts(name, checker.getTypeOfSymbolAtLocation(symbol, declaration), declaration);
      if (component) return [component, ...parts];
      if (parts.length > 0) {
        parts[0].description = [docOf(symbol), parts[0].description].filter(Boolean).join("\n\n");
        parts[0].example ??= tagOf(symbol, "example");
        return parts;
      }
    }
    const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
    const isFunction = type.getCallSignatures().length > 0;
    return [
      {
        kind: isFunction ? "function" : "constant",
        name,
        description: docOf(symbol),
        example: tagOf(symbol, "example"),
        signatures: isFunction
          ? type.getCallSignatures().map((item) => `${name}${checker.signatureToString(item, declaration, PRINT_FLAGS)}`)
          : [`${name}: ${checker.typeToString(type, declaration, PRINT_FLAGS)}`],
      },
    ];
  }

  /**
   * 진입점을 import할 때 필요한 optional peer.
   * 번들러처럼 쓰는 심볼이 선언된 파일만 따라가므로 배럴을 거쳐도 무관한 peer가 섞이지 않는다.
   */
  function readPeers(exportsOfEntry) {
    const peers = new Set();
    const seen = new Set();
    const addExternal = (specifier) => {
      const peer = peerNames.find((name) => specifier === name || specifier.startsWith(`${name}/`));
      if (peer) peers.add(peer);
    };
    const visitSymbol = (symbol) => {
      // 배럴이 외부 패키지를 다시 내보내면(toast) 그 패키지도 필요하므로 별칭을 한 단계씩 따라간다.
      for (let step = symbol; step; ) {
        for (const declaration of step.declarations ?? []) {
          const statement = ts.findAncestor(declaration, ts.isExportDeclaration);
          const specifier = statement?.moduleSpecifier?.text;
          if (specifier && isExternal(specifier)) addExternal(specifier);
        }
        step = step.flags & ts.SymbolFlags.Alias ? checker.getImmediateAliasedSymbol(step) : undefined;
      }
      const target = unalias(symbol);
      if (!(target.flags & ts.SymbolFlags.Value)) return;
      for (const declaration of target.declarations ?? [])
        if (isLibrary(declaration)) visitFile(declaration.getSourceFile());
    };
    const visitFile = (file) => {
      if (seen.has(file)) return;
      seen.add(file);
      for (const statement of file.statements) {
        if (!ts.isImportDeclaration(statement)) continue;
        const clause = statement.importClause;
        if (!clause || clause.isTypeOnly) continue;
        const names = [];
        if (clause.name) names.push(clause.name);
        if (clause.namedBindings) {
          if (ts.isNamespaceImport(clause.namedBindings)) names.push(clause.namedBindings.name);
          else names.push(...clause.namedBindings.elements.filter((item) => !item.isTypeOnly).map((item) => item.name));
        }
        const symbols = names
          .map((name) => checker.getSymbolAtLocation(name))
          .filter((symbol) => symbol && unalias(symbol).flags & ts.SymbolFlags.Value);
        if (symbols.length === 0) continue;
        const specifier = statement.moduleSpecifier.text;
        if (isExternal(specifier)) addExternal(specifier);
        else symbols.forEach(visitSymbol);
      }
    };
    exportsOfEntry.forEach(visitSymbol);
    return peerNames.filter((name) => peers.has(name));
  }

  return {
    folders,
    read(folder) {
      const file = program.getSourceFile(entry(folder));
      const symbols = checker.getExportsOfModule(checker.getSymbolAtLocation(file));
      const entries = symbols.flatMap(readExport);
      // Radio.Group과 RadioGroup처럼 같은 컴포넌트를 두 이름으로 내보내면 한 번만 적는다.
      const targets = new Map(entries.filter((item) => item.target).map((item) => [item.target, item]));
      return {
        // 루트 배럴이 외부에 알리는 이름이다. Radio.Group은 Radio로 찾는다.
        exportNames: symbols.filter((item) => unalias(item).flags & ts.SymbolFlags.Value).map((item) => item.getName()),
        entries: entries.filter((item) => {
          const part = item.target ? undefined : targets.get(item.name);
          if (part) part.alias = item.name;
          return !part;
        }),
        peers: readPeers(symbols),
      };
    },
  };
}
