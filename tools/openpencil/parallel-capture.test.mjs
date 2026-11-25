import { sha256, stableJson } from './lib.mjs';
import { captureParallel } from './parallel-capture.mjs';

import assert from 'node:assert/strict';
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';

const root = resolve(import.meta.dirname, '../..');
const generated = 'docs/designs/openpencil/generated';
const json = async (file) =>
  JSON.parse(await readFile(join(root, file), 'utf8'));

// 実行にはproject.jsonのStorybookが必要。通常のdesign:testとは分ける。
test(
  '名前が重なるButtonとIconButtonを別コピーで各1件だけ採取し、親が2件を統合する',
  { timeout: 180000 },
  async () => {
    const contract = await json(`${generated}/panda.contract.json`);
    const manifest = await json(`${generated}/manifest.json`);
    const font = await json('docs/designs/openpencil/font.json');
    const project = structuredClone(contract.project);
    project.components = ['Button', 'IconButton'].map((name) => {
      const component = project.components.find((item) => item.name === name);
      assert.ok(component);
      return { ...component, captures: component.captures.slice(0, 1) };
    });
    project.viewports = { desktop: project.viewports.desktop };
    const runtime = join(root, 'tools/openpencil/runtime');
    const fixture = await mkdtemp(join(runtime, 'prefix-capture-'));
    const originalIndex = sha256(
      await readFile(join(root, 'tools/openpencil/captures/index.json')),
    );
    const put = async (file, value) => {
      await mkdir(dirname(join(fixture, file)), { recursive: true });
      await writeFile(join(fixture, file), value);
    };
    const copy = async (file) => {
      await mkdir(dirname(join(fixture, file)), { recursive: true });
      await copyFile(join(root, file), join(fixture, file));
    };
    try {
      const scopedContract = stableJson({ ...contract, project });
      const contractSha256 = sha256(scopedContract);
      for (const file of Object.keys(manifest.files))
        if (file !== 'panda.contract.json') await copy(`${generated}/${file}`);
      await put(`${generated}/panda.contract.json`, scopedContract);
      await put(
        `${generated}/manifest.json`,
        stableJson({
          ...manifest,
          contractSha256,
          compatibilitySha256: sha256(stableJson(project)),
          files: { ...manifest.files, 'panda.contract.json': contractSha256 },
        }),
      );
      await copy('docs/designs/openpencil/font.json');
      await copy(font.file);
      await put(
        'package.json',
        stableJson({ name: 'capture-scope-test', type: 'module' }),
      );
      await captureParallel({
        root: fixture,
        project,
        generated: join(fixture, generated),
      });
      const result = JSON.parse(
        await readFile(
          join(fixture, 'tools/openpencil/captures/index.json'),
          'utf8',
        ),
      );
      assert.deepEqual(
        result.captures.map((entry) => entry.key),
        [
          `Button/${project.components[0].captures[0].id}/desktop`,
          `IconButton/${project.components[1].captures[0].id}/desktop`,
        ],
      );
      assert.ok(result.captures.every((entry) => entry.webParity.passed));
      assert.equal(
        sha256(
          await readFile(join(root, 'tools/openpencil/captures/index.json')),
        ),
        originalIndex,
      );
    } finally {
      assert.equal(dirname(fixture), runtime);
      assert.ok(fixture.startsWith(join(runtime, 'prefix-capture-')));
      await rm(fixture, { recursive: true, force: true });
    }
  },
);
