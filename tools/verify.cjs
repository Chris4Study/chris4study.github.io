const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const base = 'http://127.0.0.1:' + (process.env.PORT || 4396);
(async () => {
  require('node:fs').mkdirSync('tmp', { recursive: true });
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await b.newPage({ reducedMotion: 'reduce' });
    p.setDefaultTimeout(3000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const open = async (path) => {
      await p.goto(base + path);
      await p.waitForLoadState('networkidle');
    };
    const click = async (name) => p.getByRole('button', { name, exact: true }).first().click();
    const shot = async (name) => p.screenshot({ path: 'tmp/' + name + '.png' });
    const has = async (sel, str) =>
      assert.ok((await p.locator(sel).first().innerText()).includes(str), sel + ' missing ' + str);
    for (const width of [1440, 390, 320, 768, 1050, 1280]) {
      await p.setViewportSize({ width, height: width < 600 ? 844 : 960 });
      for (const [id, url] of [
        ['home', '/'],
        ['sc2', '/projects/sc2/#demo'],
        ['argo', '/projects/argo/#demo'],
      ]) {
        await open(url);
        if (id === 'home') {
          const frame = p.locator('.portraitFrame');
          const portrait = frame.getByRole('img', { name: '吴添强手持书本站在校园中' });
          const box = await frame.boundingBox();
          assert.ok(box && Math.abs(box.width - box.height) < 1, 'Portrait must be circular');
          assert.equal(await p.locator('.portrait button, .portrait a, .portrait dialog').count(), 0);
          assert.equal(await portrait.getAttribute('draggable'), 'false');
          await portrait.click();
          assert.equal(await p.locator('.portrait dialog').count(), 0);
        }
        if ([1440, 390].includes(width)) await shot(id + width);
        const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (overflow) errors.push([id, width, overflow]);
        if (![1440, 390].includes(width)) continue;
        if (id === 'home') {
          if (width < 600) await click('切换导航');
          await p.locator('nav a').nth(1).click();
          await p.locator('#awards summary').first().click();
          assert.ok(await p.locator('#awards details p').first().isVisible());
          const [download] = await Promise.all([
            p.waitForEvent('download'),
            p.locator('[download]').click(),
          ]);
          assert.ok(download.suggestedFilename().includes('简历'));
          continue;
        }
        if (id === 'sc2') {
          await has('.answer', '265');
          await p.locator('.explore summary').click();
          await p.locator('.chart input').fill('0');
          await has('.answer', '50');
          await p.locator('select').nth(1).selectOption('6720');
          await click('另一方呢？');
          await has('.answer', '285');
          await p.locator('.evidence summary').click();
          await has('.evidence', '3011');
          await p.locator('select').first().selectOption('D_91297');
          await click('比较双方');
          await has('.answer', '33');
          await has('.flowMap .used:nth-child(2)', '检索指标');
          await has('.answer', '多 13');
          await click('缺少帧号');
          await has('.answer', '哪一帧');
          assert.equal(await p.locator('.flowMap .used').count(), 3);
          await p.locator('select').nth(1).selectOption('6720');
          await click('补充帧号');
          await has('.answer', '37');
          await p.locator('select').nth(2).selectOption('1');
          await has('.answer', '920');
          await p.locator('.explore summary').click();
          await p.locator('.review summary').click();
          await click('Distill · 教师示范');
          await has('.model', '10000');
          await click('经济分析');
          await has('.reading', '22 增至 35');
          await click('态势推理');
          await has('.reading', '4 个蟑螂');
          await click('区间统计');
          await has('.reading', '净增 12');
          assert.equal(await p.locator('.trend circle').count(), 30);
        } else {
          await p.locator('.experiment input').fill('3');
          await has('.experiment', '62.2%');
          await click('我理解了');
          await click('第二天');
          await has('.answer', '方差');
          await click('学习提醒');
          await p.locator('input').fill('9');
          await has('.answer', '调整');
          await p.locator('input').fill('2');
          await has('.answer', '无需提醒');
          await click('异步视频生成');
          await has('.calls', '任务 ID');
        }
        await click('重新演示');
        await click('演示模式');
        await p.keyboard.press('ArrowRight');
        await has('.controls', '2 / 5');
        await p.keyboard.press('Escape');
        assert.equal(await p.locator('.full').count(), 0);
        await click('自动播放');
        await click('暂停');
        if (id === 'sc2') {
          await p.locator('.flowMap button').first().click();
          await click('下一节点');
          await has('.explain', '选择路线');
          continue;
        }
        await p.locator('#architecture .choices button').nth(2).click();
        await click('下一节点');
        assert.equal(await p.locator('.path button').nth(1).getAttribute('aria-pressed'), 'true');
      }
      console.log('tested', width);
    }
    console.log('errors', errors);
    assert.equal(errors.length, 0);
  } finally {
    await b.close();
  }
})();
