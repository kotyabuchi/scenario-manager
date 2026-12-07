import { isNil } from 'ramda';
import ts from 'typescript';

import { unwrapExpression } from './dependencyProvenance';

import type { Opening } from './surfaceAdapters';

const ssrModulePath =
  /\/node_modules\/@phosphor-icons\/react\/dist\/ssr\/([A-Za-z][A-Za-z0-9]*)\.d\.ts$/u;
const iconWeights = new Set([
  'regular',
  'thin',
  'light',
  'bold',
  'fill',
  'duotone',
]);

const isDecorativeProp = (prop: ts.JsxAttributeLike) => {
  if (!ts.isJsxAttribute(prop) || !ts.isIdentifier(prop.name)) return false;
  const name = prop.name.text;
  const value = prop.initializer;
  if (isNil(value)) return name === 'aria-hidden' || name === 'mirrored';
  const input = ts.isJsxExpression(value) ? value.expression : value;
  if (isNil(input)) return false;
  const literal = unwrapExpression(input);
  const text = ts.isStringLiteral(literal) ? literal.text : undefined;
  switch (name) {
    case 'aria-hidden':
      return text === 'true' || literal.kind === ts.SyntaxKind.TrueKeyword;
    case 'mirrored':
      return (
        literal.kind === ts.SyntaxKind.TrueKeyword ||
        literal.kind === ts.SyntaxKind.FalseKeyword
      );
    case 'size':
      return !isNil(text) || ts.isNumericLiteral(literal);
    case 'weight':
      return !isNil(text) && iconWeights.has(text);
    case 'className':
    case 'color':
    case 'data-icon':
      return !isNil(text);
    default:
      return false;
  }
};

/** 固定版SSRの同名アイコンだけを、子と転送可能な属性がないSVGとして認める。 */
export const isDecorativePhosphorIcon = (
  opening: Opening,
  name: string,
  localDeclaration: ts.Declaration | undefined,
  exportedDeclaration: ts.Declaration | undefined,
) => {
  if (
    !ts.isJsxSelfClosingElement(opening) ||
    isNil(localDeclaration) ||
    !ts.isImportSpecifier(localDeclaration) ||
    isNil(exportedDeclaration) ||
    !ts.isVariableDeclaration(exportedDeclaration) ||
    isNil(exportedDeclaration.type) ||
    !ts.isTypeReferenceNode(exportedDeclaration.type) ||
    !ts.isIdentifier(exportedDeclaration.type.typeName) ||
    exportedDeclaration.type.typeName.text !== 'Icon'
  )
    return false;

  // 2.1.10の各SSRファイルは固定weightsをSSRBaseに渡す。基底の任意propsはSVGへ転送される。
  const file = exportedDeclaration
    .getSourceFile()
    .fileName.replaceAll('\\', '/');
  const stem = ssrModulePath.exec(file)?.[1];
  return (
    !isNil(stem) &&
    (name === stem || name === `${stem}Icon`) &&
    opening.attributes.properties.every(isDecorativeProp)
  );
};
