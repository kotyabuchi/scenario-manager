/**
 * 固定版components.jsのsetPropertiesへ保存済みHUG寸法の無効化を追加する案。
 * 親のcompat.mjsの版・SHA検査後に適用し、未検証の上流版には適用しない。
 */
export const patchInstancePropertyLayout = (source) => {
  const needle =
    'for (const { definition, value } of values) if (definition.type !== "VARIANT") applyProperty(this, internals, node, definition, value);';
  if (source.split(needle).length !== 2)
    throw new Error(
      'OpenPencilのsetProperties適用箇所を一意に特定できません。',
    );
  return source.replace(
    needle,
    `${needle}
            if (values.some(({ definition }) => ["TEXT", "BOOLEAN", "VARIANT"].includes(definition.type))) {
              let ancestor = scene.getNode(node.id);
              while (ancestor && ancestor.type !== "CANVAS" && ancestor.type !== "DOCUMENT") {
                if (ancestor.layoutMode !== "NONE" &&
                    (ancestor.primaryAxisSizing === "HUG" || ancestor.counterAxisSizing === "HUG") &&
                    ancestor.derivedLayout) {
                  scene.updateNode(ancestor.id, { derivedLayout: null });
                }
                ancestor = ancestor.parentId ? scene.getNode(ancestor.parentId) : undefined;
              }
            }`,
  );
};
