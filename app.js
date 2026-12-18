const $ = s => document.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));

// n = رقم الختم في الجواز
const dishes = {
  kabsa:  { c: '#f7ab0a', n: 1,  file: 'KABSA_v2.0',        say: 'عدّيت حبات الرز: 4812. ليش محد غيري يعدّ؟' },
  sushi:  { c: '#ff8166', n: 2,  file: 'SUSHI.zip',         say: 'حسبت الواسابي بطارية. النظام يبكي.' },
  pizza:  { c: '#45b871', n: 3,  file: 'PIZZA_final_FINAL', say: 'دائرة، في علبة مربعة، مقطّعة مثلثات. مين راجع التصميم؟' },
  burger: { c: '#f2624a', n: 15, file: 'BURGER.stack',      say: 'شلت طبقة للفحص. طاح النظام كله.' },
};
const season = ['كبسة|الرياض', 'سوشي|طوكيو', 'بيتزا|نابولي', 'تاكو|مكسيكو سيتي', 'برياني|حيدر آباد', 'كباب|أضنة', 'طاجين|مراكش', 'كرواسون|باريس', 'بلوف|طشقند', 'كشري|القاهرة', 'بيبيمباب|سيول', 'ناسي ليماك|كوالالمبور', 'بون دي كيجو|بيلو هوريزونتي', 'أرز المانجو|بانكوك', 'برغر|نيويورك', 'شوا|مسقط', 'تورتيا|مدريد', 'فو|هانوي', 'منسف|عمّان', 'سبانكوبيتا|أثينا', 'لقيمات|دبي', 'سيفيتشي|ليما', 'ياسا|داكار', 'فيش آند تشيبس|لندن', 'مجبوس|الكويت', 'رندانغ|بادانغ', 'خاتشابوري|تبليسي', 'هريس|الدوحة', 'أسادو|بوينس آيرس', '؟؟؟|سرّي'];
const turns = [-5, 3, -2, 6, -3, 4, 2];
$('#stamps').innerHTML = season.map((s, i) => {
  const [dish, city] = s.split('|');
  return `<li style="--r:${turns[i % 7]}deg"><b>${dish}</b>${city}</li>`;
}).join('');

const hero = $('.hero'), judge = $('#judge'), score = $('#score');
const buttons = [...document.querySelectorAll('[data-dish]')];
const verdicts = {}; // أحكام الزائر في هذه الزيارة فقط
let current, busy = false;

async function feed(btn) {
  if (busy) return;
  busy = true;
  current = btn.dataset.dish;
  const d = dishes[current];
  buttons.forEach(b => b.setAttribute('aria-pressed', b === btn));
  judge.hidden = score.hidden = true;
  $('#file').textContent = d.file;
  $('#say').textContent = 'جاري تحميل النكهة…';
  hero.dataset.state = 'chew';
  await wait(1500);

  const box = hero.getBoundingClientRect(), b = btn.getBoundingClientRect();
  hero.classList.remove('pour');
  hero.style.setProperty('--x', b.left + b.width / 2 - box.left + 'px');
  hero.style.setProperty('--y', b.top + b.height / 3 - box.top + 'px');
  hero.style.setProperty('--flood', d.c);
  getComputedStyle($('.flood')).clipPath; // يبدأ الموجة من الصفر
  hero.classList.add('pour', 'col');
  hero.dataset.state = 'fed';
  $('#say').textContent = d.say;
  judge.hidden = false;
  await wait(1500);
  hero.style.setProperty('--base', d.c); // اللون الجديد يصير أرضية للصحن اللي بعده
  busy = false;
}
buttons.forEach(b => b.addEventListener('click', () => feed(b)));

judge.addEventListener('click', e => {
  const v = e.target.dataset.v;
  if (!v) return;
  const ok = v === 'stamp', d = dishes[current], stamp = $('#stamps').children[d.n - 1];
  verdicts[current] = ok;
  stamp.style.setProperty('--c', d.c);
  stamp.classList.toggle('on', ok);
  hero.dataset.state = ok ? 'fed' : '404';
  $('#file').textContent = ok ? 'STAMP_OK' : 'ERROR 404';
  $('#say').textContent = ok ? 'تم الحفظ في الذاكرة الدائمة. وش بعده؟' : 'نكهة غير معروفة. أطالب بإعادة.';
  const all = Object.values(verdicts), robo = all.filter(Boolean).length;
  $('#robo').textContent = robo;
  $('#you').textContent = all.length - robo;
  judge.hidden = true;
  score.hidden = false;
  buttons.find(b => b.dataset.dish === current).focus({ preventScroll: true, focusVisible: false });
});

$('#pill').addEventListener('click', e => {
  const on = document.documentElement.classList.toggle('zeroed');
  e.target.setAttribute('aria-pressed', on);
  e.target.textContent = on ? 'رجّع الألوان' : 'خذ الكبسولة';
  $('#pill-msg').textContent = on ? 'شبعت. بس وش كان طعم الكبسة؟' : 'رجعت الألوان. معزوم ارتاح.';
});

$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const text = `معزوم معزوم عندنا! الأكلة: ${f.get('dish').trim()}، المدينة: ${f.get('city').trim()}`;
  location.href = 'https://wa.me/966551932032?text=' + encodeURIComponent(text);
});
