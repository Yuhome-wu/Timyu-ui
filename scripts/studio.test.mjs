#!/usr/bin/env node
/**
 * 工坊共用参数与导出工具的聚焦测试。
 *
 * 运行：node scripts/studio.test.mjs
 * 只用内置 node:test / node:assert，不引入依赖，也不挂载浏览器组件。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BACKGROUND_STUDIO_DEFAULTS,
  DIRECTION_OPTIONS,
  GRAINIENT_PRESETS,
  GRAINIENT_TYPES,
  MORPH_SPEED_OPTIONS,
  MORPH_SPRINGS,
  MORPH_STROKE_OPTIONS,
  MORPH_STUDIO_DEFAULTS,
  SHAPE_GRID_PRESETS,
  SHAPE_OPTIONS,
  toConfigJson,
} from '../src/design-system/fixtures/studio.fixtures.js';
import { CONSUMER_STYLE_FILES } from './verify-tokens.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const readSource = (relative) => fs.readFileSync(path.join(ROOT, relative), 'utf8');

const HEX_RE = /^#[0-9a-f]{6}$/i;
const SHAPE_IDS = new Set(SHAPE_OPTIONS);
const DIRECTION_IDS = new Set(DIRECTION_OPTIONS.map((option) => option.id));
const GRAINIENT_TYPE_IDS = new Set(GRAINIENT_TYPES.map((option) => option.id));

test('背景预设的图形、方向与配色都在渲染器可选范围内', () => {
  for (const [key, preset] of Object.entries(SHAPE_GRID_PRESETS)) {
    assert.ok(preset.label.length > 0, `${key} 缺少名称`);
    assert.match(preset.dot, HEX_RE, `${key} 的色标不是十六进制颜色`);
    assert.ok(SHAPE_IDS.has(preset.config.shape), `${key} 使用了未知图形`);
    assert.ok(DIRECTION_IDS.has(preset.config.direction), `${key} 使用了未知方向`);
    assert.match(preset.config.hoverColor, HEX_RE, `${key} 的高亮色不合法`);
    assert.ok(preset.config.speed > 0 && preset.config.speed <= 2, `${key} 速度超出滑杆范围`);
    assert.ok(preset.config.cellSize >= 20 && preset.config.cellSize <= 72, `${key} 网格尺寸超出滑杆范围`);
    assert.ok(preset.config.trail >= 0.1 && preset.config.trail <= 1, `${key} 轨迹衰减超出滑杆范围`);
    assert.equal(typeof preset.config.rainbow, 'boolean', `${key} 缺少彩虹轨迹开关`);
  }
});

test('渐变预设参数完整且可导出', () => {
  for (const [key, preset] of Object.entries(GRAINIENT_PRESETS)) {
    const { config } = preset;
    assert.ok(GRAINIENT_TYPE_IDS.has(config.type), `${key} 的渐变类型不合法`);
    assert.ok(config.colors.length >= 2, `${key} 至少需要两种取色`);
    for (const color of config.colors) assert.match(color, HEX_RE, `${key} 的取色不合法`);
    assert.ok(config.angle >= 0 && config.angle <= 360, `${key} 角度超出滑杆范围`);
    assert.ok(config.grainAmount >= 0 && config.grainAmount <= 0.3, `${key} 颗粒感超出滑杆范围`);
    assert.ok(config.silk >= 0 && config.silk <= 1, `${key} 丝绸柔顺度超出滑杆范围`);
    assert.equal(typeof config.clickSwirl, 'boolean', `${key} 缺少漩涡开关`);
    assert.equal(typeof config.lightMode, 'boolean', `${key} 缺少浅色调色开关`);
  }
});

test('两个工坊的默认值指向真实存在的预设与选项', () => {
  assert.ok(SHAPE_GRID_PRESETS[BACKGROUND_STUDIO_DEFAULTS.shapePreset], '默认图形预设不存在');
  assert.ok(GRAINIENT_PRESETS[BACKGROUND_STUDIO_DEFAULTS.grainPreset], '默认渐变预设不存在');
  assert.ok(['shape-grid', 'grainient'].includes(BACKGROUND_STUDIO_DEFAULTS.kind), '默认实验不存在');

  assert.ok(MORPH_SPRINGS[MORPH_STUDIO_DEFAULTS.springName], '默认弹簧不存在');
  assert.ok(
    MORPH_SPEED_OPTIONS.some((option) => option.factor === MORPH_STUDIO_DEFAULTS.speed),
    '默认速度不在可选项内'
  );
  assert.ok(
    MORPH_STROKE_OPTIONS.includes(MORPH_STUDIO_DEFAULTS.stroke),
    '默认描边不在可选项内'
  );
  const queue = MORPH_STUDIO_DEFAULTS.queue;
  assert.equal(new Set(queue).size, queue.length, '默认队列存在重复图标');
  assert.ok(queue.includes(MORPH_STUDIO_DEFAULTS.from), '默认起点不在队列内');
  assert.ok(queue.includes(MORPH_STUDIO_DEFAULTS.to), '默认终点不在队列内');
});

test('配置导出就是原生 JSON.stringify（缩进 2 空格）', () => {
  const payload = {
    type: 'background',
    preset: 'classic',
    params: { speed: 0.45, colors: ['#2ca59d', '#f26b3a'] },
  };
  const json = toConfigJson(payload);
  assert.equal(json, JSON.stringify(payload, null, 2));
  assert.deepEqual(JSON.parse(json), payload);
});

test('两个工坊与共用框架都在消费端样式守卫里', () => {
  for (const file of [
    'src/playground/StudioFrame.jsx',
    'src/playground/sections/BackgroundStudioSection.jsx',
    'src/playground/sections/MorphIconStudioSection.jsx',
  ]) {
    assert.ok(CONSUMER_STYLE_FILES.includes(file), `${file} 未纳入 CONSUMER_STYLE_FILES`);
    assert.ok(fs.existsSync(path.join(ROOT, file)), `${file} 不存在`);
  }
});

test('两个工坊共用同一套工具栏、全屏与导出实现', () => {
  for (const file of [
    'src/playground/sections/BackgroundStudioSection.jsx',
    'src/playground/sections/MorphIconStudioSection.jsx',
  ]) {
    const source = readSource(file);
    for (const shared of [
      'StudioToolbar',
      'StudioExport',
      'useStudioFullscreen',
      'useDocumentHidden',
      'toConfigJson',
    ]) {
      assert.ok(source.includes(shared), `${file} 没有复用 ${shared}`);
    }
  }
});

test('暂停时的可见性与剪贴板权限边界由源码约束', () => {
  const background = readSource('src/playground/sections/BackgroundStudioSection.jsx');
  // ShapeGrid 的 intro 按时间生长，暂停时永远是 0，必须显式关闭才能看到图形
  assert.ok(background.includes('intro={false}'), 'ShapeGrid 必须传 intro={false}');

  const frame = readSource('src/playground/StudioFrame.jsx');
  // 全屏不依赖被浏览器拒绝的原生 API，也不绕过剪贴板权限
  assert.equal(frame.includes('execCommand'), false, '不得用 execCommand 绕过剪贴板权限');
  assert.equal(frame.includes('requestFullscreen'), false, '全屏不得依赖原生 Fullscreen API');
  assert.ok(frame.includes('aria-modal'), '全屏层需声明为模态区域');
});
