import { expect, it } from 'vitest';
import { aboutHead, aboutMain } from '../templates/about.js';

const html = aboutMain();
const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

it('başlık sitenin adıdır ve İngilizce okunur', () => {
  expect(html.match(/<h1/g)).toHaveLength(1);
  expect(html).toContain('<h1 lang="en">Shadow <br />and Bones</h1>');
});

it('ismin hikâyesi üç adımdır, düğme son adımdadır', () => {
  const steps = html.split('<div class="story__step">').slice(1);
  expect(steps.map((step) => step.match(/<h2>([^<]+)<\/h2>\s*<p>([^<]+)</).slice(1))).toEqual([
    [
      'Gölge, kimsenin görmediği tekrarlar.',
      'Canın istemediği hâlde geldiğin günler. Bırakmak üzereyken tamamladığın son set. Kimse alkışlamaz ama güç orada birikir.',
    ],
    [
      'Kemik, bütün yükü taşıyan temel.',
      'Plaka eklemek kolaydır, onu taşıyacak temeli kurmak zaman ister. Bu yüzden önce tekniği öğretir, ağırlığı sonra artırırız.',
    ],
    [
      'Burada ikisiyle de çalışırız.',
      "Temel'de hareketi öğrenir, Kuvvet'te yükü artırır, Performans'ta sınırını zorlarsın. Ağırlığı sen seçersin, antrenörün yanında olur.",
    ],
  ]);
  expect(steps.map((step) => step.includes('#programlar'))).toEqual([false, false, true]);
});

it('"Programları gör" ana sayfadaki programlara, aynı sekmede gider', () => {
  expect(html).toMatch(/<a class="button button--primary" href="%BASE_URL%#programlar">Programları gör/);
});

it('siteyi yapan: iki paragraf', () => {
  expect(text).toContain('Bu siteyi kim yaptı?');
  expect(text).toContain(
    'Ben Öznur Demiral, junior yazılım geliştiriciyim. SHADOW AND BONES GYM, kurgusal bir spor salonu için hazırladığım portfolyo projesi.',
  );
  expect(text).toContain('Fikir, yönlendirme ve kararlar bana ait. Kodu ve 3D modeli Claude Code ile geliştirdim.');
});

it('site dışına giden iki bağlantı yeni sekmede açılır ve bunu ekran okuyucuya söyler', () => {
  const links = [...html.matchAll(/<a class="button button--([a-z]+)" href="(https:[^"]+)" target="_blank" rel="noopener">([\s\S]*?)<\/a>/g)];
  expect(links.map(([, kind, href]) => [kind, href])).toEqual([
    ['primary', 'https://demiraloznur.github.io/'],
    ['secondary', 'https://www.linkedin.com/in/%C3%B6znur-demiral-27ba5334b'],
  ]);
  for (const [, , , content] of links) expect(content).toContain('(yeni sekmede açılır)');
});

it('sayfanın kendi başlığı ve paylaşım adresi vardır', () => {
  expect(aboutHead()).toContain('<title>Hakkımızda | SHADOW AND BONES GYM</title>');
  expect(aboutHead()).toMatch(/og:url" content="[^"]+\/hakkimizda\/"/);
  expect(aboutHead()).toContain('paylasim.jpg');
});
