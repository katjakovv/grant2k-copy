'use strict';
const products = DATA.products;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external=(url,text,cls='')=>`<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${text}</a>`;
const marketplaces = [
  {key:'ozon', name:'Ozon', storeUrl:'https://www.ozon.ru/search/?text=GRANT+2К+%2F+Грант+2К&from_global=true'},
  {key:'vi', name:'ВсеИнструменты', storeUrl:'https://www.vseinstrumenti.ru/search/?what=GRANT+2К/ГРАНТ+2К'}
];
function marketIcon(key) {
  return `<img loading="lazy" src="assets/market-${key}.png?v=2e06763-d3e1121" width="28" height="28" alt="">`;
}
function productMarkets(product){
  return marketplaces.filter(({key})=>Boolean(product[key]));
}
for (const {key,storeUrl} of marketplaces) {
  for(const inline of document.querySelectorAll('[data-market-link="'+key+'"]')){if(storeUrl){inline.href=storeUrl;inline.target='_blank';inline.rel='noopener'}}
  const card = document.querySelector('[data-market="'+key+'"]');
  card.querySelector('strong').insertAdjacentHTML('afterbegin',marketIcon(key));
  if (storeUrl) {
    card.href = storeUrl;
    card.target = '_blank';
    card.rel = 'noopener';
  } else {
    card.setAttribute('aria-disabled','true');
  }
}
const scrollBehavior = () => matchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'instant';
const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function jump(el){el.scrollIntoView({behavior:scrollBehavior(),block:'start'})}
let lastFocus;
// Claude, шаг 18: при открытии фокус — на заголовок окна, если он есть (ТЗ 3: «фокус переходит на заголовок нового шага»), иначе на «Закрыть»
function openDialog(dialog){lastFocus=document.activeElement;dialog.showModal();const t=dialog.querySelector('h2[tabindex="-1"]');(t||$('.modal-close',dialog)).focus({preventScroll:true})}
$$('dialog:not(#cookie-prefs)').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});d.addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})})});
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('.menu-toggle').onclick=()=>{const state=!$('#nav').classList.contains('open');$('#nav').classList.toggle('open',state);$('.menu-toggle').setAttribute('aria-expanded',state)};
$$('#nav a').forEach(a=>a.onclick=()=>{$('#nav').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false')});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){$('#nav').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');$('.menu-toggle').focus()}});
// Hero carousel: a manual selection resets the five-second interval.
const tabletLayout = matchMedia('(min-width: 768px)');
function placeProductControls() {
  const actions = $('.hero .actions');
  const prev = $('#prev'), next = $('#next');
  if (!tabletLayout.matches) {
    $('.hero-product').after(actions); // Claude, шаг 1: на телефоне кнопки под упаковкой, как во фрейме Miro
    $('.hero-stage').append(prev, next);
  } else {
    $('.hero-copy').append(actions);
    $('#dots').before(prev);
    $('#dots').after(next);
  }
}
placeProductControls();
tabletLayout.addEventListener('change', placeProductControls);
let heroIndex=2,paused=motion(),heroTimer;
$('#dots').innerHTML=products.map((p,i)=>`<button class="dot" data-slide="${i}" aria-label="Показать ${esc(p.name)}" aria-pressed="${i===heroIndex}"></button>`).join('');
function hero(){const p=products[heroIndex];$('.hero-crop').dataset.product=p.id;$('.hero-crop').setAttribute('aria-label',`Открыть ${p.name} в каталоге`);$('#hero-image').src=`assets/hero-cans-${p.id}.webp`;$('.hero-crop').style.setProperty('--packshot',`url("${$('#hero-image').src}")`);$('#hero-image').alt=`Комплект ${p.name}: упаковки продукта`;$('#hero-caption').textContent=p.name+' · '+p.kind;$$('.dot').forEach((b,i)=>b.setAttribute('aria-pressed',i===heroIndex))}
function timer(){clearInterval(heroTimer);if(!paused)heroTimer=setInterval(()=>{if(!document.hidden&&!$('dialog[open]')){heroIndex=(heroIndex+1)%products.length;hero()}},5000)}
function slide(i){heroIndex=(i+products.length)%products.length;hero();timer()}
$('#prev').onclick=()=>slide(heroIndex-1);$('#next').onclick=()=>slide(heroIndex+1);$$('.dot').forEach(b=>b.onclick=()=>slide(+b.dataset.slide));hero();timer();
/* Claude, шаг 2: старое раскрытие «Смотреть до и после» заменено карточками применения (см. блок apps ниже) */
// Grid expansion is inserted after the last card in the selected visual row.
let filter='Все',selected=null;
const productSpecs = {
  "211": {
    "area": "≈ 11 м² в 2 слоя по 50 мкм",
    "kit": "Основа и отвердитель ЭПО 211 GRANT2K",
    "groups": {
      "Как смешать": {
        "Основа и отвердитель": "Для ЭПО 211 GRANT2K — 100:14 по массе или 100:23,8 по объёму.",
        "После смешивания": "Выдержать 3 минуты. Использовать в течение 4 часов при +20 °C.",
        "Разбавитель": "ЭПР 200 указан в техописании. Комплектацию уточните у продавца."
      },
      "Как наносить": {
        "Основания": "Чёрные металлы и бетон.",
        "Грунтование": "Можно использовать как самостоятельное покрытие внутри помещений и на улице или как грунт под финишную эмаль PUR 232. Внутри помещений самостоятельное покрытие наносят в два слоя общей толщиной от 80 мкм.",
        "Инструмент": "Кисть, пневматическое или безвоздушное распыление.",
        "Температура": "Рекомендуемая температура воздуха +5 °C. Основа перед смешиванием от +15 до +25 °C, готовый грунт от +15 °C.",
        "Слои и расход": "1–2 слоя. Теоретический расход — 250 г/м² при сухой толщине 100 мкм.",
        "Степень блеска": null,
        "Расчёт площади": "Около 11 м² в 2 слоя по 50 мкм. Расчёт для 2,74 кг основы с отвердителем, без потерь."
      },
      "Сушка и готовность": {
        "Между слоями": "При нанесении «мокрый по мокрому» выдержать 2 часа. Следующее покрытие при +20 °C — через 2 часа, максимум через 90 дней.",
        "Сушка при +20 °C": "При 60 мкм до отлипа — 2 часа, до степени 3 — 4 часа.",
        "Окончательная твёрдость": "7 суток.",
        "Начало эксплуатации": null
      }
    }
  },
  "232": {
    "area": "≈ 8,5 или 9,2 м² в 2 слоя по 50 мкм",
    "kit": "Основа и отвердитель",
    "groups": {
      "Как смешать": {
        "Основа и отвердитель": "5:1 по массе или 4:1 по объёму.",
        "После смешивания": "Выдержать 15 минут. Использовать в течение 6 часов при +20 °C.",
        "Разбавитель": "ПУР 230 указан в техописании. Комплектацию уточните у продавца."
      },
      "Как наносить": {
        "Основания": "Металл, дерево, бетон и стеклопластик.",
        "Грунтование": "Сталь, чугун, алюминий, оцинковку, бетон и дерево предварительно грунтуют. Для подготовленного металла подойдёт УниЭпокс 211, его приобретают отдельно. Стеклопластик шлифуют до равномерной матовости.",
        "Инструмент": "Кисть, валик, пневматическое или безвоздушное распыление.",
        "Температура": "Воздух от +10 до +30 °C, эмаль от +15 °C.",
        "Слои и расход": "Рекомендованная сухая толщина 40–80 мкм. Теоретический расход — 240 г/м² при 100 мкм. Отдельным оттенкам могут понадобиться дополнительные слои.",
        "Рекомендованное число слоёв": null,
        "Степень блеска": "Глянцевая, показатель блеска 70.",
        "Расчёт площади": "При 2 слоях по 50 мкм — около 8,5 м² из 2,04 кг или 9,2 м² из 2,21 кг. Расчёт по массе основы с отвердителем, без потерь."
      },
      "Сушка и готовность": {
        "Между слоями": "При нанесении «мокрый по мокрому» — 15 минут. Следующее покрытие при +20 °C — минимум через 30 минут.",
        "Сушка при +20 °C": "При 40 мкм до отлипа — 2 часа, до степени 3 — 6 часов, до степени 6 — 10 часов.",
        "Окончательная твёрдость": "7 суток.",
        "Начало эксплуатации": null
      }
    }
  },
  "222": {
    "area": "≈ 9,5–10,3 м² в два слоя по 40 мкм",
    "kit": "Основа и отвердитель",
    "groups": {
      "Как смешать": {
        "Основа и отвердитель": "Отвердитель УР-2К ИП 222.50. На 100 частей основы — 15,3 части отвердителя по массе или 20 частей по объёму. Вводите отвердитель небольшими порциями при постоянном перемешивании.",
        "После смешивания": "Смесь готова к нанесению через 15 минут. Жизнеспособность при +20 °C — 6 часов.",
        "Разбавитель": "При необходимости доведите смесь до рабочей вязкости разбавителем ПУР 230. Использовать универсальные разбавители запрещено."
      },
      "Как наносить": {
        "Основания": "Металл, дерево и стеклопластик.",
        "Грунтование": "Наносят на подготовленную поверхность без отдельного грунта. Для полуглянцевой версии на стали также предусмотрена система с УниЭпокс 211.",
        "Инструмент": "Пневматическое или безвоздушное распыление. Для небольших участков — кисть или валик.",
        "Температура материала": "Грунт-эмаль — не ниже +15 °C. Температура поверхности должна быть минимум на 3 °C выше точки росы.",
        "Температура воздуха": "Рекомендуется от +10 °C при относительной влажности до 80 %. При +5 °C нанесение допускается только в технически обоснованных случаях при обеспечении требуемого качества покрытия.",
        "Слои и расход": "Рекомендуемая толщина сухой плёнки — 40–60 мкм. Теоретический расход при толщине 40 мкм — 115 г/м². Для отдельных оттенков могут потребоваться дополнительные слои.",
        "Степень блеска": "Полуглянцевая (50).",
        "Площадь комплекта": "При нанесении в два слоя по 40 мкм расход составит 230 г/м². Теоретическая площадь для 2,19 кг — около 9,5 м², для 2,38 кг — около 10,3 м². Расчёт без потерь при нанесении."
      },
      "Сушка и готовность": {
        "Между слоями": "При нанесении «мокрым по мокрому» выдержите 5–10 минут. Следующее покрытие при +20 °C можно наносить минимум через 4 часа.",
        "Сушка при толщине 40 мкм": "При +20 °C до отлипа — 2 часа, до степени 3 по ГОСТ — 5 часов. При +60 °C оба показателя — 30 минут.",
        "Окончательная твёрдость": "7 суток.",
        "Транспортировка": "Срок до перевозки окрашенного изделия в ТО не указан. Компоненты перевозите в плотно закрытой таре. Для основы и отвердителя температурный диапазон от +5 до +35 °C, для разбавителя — от −40 до +40 °C. Основу и отвердитель допускается перевозить при температуре до −30 °C не более месяца.",
        "Начало эксплуатации": null
      }
    }
  },
  "mat": {
    "area": "≈ 9,5–10,3 м² в два слоя по 40 мкм",
    "kit": "Основа и отвердитель",
    "groups": {
      "Как смешать": {
        "Основа и отвердитель": "Отвердитель УР-2К ИП 222.10. На 100 частей основы — 15,3 части отвердителя по массе или 20 частей по объёму. Вводите отвердитель небольшими порциями при постоянном перемешивании.",
        "После смешивания": "Смесь готова к нанесению через 15 минут. Жизнеспособность при +20 °C — 6 часов.",
        "Разбавитель": "При необходимости доведите смесь до рабочей вязкости разбавителем ПУР 230. Использовать универсальные разбавители запрещено."
      },
      "Как наносить": {
        "Основания": "Металл, дерево и стеклопластик.",
        "Грунтование": "Наносят на подготовленную поверхность без отдельного грунта.",
        "Инструмент": "Пневматическое или безвоздушное распыление. Для небольших участков — кисть или валик.",
        "Температура материала": "Грунт-эмаль — не ниже +15 °C. Температура поверхности должна быть минимум на 3 °C выше точки росы.",
        "Температура воздуха": "Рекомендуется от +10 °C при относительной влажности до 80 %. При +5 °C нанесение допускается только в технически обоснованных случаях при обеспечении требуемого качества покрытия.",
        "Слои и расход": "Рекомендуемая толщина сухой плёнки — 40–60 мкм. Теоретический расход при толщине 40 мкм — 115 г/м². Для отдельных оттенков могут потребоваться дополнительные слои.",
        "Степень блеска": "Матовая (10).",
        "Площадь комплекта": "При нанесении в два слоя по 40 мкм расход составит 230 г/м². Теоретическая площадь для 2,19 кг — около 9,5 м², для 2,38 кг — около 10,3 м². Расчёт без потерь при нанесении."
      },
      "Сушка и готовность": {
        "Между слоями": "При нанесении «мокрым по мокрому» выдержите 5–10 минут. Следующее покрытие при +20 °C можно наносить минимум через 4 часа.",
        "Сушка при толщине 40 мкм": "При +20 °C до отлипа — 2 часа, до степени 3 по ГОСТ — 5 часов. При +60 °C оба показателя — 30 минут.",
        "Окончательная твёрдость": "7 суток.",
        "Транспортировка": "Срок до перевозки окрашенного изделия в ТО не указан. Компоненты перевозите в плотно закрытой таре. Для основы и отвердителя температурный диапазон от +5 до +35 °C, для разбавителя — от −40 до +40 °C. Основу и отвердитель допускается перевозить при температуре до −30 °C не более месяца.",
        "Начало эксплуатации": null
      }
    }
  },
  "kovka": {
    "area": "≈ 8,4 м² в 2 слоя общей толщиной 90 мкм",
    "kit": "Основа, отвердитель и активатор текстуры",
    "groups": {
      "Как смешать": {
        "Основа и отвердитель": "3,7:1 по массе или 3:1 по объёму.",
        "Активатор текстуры": "Добавить 10 % от общей массы основы и отвердителя. Перемешивать 2–5 минут.",
        "После смешивания": "Выдержать 5–10 минут. Использовать в течение 1,5 часа при +20 °C."
      },
      "Как наносить": {
        "Основания": "Металл, дерево, бетон, стеклопластик и керамика.",
        "Грунтование": "На подготовленный металл первым наносят тонкий слой самой грунт-эмали.",
        "Инструмент": "Кисть, валик или пневматическое распыление. При распылении рисунок выражен сильнее.",
        "Температура": "Воздух от +5 до +30 °C, материал от +15 °C.",
        "Слои и расход": "2–3 слоя. Первый тонкий, второй формирует рисунок. Теоретический расход — 200 г/м² при сухой толщине 90 мкм.",
        "Степень блеска": "Глянцевая с молотковым эффектом.",
        "Расчёт площади": "Около 8,4 м² в 2 слоя при общей сухой толщине 90 мкм. Расчёт для 1,67 кг готовой смеси, без потерь."
      },
      "Сушка и готовность": {
        "Между слоями": "30–60 минут перед вторым слоем и столько же перед третьим, если он нужен.",
        "До отлипа": null,
        "Сушка при +20 °C": "При 90 мкм оклеивание возможно через 8 часов, сборка — через 16 часов.",
        "Окончательная твёрдость": "7 суток.",
        "Начало эксплуатации": null
      }
    }
  }
};
function visibleProducts(){return products.filter(p=>filter==='Все'||p.category===filter)}
const catalogSurfaces={
  '211':'Для чёрных металлов и бетона',
  '232':'Для металла, дерева, бетона и стеклопластика',
  '222':'Для металла, дерева и стеклопластика',
  mat:'Для металлических изделий',
  kovka:'Для металла, дерева, бетона, стеклопластика и керамики'
};
const catalogCounts={'211':'светло-серый','232':'70+ RAL','222':'100+ RAL',mat:'50+ RAL',kovka:'18 оттенков'};
const finishes={'211':'Грунт','232':'Глянец','222':'Полуглянец',mat:'Матовая',kovka:'Молотковая'};
function catalogPalette(p){
  const colours=productColours[p.id];
  if(!colours[0].code)return colours;
  const order=new Map(shadeGroups.join(' ').split(' ').map((code,index)=>[code,index]));
  return [...colours].sort((a,b)=>(order.get(String(a.code))??Infinity)-(order.get(String(b.code))??Infinity));
}
function previewShades(colours){
  if(colours.length<=4)return colours;
  const channels=c=>[1,3,5].map(i=>parseInt(c.hex.slice(i,i+2),16));
  const rgb=colours.map(channels);
  const picks=[0];
  while(picks.length<4){
    const distance=rgb.map((v,i)=>picks.includes(i)?-1:Math.min(...picks.map(j=>
      v.reduce((sum,x,k)=>sum+(x-rgb[j][k])**2,0))));
    picks.push(distance.indexOf(Math.max(...distance)));
  }
  return picks.map(i=>colours[i]);
}
function catalogPhoto(p){return 'assets/hero-pack-'+p.id+'.webp'}
const catalogType={'211':'Грунт','232':'Эмаль','222':'Грунт-эмаль',mat:'Грунт-эмаль',kovka:'Грунт-эмаль'};
const catalogShort={'211':'УниЭпокс 211','232':'PUR 232','222':'ИП 222',mat:'ИП 222',kovka:'Ковка'};
const catalogFinish={'211':'','232':'Глянцевая','222':'Полуглянцевая',mat:'Матовая',kovka:'Молотковый эффект'};
function ruPlural(n,one,few,many){const a=n%10,b=n%100;return a===1&&b!==11?one:a>=2&&a<=4&&(b<12||b>14)?few:many}
function catalog(){
  const grid=$('#catalog-grid');
  // Claude, шаг 4: витрина по Miro — порядок, тип, короткое название, финиш, число оттенков из палитры
  const order=['211','232','222','mat','kovka']; // УниЭпокс первым — решение Кати 24.11
  const list=visibleProducts().slice().sort((x,y)=>order.indexOf(x.id)-order.indexOf(y.id));
  const total=$('#catalog-total');if(total)total.textContent=list.length+' '+ruPlural(list.length,'продукт','продукта','продуктов');
  grid.innerHTML=list.map(p=>{
    const cols=productColours[p.id]||[],n=cols.length;
    const shades=n>1?n+' '+ruPlural(n,'оттенок','оттенка','оттенков'):(cols[0]?cols[0].name:'');
    const dots=previewShades(cols).map(c=>`<i style="background:${esc(c.hex)}"></i>`).join('');
    return `<button type="button" class="product-card pc" data-product="${p.id}" data-tone="${p.id}" aria-expanded="false">
      <span class="pack-shot"><img src="${catalogPhoto(p)}" width="1400" height="1000" loading="lazy" decoding="async" alt=""></span>
      <span class="pc-body"><span class="pc-type">${esc(catalogType[p.id])}</span><strong class="pack-name">${esc(catalogShort[p.id])}</strong><span class="pc-finish">${esc(catalogFinish[p.id])}</span>
      <span class="pack-foot"><span class="shade-summary"><span aria-hidden="true">${dots}</span>${esc(shades)}</span><span class="pack-arrow" aria-hidden="true"></span></span></span></button>`;
  }).join('');
  if(filter==='Все'){
    grid.insertAdjacentHTML('beforeend','<article class="catalog-help"><h3>Не знаете, что выбрать?</h3><p>Ответьте на несколько вопросов — покажем материал или систему для вашей задачи.</p><button type="button" class="btn">Подобрать покрытие</button></article>');
    grid.querySelector('.catalog-help button').onclick=e=>{answers={};quizPreset=null;history=[];quizStep='material';quizReset();startAttempt();renderQuiz();openDialog($('#quiz'));$('#quiz').addEventListener('close',()=>{if(e.target.isConnected)e.target.focus({preventScroll:true})},{once:true})};
  }
  $$('.product-card',grid).forEach(card=>card.onclick=()=>detail(card.dataset.product));
  if(selected)renderDetail();
}
function detail(id,origin){selected=id;renderDetail(origin)}

const productTitles = {
  '211':['Эпоксидный грунт','УниЭпокс 211'],
  '232':['Глянцевая эмаль','PUR 232'],
  '222':['Полуглянцевая грунт-эмаль','ИП 222'],
  mat:['Матовая грунт-эмаль','ИП 222 матовая'],
  kovka:['Молотковая грунт-эмаль','Ковка']
};
const shadeGroups = [
  "7021 9004 9017 9011 8022 9005",
  "7047 7035 7044 7038 7032 9006 7040 7004 7001 7036 7045 7042 7046 7000 7023 7037 7002 7005 7031 7012 7011 7015 7043 7024 7022 7026 7016 7010",
  "8023 8000 8004 8025 8002 8024 7008 8008 8012 8011 8019 8014 8017 8016",
  "6019 6027 6034 6021 6039 6018 6033 6017 6025 6010 6032 6024 6001 6003 6037 6002 6029 6014 6012 6016 6026 6007 6005",
  "5024 5023 5012 5015 5018 5000 5017 5005 5019 5022 5010 5002 5021 5003 5001 5008 5013 5011 5004",
  "3028 2002 3031 3020 3016 3000 3001 3002 3003 3011 3009 3004 3005",
  "9016 9003 9010 9001 1013 9002 1015 9018",
  "1014 1000 1001 1002 1019 1020 1011",
  "1018 1033 1012 1028 1003 1023 1021 1037 1007 1004 1006 1005 1027",
  "1017 1034 2008 2010 2011 2000 2009 2004",
  "3015 3014 3012 4005 4007"
];

function productShopLinks(product, className){
  return productMarkets(product).map(({key,name,storeUrl})=>{
    const direct=product[key];
    return `<a class="${className}" href="${esc(direct||storeUrl)}" target="_blank" rel="noopener" aria-label="${esc((direct?'Посмотреть товар на ':'Найти товар на ')+name)}">${marketIcon(key)}${esc(name)}</a>`;
  }).join('');
}
function cdBuy(p){
  // Катя 26.11: одна кнопка «Купить» — в окне сразу и маркетплейсы, и магазины; рядом «В избранное»
  return `<a class="cd-purchase" href="#buy" role="button" data-dealer-product="${p.id}">Купить</a>${sysOK?`<button type="button" class="cd-save" aria-pressed="false">${favLabel(false)}</button>`:''}`;
}
function cdItems(p){return [{product:p.id}]}
function cdSaveState(msg){
  const panel=$('#product-detail');if(!panel)return;const p=products.find(x=>x.id===panel.dataset.tone);
  const b=$('.cd-save',panel),note=$('.cd-saved',panel);if(!p)return;
  if(!b){note.innerHTML='';return}
  const items=cdItems(p),saved=!!items&&(sysExists(items)||(p.id==='232'&&sysExists(cdPair(items))));
  b.innerHTML=favLabel(saved);b.setAttribute('aria-pressed',String(saved));b.classList.toggle('is-saved',saved);
  note.innerHTML=favNote(msg,saved,'cd-ms');
  const ms=$('.cd-ms',note);if(ms)ms.onclick=()=>openMySystems();
  cdPrimerState();
}
// Claude, шаг 15: предложение грунта и «Система собрана» (ТЗ 8.3; Miro «Каталог · попап «Сохранить выбор»» 2 и 3)
// В каталоге нет сведений об основании, поэтому грунт предлагаем только к PUR 232; для ИП 222 потребность зависит от основания (ТЗ 2)
const cdPrimerOff=new Set(); // «Не нужно» — до перезагрузки страницы
const cdPair=items=>[{product:'211'},...items];
function cdPrimerState(){
  const panel=$('#product-detail');if(!panel)return;const box=$('.cd-primer',panel);if(!box)return;
  const p=products.find(x=>x.id===panel.dataset.tone),items=cdItems(p);
  const show=(html,mode)=>{box.innerHTML=html;box.hidden=!html;panel.classList.toggle('has-primer',!!html);box.dataset.mode=mode||''};
  if(!sysOK||!items)return show('');
  const pic=id=>`<span class="cp-pic"><img loading="lazy" src="${catalogPhoto({id})}" alt=""></span>`;
  if(p.id==='232'){
    const pair=cdPair(items);
    if(sysExists(pair))return show(`<p class="cp-title"><span class="cp-ok" aria-hidden="true"><span class="icon-check"></span></span>Грунт и эмаль в избранном</p>
      <ol class="cp-list"><li>${pic('211')}<span>Грунт УниЭпокс 211</span></li><li>${pic('232')}<span>Эмаль PUR 232</span></li></ol>
      <div class="cp-acts"><button type="button" class="cp-ask">Купить оба</button><button type="button" class="cp-open">Открыть избранное</button></div>`,'done');
    if(sysExists(items)&&!cdPrimerOff.has(sysSig(items)))return show(`<p class="cp-title">Под эту эмаль нужен грунт</p>
      <div class="cp-offer">${pic('211')}<div class="cp-name"><strong>УниЭпокс 211</strong><span>Эпоксидный грунт под PUR 232</span></div>
      <div class="cp-btns"><button type="button" class="cp-add">+ Добавить в избранное</button><button type="button" class="cp-no">Не нужно</button></div></div>`,'offer');
    return show('');
  }
  if(p.id==='211'&&sysExists(items))return show(`<p class="cp-title">Грунт в избранном. Какой финиш нанести сверху?</p>
    <div class="cp-acts"><button type="button" class="cp-finish">Подобрать финиш</button></div>`,'finish');
  show('');
}
document.addEventListener('click',e=>{
  const t=e.target.closest('.cd-primer button');if(!t)return;
  const panel=$('#product-detail'),p=products.find(x=>x.id===panel?.dataset.tone);if(!p)return;const items=cdItems(p);
  if(t.classList.contains('cp-add')&&items){
    // запись «эмаль» превращается в систему из двух материалов, грунт первым
    const pair=cdPair(items),k=sysSig(items),list=sysRead(),i=list.findIndex(s=>sysValid(s)&&sysSig(s.items)===k&&s.id!==sysPending?.rec.id);
    if(!sysExists(pair)&&i>=0){list[i]={...list[i],items:pair,savedAt:new Date().toISOString()};if(!sysWrite(list)){cdSaveState('error');return}}
    sysChanged();sysPulse();$('.cd-primer .cp-open',panel)?.focus({preventScroll:true});
  }else if(t.classList.contains('cp-no')){cdPrimerOff.add(sysSig(items));cdPrimerState();panel.querySelector('.cd-apply details summary')?.focus({preventScroll:true})}
  else if(t.classList.contains('cp-open'))openMySystems();
  else if(t.classList.contains('cp-ask'))goBuy(['211','232']);
  else if(t.classList.contains('cp-finish')){answers={};quizPreset=null;history=[];quizStep='material';quizReset();startAttempt();renderQuiz();openDialog($('#quiz'))}
});
const productDocs={"211": [["ТО", "Техническое описание", "assets/211.pdf", "PDF, 0,4 МБ"], ["ДС", "Декларация о соответствии", "assets/211-ds.pdf", "PDF, 0,9 МБ"], ["ПБ", "Паспорт безопасности", "assets/211-pb.pdf", "PDF, 1,4 МБ"], ["СГР", "Свидетельство о госрегистрации", "assets/211-sgr.pdf", "PDF, 4,9 МБ"]], "232": [["ТО", "Техническое описание", "assets/232.pdf", "PDF, 0,3 МБ"], ["ДС", "Декларация о соответствии", "assets/232-ds.pdf", "PDF, 0,5 МБ"], ["ПБ", "Паспорт безопасности", "assets/232-pb.pdf", "PDF, 1,4 МБ"], ["СГР", "Свидетельство о госрегистрации", "assets/232-sgr.pdf", "PDF, 5,6 МБ"]], "222": [["ТО", "Техническое описание", "assets/222.pdf", "PDF, 0,3 МБ"], ["ДС", "Декларация о соответствии", "assets/222-ds.pdf", "PDF, 0,5 МБ"], ["ПБ", "Паспорт безопасности", "assets/222-pb.pdf", "PDF, 1,4 МБ"], ["СГР", "Свидетельство о госрегистрации", "assets/222-sgr.pdf", "PDF, 1,7 МБ"]], "mat": [["ТО", "Техническое описание", "assets/mat.pdf", "PDF, 0,3 МБ"], ["ДС", "Декларация о соответствии", "assets/222-ds.pdf", "PDF, 0,5 МБ"], ["ПБ", "Паспорт безопасности", "assets/mat-pb.pdf", "PDF, 1,4 МБ"], ["СГР", "Свидетельство о госрегистрации", "assets/222-sgr.pdf", "PDF, 1,7 МБ"]], "kovka": [["ТО", "Техническое описание", "assets/kovka.pdf", "PDF, 0,6 МБ"], ["ДС", "Декларация о соответствии", "assets/kovka-ds.pdf", "PDF, 0,5 МБ"], ["СГР", "Свидетельство о госрегистрации", "assets/kovka-sgr.pdf", "PDF, 1,0 МБ"]]};
function docTiles(id){const list=productDocs[id]||[];return list.length?`<ul class="doc-tiles">${list.map(([abbr,name,href,meta])=>`<li><a class="doc-tile" href="${esc(href)}" target="_blank" rel="noopener"><span class="doc-abbr" aria-hidden="true">${esc(abbr)}</span><span class="doc-name">${esc(name)}<small>${esc(meta)}</small></span></a></li>`).join('')}</ul>`:''}
function technicalGroups(product){
  return Object.entries(productSpecs[product.id].groups).map(([title,fields])=>{
    const rows=Object.entries(fields).filter(([,value])=>value!=null).map(([label,value])=>
      `<div><dt>${esc(label)}</dt><dd>${esc(typeof value==='string'?value:value.missing)}</dd></div>`).join('');
    return `<details><summary>${esc(title)}</summary><dl>${rows}</dl></details>`;
  }).join('');
}
function placeCatalogPanel(panel){
  const grid=$('#catalog-grid'), items=[...grid.children].filter(el=>el!==panel);
  const card=items.find(el=>el.dataset.product===selected);
  if(!card)return;
  const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const last=items[Math.min(items.length-1,(Math.floor(items.indexOf(card)/cols)+1)*cols-1)];
  if(last.nextElementSibling!==panel)last.after(panel);
}
// Claude, шаг 15: подробная карточка — окно на компьютере, нижний лист на телефоне (ТЗ 8, 9; Miro «Каталог · попап», «Каталог · телефон · итог»)
const pdDialog=document.createElement('dialog');pdDialog.id='product-dialog';pdDialog.tabIndex=-1;pdDialog.setAttribute('aria-labelledby','detail-title');
pdDialog.innerHTML='<div class="pd-handle" aria-hidden="true"><span></span></div><div class="pd-body"></div>';
$('#catalog').append(pdDialog); // внутри секции — действуют стили #catalog
const pdPhone=()=>!tabletLayout.matches;
let pdReturn=null;
pdDialog.addEventListener('click',e=>{if(e.target!==pdDialog)return;const r=pdDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pdDialog.close()});
pdDialog.addEventListener('close',()=>{
  if(pdDialog.open)return; // карточку уже открыли снова — запоздавшее событие закрытия не трогает её
  const id=selected;selected=null;$('#product-detail')?.remove();pdDialog.style.transform='';
  $$('#catalog-grid .product-card').forEach(c=>c.setAttribute('aria-expanded','false'));
  const back=pdReturn?.isConnected&&pdReturn.closest('#catalog-grid')?pdReturn:$(`#catalog-grid .product-card[data-product="${id}"]`);
  pdReturn=null;back?.focus({preventScroll:true});
});
function renderDetail(origin){
  $('#product-detail')?.remove();
  const cards=$$('#catalog-grid .product-card');
  for(const card of cards){
    const open=card.dataset.product===selected;
    card.setAttribute('aria-expanded',String(open));
    if(open)card.setAttribute('aria-controls','product-detail');else card.removeAttribute('aria-controls');
  }
  if(!selected){if(pdDialog.open)pdDialog.close();return}
  const p=products.find(p=>p.id===selected),[kind,title]=productTitles[p.id],spec=productSpecs[p.id];
  const [area,condition]=typeof spec.area==='string'?spec.area.split(' в '):[];
  const panel=document.createElement('article');
  panel.id='product-detail';panel.className='product-detail';panel.dataset.tone=p.id;
  panel.setAttribute('aria-labelledby','detail-title');
  panel.innerHTML=`<div class="cd-layout"><div class="cd-visual"><div class="cd-photo-frame"><button type="button" class="catalog-close" aria-label="Закрыть"><span class="icon-close" aria-hidden="true"></span></button><img loading="lazy" class="cd-photo" src="${catalogPhoto(p)}" alt="Упаковка ${esc(title)}"></div></div>
    <div class="cd-info"><header class="cd-head"><small>${kind}</small><h3 id="detail-title">${title}</h3><p>${esc(p.description.split('. ')[0].replace(/\.$/,'')+'.')}</p></header>
    <p class="cd-specline">${esc([p.pack,area,spec.kit&&spec.kit.charAt(0).toLowerCase()+spec.kit.slice(1)].filter(Boolean).join(' · '))}</p>
    <dl class="cd-specs"><div><dt>Фасовка</dt><dd>${esc(p.pack)}</dd></div><div><dt>Площадь</dt><dd>${area?esc(area):'уточняется'}${condition?`<small>${['222','mat'].includes(p.id)?'в ':''}${esc(condition)}</small>`:''}</dd></div><div><dt>В комплекте</dt><dd>${esc(spec.kit)}</dd></div></dl>
    <div class="catalog-buy-frame"><div class="cd-buy">${cdBuy(p)}</div><p class="cd-saved" role="status"></p></div><div class="cd-apply" id="cd-apply">${technicalGroups(p)}${productDocs[p.id]?`<details class="cd-docs"><summary>Документы</summary>${docTiles(p.id)}</details>`:`<a class="catalog-pdf" href="${esc(p.pdf)}" download>Техническое описание · PDF</a>`}</div><section class="cd-primer" aria-live="polite" hidden></section></div></div>`;
  $('.pd-body',pdDialog).replaceChildren(panel);
  if(!pdDialog.open){pdReturn=document.activeElement;pdDialog.showModal();landingGoal('product_view',{product:p.id,...(origin||controlContext())})}
  pdDialog.scrollTop=0;
  const close=panel.querySelector('.catalog-close');
  close.onclick=()=>pdDialog.close();
  panel.addEventListener('click',e=>{const b=e.target.closest('.cd-save');if(!b||b.disabled)return;const items=cdItems(p);if(!items)return;
    if(b.getAttribute('aria-pressed')==='true'){openMySystems();return}const r=sysSave({items,answers:{}},'catalog');cdSaveState(r==='saved'||r==='exists'?'':r)});
  cdSaveState();
  pdDialog.focus({preventScroll:true});
}
const tabs=$$('.filter');
function selectTab(value,product=null){
  filter=value;selected=product;
  tabs.forEach(tab=>{const active=tab.dataset.filter===filter;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;if(active)$('#catalog-grid').setAttribute('aria-labelledby',tab.id)});
  catalog();
}
tabs.forEach((tab,i)=>{
  tab.id='catalog-tab-'+i;tab.setAttribute('role','tab');tab.setAttribute('aria-controls','catalog-grid');tab.removeAttribute('aria-pressed');
  const count=products.filter(p=>tab.dataset.filter==='Все'||tab.dataset.filter===p.category).length;
  tab.insertAdjacentHTML('beforeend','<span class="filter-count">'+count+'</span>');
  tab.onclick=()=>selectTab(tab.dataset.filter);
  tab.onkeydown=e=>{const dest={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];if(dest!==undefined){e.preventDefault();tabs[dest].focus();tabs[dest].click()}};
});
// карточка теперь в окне — перестановка панели в сетке не нужна
selectTab('Все');
function openProduct(id){selectTab('Все',id)}
let heroScrollFrame;
$('.hero-crop').onclick = event => {
  cancelAnimationFrame(heroScrollFrame);
  const id = event.currentTarget.dataset.product;
  let card = $(`#catalog-grid .product-card[data-product="${id}"]`);
  if (!card) {
    selectTab('Все');
    card = $(`#catalog-grid .product-card[data-product="${id}"]`);
  }
  card.focus({preventScroll:true});
  const rect = card.getBoundingClientRect();
  const viewport = document.documentElement.clientHeight;
  const target = Math.max(0, Math.min(document.documentElement.scrollHeight - viewport,
    window.scrollY + rect.top + (rect.height - viewport) / 2));
  window.scrollTo({top:target,behavior:scrollBehavior()});
  const started = performance.now();
  function openOnArrival(now) {
    if (document.activeElement !== card || !card.isConnected) return;
    if (Math.abs(window.scrollY - target) <= 2) {
      detail(id,controlContext($('.hero-crop')));
    } else if (now - started < 4000) {
      heroScrollFrame = requestAnimationFrame(openOnArrival);
    }
  }
  heroScrollFrame = requestAnimationFrame(openOnArrival);
};
const mobileBar=$('#catalog-mobile-actions');
function updateMobileBar(){mobileBar.hidden=document.querySelector('.hero').getBoundingClientRect().bottom>document.querySelector('.header').getBoundingClientRect().bottom}
window.addEventListener('scroll',updateMobileBar,{passive:true});
window.addEventListener('resize',updateMobileBar);
updateMobileBar();
// Quiz follows the supplied matrix. No hammer option for outdoor equipment.
let answers={},history=[],quizStep='material',quizPreset=null; // quizPreset — направление из карточки «Применения» (Claude, шаг 2)
const labels={steel:'Сталь или чугун',zinc:'Оцинковка или алюминий',concrete:'Бетон',wood:'Дерево',home:'Дом и участок',tech:'Прицепы и техника',equipment:'Металлоизделия и оборудование',inside:'Только внутри помещения',outside:'На улице или и там, и там',gloss:'Глянец',satin:'Полуглянец',matte:'Матовое',hammer:'Молотковый'};
function quizOptions(){if(quizStep==='material')return quizPreset&&quizPreset!=='home'?['steel','zinc']:['steel','zinc','concrete','wood'];if(quizStep==='object')return ['concrete','wood'].includes(answers.material)?['home']:['home','tech','equipment'];if(quizStep==='location')return ['inside','outside'];if(quizStep==='finish')return answers.object==='equipment'?['gloss','satin','matte']:['gloss','satin','matte','hammer'];return []}
function nextStep(){if(!answers.material)return'material';if(!answers.object)return'object';if(answers.object==='equipment'&&!answers.location)return'location';if(answers.material==='wood'||answers.location==='inside')return'result';if(!answers.finish)return'finish';return'result'}
function result(a=answers){if(a.location==='inside')return {ids:['211'],title:'УниЭпокс 211 · 2 слоя',why:'Для металлоизделий и оборудования только внутри помещения исходная схема предусматривает два слоя грунта. Блеск в этой ветке не уточняется.'};if(a.material==='wood')return{ids:['222','mat'],title:'Грунт-эмаль ИП 222 · 2 слоя',why:'Для дерева в исходной таблице предусмотрен единый результат: полуглянцевая или матовая грунт-эмаль 222 в два слоя.'};if(a.finish==='gloss')return{ids:['211','232'],title:'УниЭпокс 211, затем PUR 232',why:'Сначала эпоксидный грунт, затем глянцевая эмаль.'};if(a.finish==='hammer'&&a.object!=='equipment')return{ids:['kovka'],title:'Ковка · 2 слоя',why:'Исходная схема предусматривает грунт-эмаль с молотковым эффектом в два слоя. Для детских площадок применимость требует отдельной проверки.'};if(a.finish==='satin')return a.material==='zinc'?{ids:['211','222','mat'],title:'УниЭпокс 211, затем ИП 222',why:'Для оцинковки или алюминия схема включает отдельный грунт и полуглянцевую либо матовую грунт-эмаль 222.'}:{ids:['222','mat'],title:'Грунт-эмаль ИП 222 · 2 слоя',why:'Нанесите выбранную грунт-эмаль в два слоя.'};return{ids:[],title:'Нужна консультация',why:'Для этого сочетания нет готовой схемы. Уточните задачу у производителя.'}}
// Claude, шаг 12: подбор по ТЗ, раздел 4 — «шаг N из M», исполнение ИП 222, шаг цвета, результат «Система покрытия»

let lastControl = null;
document.addEventListener('click', event => {
  lastControl = event.target.closest('button,a,[role="button"]');
  const control=lastControl;
  setTimeout(() => { if(lastControl===control) lastControl=null },0);
}, true);
function controlContext(control = lastControl) {
  const block = control?.closest('dialog,section,header,footer,nav,[id="catalog-mobile-actions"]');
  return {block:block?.id || block?.classList[0] || block?.tagName.toLowerCase() || 'page',
    button:control?.id || control?.dataset.designId || control?.dataset.quizObject || control?.textContent.trim().slice(0,70) || 'unknown'};
}
let attempt = null;
function startAttempt() {
  attempt = {id:crypto.randomUUID(),origin:controlContext(),step:null,finished:false,sequence:0};
  landingGoal('quiz_start',{attempt:attempt.id,...attempt.origin,task:quizPreset || 'unspecified'});
}
function quizTracking() {
  if (!attempt || attempt.step === quizStep) return;
  attempt.step = quizStep;
  const context = {attempt:attempt.id,...attempt.origin};
  if (quizStep === 'result') {
    if (!attempt.finished) {
      attempt.finished = true;
      const ids=result().ids.filter(id=>!qzAlt() || id==='211' || id===answers.variant);
      landingGoal('quiz_result',{...context,products:ids.join('+') || 'consultation'});
    }
  } else landingGoal('quiz_step',{...context,question:quizStep,step:qzPath().indexOf(quizStep)+1});
}
function photoInfo(button) {
  const figure=button.closest('figure');
  return {photo:button.dataset.photo.split('/').pop(),object:figure.querySelector('strong').textContent,
    coating:figure.querySelector('figcaption span').textContent};
}
function dealerContext(element) {
  const card=element.closest('.dealer-card,.da-card');
  if (!card) return {};
  return {dealer:card.dataset.dealer,point:card.dataset.point,city:card.dataset.city};
}
// A dealer phone link always keeps its native tel: action.
let dealerClickForm;
const pendingDealerCalls = [];

function sendNextDealerCall() {
  if (!landingTracking || !dealerClickForm || dealerClickForm.loading || !pendingDealerCalls.length) return;
  const {id, title} = pendingDealerCalls.shift();
  dealerClickForm.setProperty('dealer_point_id', id);
  dealerClickForm.setValues({DEAL_TITLE: title});
  dealerClickForm.submit();
}

window.addEventListener('b24:form:init', event => {
  const form = event.detail?.object;
  if (String(form?.identification?.id) !== '9') return;
  dealerClickForm = form;
  queueMicrotask(sendNextDealerCall);
});
for (const state of ['success', 'error']) {
  window.addEventListener('b24:form:send:' + state, event => {
    if (event.detail?.object === dealerClickForm) queueMicrotask(sendNextDealerCall);
  });
}

function trackDealerPhone(link) {
  const point = link.closest('[data-dealer-point-id]');
  if (!point?.dataset.dealerPointId || !landingTracking) return;
  pendingDealerCalls.push({
    id: point.dataset.dealerPointId,
    title: 'Звонок дилеру — ' + point.dataset.dealer + ', ' + point.dataset.city
  });
  sendNextDealerCall();
}
function linkGoal(event) {
  if (event.type==='auxclick' && event.button!==1) return;
  const link=event.target.closest('a[href]');
  if (!link) return;
  const where=controlContext(link).block;
  const review=link.closest('.rv-card');
  if (review && link.matches('.rv-src')) {landingGoal('review_source_click',{review:review.dataset.review});return}
  if (link.closest('#reviews')) return;
  const dealer=dealerContext(link);
  const city=dealer.city || citiesByKey.get(cityKey(citySelect.value)) || 'unspecified';
  const product=link.dataset.analyticsProduct || link.closest('#product-detail')?.dataset.tone || (link.closest('#buy') && buyFocus?.join('+')) || 'unspecified';
  if (link.protocol==='tel:') {
    if (event.type === 'click') trackDealerPhone(link);
    const card=link.closest('.dealer-card,.da-card');
    const phones=[...(card?.querySelectorAll('a[href^="tel:"]') || [])];
    const numbers=[...new Set(phones.map(a=>a.href))];
    const placement=card?.dataset.contactSource || (link.closest('#faq')?'faq':
      link.closest('#quiz')?'quiz':link.closest('.wh-sec')?'wholesale':
      link.closest('header')?'header':link.closest('footer')?'footer':
      link.closest('#info')?'seller_help':where);
    const purpose=dealer.point || placement==='seller_help'?'purchase':
      placement==='wholesale'?'wholesale':['faq','quiz'].includes(placement)?'question':'unspecified';
    landingGoal('call_click',{...dealer,recipient:dealer.point?'dealer':'manufacturer',
      recipient_type:card?.dataset.storeType || 'manufacturer',placement,purpose,
      number:dealer.point?'phone_'+(numbers.indexOf(link.href)+1):'main',where});
  } else if (link.matches('.dc-route,#map-route')) landingGoal('dealer_route_click',dealer);
  else if (/\.pdf$/i.test(link.pathname)) {
    const file=link.pathname.split('/').pop();
    landingGoal('document_download',{document:file,product:product==='unspecified'?(Object.keys(productDocs).find(id=>productDocs[id].some(doc=>doc[2].endsWith('/'+file))) || 'general'):product});
  } else if (link.getAttribute('href')==='#buy' && !link.hasAttribute('data-dealer-product')) landingGoal('where_to_buy_click',{where,product});
  else {
    const host=link.hostname.replace(/^www\./,'');
    const market={'ozon.ru':'Ozon','vseinstrumenti.ru':'ВсеИнструменты'}[host];
    if (market || (dealer.point && /^https?:$/.test(link.protocol))) {
      landingGoal('outbound_seller',{...dealer,where,city,product,seller:market||dealer.dealer,
        destination:market?(link.pathname.includes('/product/')?'product':'search'):'dealer_site',
        ...(link.closest('#buy') && buyAttempt ? {attempt:buyAttempt} : {})});
    }
  }
}
document.addEventListener('click',linkGoal,true);
document.addEventListener('auxclick',linkGoal,true);

let quizChoice=null;
function quizReset(){attempt=null;qzOrigin=null;qzAsking=null;quizChoice=null}
const qzVariant={'222':'Полуглянцевое','mat':'Матовое'};
const qzName=id=>catalogType[id]+' '+productTitles[id][1];
function qzAlt(a=answers){const r=result(a);return r.ids.includes('222')&&r.ids.includes('mat')}
function qzFinish(a=answers){const r=result(a);if(r.ids.includes('232'))return'232';if(r.ids.includes('kovka'))return'kovka';if(r.ids.includes('222'))return qzAlt(a)?(a.variant||null):'222';return null}
function qzNext(){const s=nextStep();if(s!=='result')return s;if(qzAlt()&&!answers.variant)return'variant';return'result'}
// M считаем по фактической ветке; ещё не данные ответы — по самой частой ветке, после ответа счёт пересчитывается
function qzPath(){const a={...answers};a.material??='steel';a.object??=(quizPreset||'home');
  const p=['material'];if(!quizPreset)p.push('object');
  if(a.object==='equipment'){p.push('location');a.location??='outside'}
  if(a.location!=='inside'&&a.material!=='wood'){p.push('finish');a.finish??='gloss'}
  if(a.material==='wood'&&qzAlt(a)){p.push('variant');a.variant??='222'}
  return p}
function qzHead(){
  const path=qzPath(),M=path.length,res=quizStep==='result',N=res?M:path.indexOf(quizStep)+1;
  $('#quiz-progress').textContent=res?'Подбор покрытия · результат':`Подбор покрытия · шаг ${N} из ${M}`;
  $('#quiz-bar').innerHTML=res?'<i class="on"></i>'.repeat(3):path.map((_,i)=>`<i${i<N?' class="on"':''}></i>`).join('');
  $('#quiz-back-top').hidden=res||!history.length;
  const sheet=quizStep==='result';
  $('#quiz').classList.toggle('qz-sheet',sheet);$('#quiz').classList.toggle('has-result',res);
}
function qzBack(){
  const prev=history.pop();if(!prev)return;
  answers=prev.answers;quizStep=prev.step;quizChoice=prev.chosen??null;
  renderQuiz();
}
const qzMatGen={steel:'стали и чугуна',zinc:'оцинковки и алюминия',concrete:'бетона',wood:'дерева'};
function qzTitle(){return 'Система покрытия для '+(qzMatGen[answers.material]||'вашей задачи')}
function qzTrail(){
  const a=answers,parts=[labels[a.material],labels[a.object],a.location&&labels[a.location]];
  parts.push(a.variant?(a.variant==='mat'?'Матовое':'Полуглянец'):a.finish&&labels[a.finish]);
  return parts.filter(Boolean).join(' · ');
}
function systemSteps(ids,source){
  const pair=ids.length===2 && ids[0]==='211';
  const glossPair=pair && ids[1]==='232';
  const finish={'211':'грунт','232':'глянцевая эмаль','222':'полуглянцевая грунт-эмаль',mat:'матовая грунт-эмаль',kovka:'молотковая грунт-эмаль'};
  const intro=glossPair?'<p class="system-intro">Два продукта, два шага: <b>грунт защищает металл</b>, <b>эмаль даёт цвет и блеск</b>.</p>':'';
  const cards=ids.map((id,i)=>{
    const p=products.find(product=>product.id===id);
    const rawArea=productSpecs[id].area;
    const area=typeof rawArea==='string'?rawArea.split(' по ')[0].split(' общей толщиной')[0].replace('8,5 или 9,2','8,5–9,2'):'';
    const label=pair?(i?'Затем ':'Сначала ')+finish[id]:'Покрытие в два слоя';
    const type=p.kind.replace(/ (?:грунт|эмаль|грунт-эмаль)$/i,'');
    return `<li class="system-step">${pair?`<span class="system-number" aria-hidden="true">${i+1}</span>${i===0?'<span class="system-rail" aria-hidden="true"></span>':''}`:''}
      <h3 class="system-label">${esc(label)}</h3>
      <article class="system-card"><button type="button" class="system-open" data-${source}-product="${id}" aria-label="Подробнее о материале: ${esc(qzName(id))}">
      <span class="system-pic"><img loading="lazy" src="${catalogPhoto(p)}" alt=""></span>
      <span><strong class="system-name">${esc(qzName(id))}</strong><span class="system-meta">${esc(type)} · ${esc(p.pack.replace(' / ','–'))}</span>${area?`<span class="system-area" title="${esc(rawArea)}">${esc(area)}</span>`:''}</span>
      <span class="icon-chevron system-next" aria-hidden="true"></span></button></article></li>`;
  });
  return intro+`<ol class="system-steps${pair?' is-pair':''}">${cards.join('')}</ol>`;
}
function qzResult(body){
  const r=result();
  if(!r.ids.length){body.innerHTML=`<h2 id="quiz-title">${esc(r.title)}</h2><p class="qz-chain">${esc(qzTrail())}</p><p class="qz-why">${esc(r.why)}</p><div class="actions"><a class="btn" href="tel:88001015239">Позвонить производителю</a></div>`;return}
  const fin=qzFinish(),ids=qzAlt()?r.ids.filter(id=>id==='211'||id===answers.variant):r.ids;
  body.innerHTML=`<h2 id="quiz-title">${esc(qzTitle()).replace(/(^|\s)(и|для|в|на|с|по)\s/g,'$1$2&nbsp;')}</h2>
    ${systemSteps(ids,'result')}
    <div class="qz-foot qz-actions"><div class="qz-act-row"><button type="button" class="btn qz-dealer">${ids.length>1?'Купить комплект':'Купить'}</button><div class="qz-save"><button type="button" class="qz-save-btn" aria-pressed="false">В избранное</button></div></div><p class="qz-saved" aria-live="polite"></p></div>
    `;
  $('.qz-dealer',body).onclick=()=>goBuy(ids,{...answers});
  qzSaveBind(body);
  $$('[data-result-product]',body).forEach(b=>b.onclick=()=>{const id=b.dataset.resultProduct;$('#quiz').close();openProduct(id)});
}
function renderQuiz(){
  const body=$('#quiz-body'),titles={material:'Какая поверхность?',object:'Что красите?',location:'Где будет стоять?',finish:'Какой блеск или эффект?',variant:'Какое исполнение ИП 222?'};
  body.onclick=null;qzHead();quizTracking();
  if(quizStep==='result')qzResult(body);
  else{
    const trail=qzTrail(),opts=quizStep==='variant'?['222','mat']:quizOptions(),label=v=>quizStep==='variant'?qzVariant[v]:labels[v];
    const intro=quizStep==='variant'?'Полуглянцевая или матовая грунт-эмаль — нужна только одна.':trail?'':'Несколько вопросов — и подходящий материал или последовательность покрытий.';
    body.innerHTML=`<h2 id="quiz-title">${titles[quizStep]}</h2>${intro?`<p class="qz-sub">${esc(intro)}</p>`:''}<div class="quiz-options">${opts.map(v=>`<button type="button" class="quiz-option" data-answer="${v}" aria-pressed="${quizChoice===v}"><span>${label(v)}</span><span class="qz-check icon-check" aria-hidden="true"></span></button>`).join('')}</div>`;
    const next = $('#quiz .qz-continue');
    next.disabled = quizChoice === null;
    const options = $$('[data-answer]',body);
    for (const option of options) {
      option.onclick = () => {
        quizChoice = option.dataset.answer;
        for (const item of options) item.setAttribute('aria-pressed', String(item === option));
        next.disabled = false;
      };
    }
    next.onclick = () => {
      const v = quizChoice;
      if (v === null) return;
      if(attempt) landingGoal('quiz_answer',{attempt:attempt.id,question:quizStep,answer:v,sequence:++attempt.sequence});
      history.push({step:quizStep,answers:{...answers},chosen:v});
      answers[quizStep]=v;
      if(quizStep==='finish'&&(v==='satin'||v==='matte')){
        answers.finish='satin';
        answers.variant=v==='matte'?'mat':'222';
      }
      if(quizStep==='material'&&quizPreset&&!answers.object)answers.object=quizPreset;
      quizChoice=null;quizStep=qzNext();
      renderQuiz();
    };
  }
  qzHead();
  $('#quiz-title').setAttribute('tabindex','-1');$('#quiz-title').focus({preventScroll:true});$('#quiz-body').scrollTop=0;
}
$('#quiz-back-top').onclick=qzBack;
function openDocuments(selection) {
  const panel = $('#docs-selection');
  panel.hidden = !selection;
  $('#docs-full').hidden = selection;
  const dialog = $('#benefit-docs');
  const title = $('#docs-selection-title');
  title.hidden = !selection;
  dialog.querySelector('.modal-head > span').hidden = selection;
  dialog.classList.toggle('docs-preview', selection);
  dialog.setAttribute('aria-labelledby', selection ? title.id : 'benefit-docs-title');
  if (selection) {
    const [reports, descriptions] = panel.querySelectorAll('details');
    reports.open = true;
    descriptions.open = false;
  }
  openDialog(dialog);
  dialog.scrollTop = 0;
}
$('#benefit-docs-open').onclick = () => openDocuments(true);
if ($('#ft-docs')) $('#ft-docs').onclick = () => openDocuments(false);
$$('[data-quiz]').forEach(b=>b.onclick=()=>{
  if(b.closest('#nav')){ $('#nav').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');$('.menu-toggle').focus() }
  answers={};history=[];quizStep='material';quizPreset=null;quizReset();startAttempt();renderQuiz();openDialog($('#quiz'))});
$$('[data-quiz-object]').forEach(b=>b.onclick=()=>{answers={};history=[];quizStep='material';quizPreset=b.dataset.quizObject;quizReset();startAttempt();renderQuiz();openDialog($('#quiz'))});
// Claude, шаг 2: «До / После» в карточках применения и синхронизация вкладок с каруселью
(()=>{const sec=$('#applications');if(!sec)return;
 $$('.app-photo',sec).forEach(ph=>$$('[data-ba]',ph).forEach(b=>b.onclick=()=>{if(ph.dataset.state!==b.dataset.ba)landingGoal('before_after',{example:ph.closest('.app-card').id,state:b.dataset.ba});ph.dataset.state=b.dataset.ba;$$('[data-ba]',ph).forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}));
 const track=$('.apps-track',sec),cards=$$('.app-card',sec),tabs=$$('[data-app-tab]',sec),dots=$$('.apps-dots i',sec),count=$('.apps-count b',sec);let active=0;
 function mark(i){if(i!==active)landingGoal('app_tab',{example:cards[i].id});active=i;tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(j===i)));dots.forEach((d,j)=>d.classList.toggle('on',j===i));count.textContent=i+1;const t=tabs[i],row=t.parentElement;if(row.scrollWidth>row.clientWidth+1)row.scrollTo({left:t.offsetLeft-row.offsetLeft-16,behavior:scrollBehavior()})}
 tabs.forEach((t,i)=>t.onclick=()=>{mark(i);track.scrollTo({left:cards[i].offsetLeft-cards[0].offsetLeft,behavior:scrollBehavior()})});
 let raf;track.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(track.scrollWidth<=track.clientWidth+1)return;const x=track.scrollLeft;let best=0,d=1e9;cards.forEach((c,i)=>{const dd=Math.abs(c.offsetLeft-cards[0].offsetLeft-x);if(dd<d){d=dd;best=i}});if(best!==active)mark(best)})},{passive:true});
})();

// Claude, шаг 5: видео загружается по нажатию на обложку
(()=>{const box=document.querySelector('#how .hw-video');if(!box)return;const play=()=>{const f=document.createElement('iframe');f.src=box.dataset.video;f.title='Как подготовить и покрасить';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';box.classList.add('is-playing');box.replaceChildren(f);f.focus()};
  box.querySelector('.hw-cover').addEventListener('click',play);
})();

// Ответы специалиста, доработанные с Катей 27.11.2026; ответы — готовый HTML (данные статичные, не из ввода посетителя)
const faqs=[["Чем грунт-эмаль отличается от эмали?","<p>Главное отличие — в том, нужна ли грунтовка.</p><p><strong>Эмаль</strong> — финишное атмосферостойкое покрытие. Её наносят только на загрунтованную поверхность.</p><p><strong>Грунт-эмаль</strong> — грунтовка и эмаль в одном материале, её наносят сразу, без грунтования. Подходит как грунтовочный, промежуточный или финишный слой. Её можно наносить методом «мокрый по мокрому», то есть не дожидаясь полного высыхания предыдущего слоя. Это ускоряет работу.</p>"],["Какие есть цвета?","<p>Эмали и грунт-эмали выпускаются во всех цветах по каталогу RAL. Мы используем систему колеровки «база + паста»: к базе добавляют колеровочные пасты в точной пропорции. Поэтому материал можно заколеровать практически в любой цвет.</p><p>Подобрать цвет можно двумя способами.</p><p><strong>На маркетплейсах.</strong> Здесь представлены самые популярные цвета.</p><p><strong>У дилеров с колеровочной установкой.</strong> Если нужного оттенка нет на маркетплейсе, обратитесь к нашему дилеру в вашем городе. Там материал заколеруют в любой цвет из каталога RAL. Адреса дилеров в разделе <a href=\"#buy\">«Магазины»</a>.</p>"],["Насколько цвет устойчив к солнцу?","<p>Цвет надолго остаётся таким же насыщенным, как в день покраски. Для этого в наших материалах используются светостойкие пигменты: они устойчивы к солнцу и не дают покрытию быстро тускнеть. Конечно, со временем выгорает любая краска, но наша сохраняет цвет дольше.</p>"],["Совместимы ли эпоксидные и полиуретановые покрытия?","<p>Да, эпоксидные и полиуретановые покрытия нашей серии совместимы. Например, эпоксидную грунтовку УниЭпокс 211 можно использовать как основу под полиуретановую эмаль HARDMAX PUR 232.</p>"],["Можно красить прямо по ржавчине?","<p>Нет, наносить покрытие прямо по ржавчине не стоит: она мешает образованию сплошного защитного слоя, и покрытие не прослужит заявленный срок.</p><p>Поэтому металл нужно очистить от ржавчины, окалины, жира и загрязнений. Подробные требования — в инструкции к каждому материалу.</p>"],["Можно красить по старой краске?","<p>Можно, но сначала поверхность нужно подготовить. Тщательно удалите старое покрытие, которое держится непрочно. Границы между очищенными участками и прочным покрытием зашлифуйте до плавного перехода и удалите пыль.</p><p>Перед окраской всей поверхности рекомендуем покрасить небольшой участок на пробу. Если старое покрытие начнёт отслаиваться, его нужно удалить.</p>"],["Можно наносить на грунт другого производителя?","<p>Можно, но сначала рекомендуем покрасить небольшой участок на пробу. Так вы убедитесь, что материалы совместимы, до того как красить всю поверхность.</p>"],["Совместимо с огнезащитными составами?","<p>Это зависит от конкретного огнезащитного состава. Совместимость с ним и порядок нанесения уточняйте в рекомендациях его производителя.</p>"],["Зачем указывать пропорцию компонентов?","<p>Обычно основу и отвердитель смешивают целиком, методом «банка на банку»: всё содержимое банки с отвердителем выливают в банку с основой. Пропорция нужна, если вы красите только часть поверхности или изделия. Тогда готовят небольшую порцию смеси, и компоненты нужно смешать строго в указанном соотношении.</p>"],["Чем разбавлять материал?","<p>Разбавляйте только тем разбавителем, который указан для конкретного материала. Некоторые материалы разбавлять не нужно вовсе.</p><div class=\"fq-table\"><table><thead><tr><th scope=\"col\">Материал</th><th scope=\"col\">Чем разбавлять</th><th scope=\"col\">Сколько добавлять</th></tr></thead><tbody><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Эмаль HARDMAX PUR 232</span><span class=\"fq-short\">PUR 232</span></th><td data-label=\"Чем разбавлять\">«Экспресс PRO» 100 или ПУР 230</td><td data-label=\"Сколько добавлять\">Пневмораспыление — <span class=\"nw\">10–20 %</span><br>Безвоздушное распыление — <span class=\"nw\">3–5 %</span><br>Кисть и валик — <span class=\"nw\">до 7 %</span></td></tr><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Грунтовка УниЭпокс 211</span><span class=\"fq-short\">УниЭпокс 211</span></th><td data-label=\"Чем разбавлять\">Разбавитель ЭПР 200</td><td data-label=\"Сколько добавлять\">Пневмораспыление — <span class=\"nw\">не более 20 %</span><br>Безвоздушное распыление — <span class=\"nw\">5–7 %</span><br>Кисть, валик — <span class=\"nw\">не более 7 %</span></td></tr><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Грунт-эмаль УР-2К ИП 222 (полуглянцевая и матовая)</span><span class=\"fq-short\">ИП 222</span></th><td data-label=\"Чем разбавлять\">«Экспресс PRO», сольвент или ксилол КВИЛ</td><td data-label=\"Сколько добавлять\">Пневмораспыление — <span class=\"nw\">не более 15 %</span><br>Безвоздушное распыление, кисть, валик — <span class=\"nw\">не более 5 %</span></td></tr><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Грунт-эмаль «КОВКА»</span><span class=\"fq-short\">КОВКА</span></th><td data-label=\"Чем разбавлять\">Разбавлять не нужно</td><td data-label=\"Сколько добавлять\">—</td></tr></tbody></table></div>"],["Чем лучше красить?","<p>У каждого материала свои способы нанесения:</p><div class=\"fq-table\"><table><thead><tr><th scope=\"col\">Материал</th><th scope=\"col\">Распылитель</th><th scope=\"col\">Кисть, валик</th></tr></thead><tbody><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Эмаль HARDMAX PUR 232</span><span class=\"fq-short\">PUR 232</span></th><td data-label=\"Распылитель\">Пневматический и безвоздушный</td><td data-label=\"Кисть, валик\">Да</td></tr><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Грунтовка УниЭпокс 211</span><span class=\"fq-short\">УниЭпокс 211</span></th><td data-label=\"Распылитель\">Пневматический и безвоздушный</td><td data-label=\"Кисть, валик\">Для небольших участков</td></tr><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Грунт-эмаль УР-2К ИП 222 (полуглянцевая и матовая)</span><span class=\"fq-short\">ИП 222</span></th><td data-label=\"Распылитель\">Пневматический и безвоздушный</td><td data-label=\"Кисть, валик\">Для небольших участков</td></tr><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Грунт-эмаль «КОВКА»</span><span class=\"fq-short\">КОВКА</span></th><td data-label=\"Распылитель\">Пневматический</td><td data-label=\"Кисть, валик\">Да</td></tr></tbody></table></div><p>Если вы не знаете, какой материал выбрать для вашей поверхности, обратитесь к продавцу или позвоните нам по номеру <a href=\"tel:88001015239\">8-800-101-52-39</a>. Мы поможем подобрать.</p>"],["При каких условиях можно наносить?","<p>Общие условия для всех материалов:</p><ul><li>относительная влажность воздуха не выше <span class=\"nw\">80 %</span>;</li><li>температура самого материала не ниже <span class=\"nw\">+15 °C</span>;</li><li>температура поверхности хотя бы на <span class=\"nw\">3 °C</span> выше точки росы, чтобы на ней не образовался конденсат;</li><li>при неблагоприятной погоде наносить покрытие нельзя.</li></ul><p>Температура воздуха зависит от материала:</p><div class=\"fq-table\"><table><thead><tr><th scope=\"col\">Материал</th><th scope=\"col\">Температура воздуха</th></tr></thead><tbody><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Эмаль HARDMAX PUR 232</span><span class=\"fq-short\">PUR 232</span></th><td data-label=\"Температура воздуха\">от +10 до <span class=\"nw\">+30 °C</span></td></tr><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Грунтовка УниЭпокс 211</span><span class=\"fq-short\">УниЭпокс 211</span></th><td data-label=\"Температура воздуха\">от <span class=\"nw\">+5 °C</span></td></tr><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Грунт-эмаль УР-2К ИП 222 (полуглянцевая и матовая)</span><span class=\"fq-short\">ИП 222</span></th><td data-label=\"Температура воздуха\">от <span class=\"nw\">+10 °C</span></td></tr><tr><th scope=\"row\" data-label=\"Материал\"><span class=\"fq-full\">Грунт-эмаль «КОВКА»</span><span class=\"fq-short\">КОВКА</span></th><td data-label=\"Температура воздуха\">от +5 до <span class=\"nw\">+30 °C</span></td></tr></tbody></table></div>"]];
// Claude, шаг 6: вопросы по трём вкладкам, при смене вкладки открыт первый вопрос
(()=>{const groups=[['Выбор',["Чем грунт-эмаль отличается от эмали?", "Какие есть цвета?", "Насколько цвет устойчив к солнцу?", "Совместимы ли эпоксидные и полиуретановые покрытия?"]],['Подготовка',["Можно красить прямо по ржавчине?", "Можно красить по старой краске?", "Можно наносить на грунт другого производителя?", "Совместимо с огнезащитными составами?"]],['Нанесение',["Зачем указывать пропорцию компонентов?", "Чем разбавлять материал?", "Чем лучше красить?", "При каких условиях можно наносить?"]]];
 const byQ=new Map(faqs),list=$('#faq-list'),bar=$('#faq .fq-tabs');
 const answer=a=>a?a:'Ответ для выбранного продукта ещё готовится. Уточните совместимость и условия у производителя: <a href="tel:88001015239">8-800-101-52-39</a>.';
 bar.innerHTML=groups.map(([t,qs],i)=>`<button type="button" role="tab" id="faq-tab-${i}" aria-controls="faq-list" aria-selected="${i===0}" tabindex="${i===0?0:-1}"><span>${t}</span><span class="fq-count" aria-hidden="true"> · ${qs.filter(q=>byQ.has(q)).length}</span></button>`).join('');
 const tabs=$$('[role=tab]',bar);
 function show(i,openFirst){tabs.forEach((t,j)=>{t.setAttribute('aria-selected',String(j===i));t.tabIndex=j===i?0:-1});list.setAttribute('aria-labelledby','faq-tab-'+i);
  list.innerHTML=groups[i][1].filter(q=>byQ.has(q)).map((q,k)=>`<details${openFirst&&k===0?' open':''}><summary>${esc(q)}</summary><div class="fq-a">${answer(byQ.get(q))}</div></details>`).join('')}
 list.addEventListener('toggle',e=>{const d=e.target;if(d.tagName!=='DETAILS'||!d.open)return;let above=false;list.querySelectorAll('details[open]').forEach(x=>{if(x===d)return;if(x.compareDocumentPosition(d)&Node.DOCUMENT_POSITION_FOLLOWING)above=true;x.open=false});if(above)requestAnimationFrame(()=>{const r=d.getBoundingClientRect(),h=($('.header')||{offsetHeight:0}).offsetHeight;if(r.top<h)window.scrollTo(0,scrollY+r.top-h-12)})},true);
 tabs.forEach((t,i)=>{t.onclick=()=>show(i,true);t.onkeydown=e=>{const d={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];if(d!==undefined){e.preventDefault();tabs[d].focus();show(d,true)}}});
 show(0,false);
})();
// Claude, шаг 7: отзывы — компактные карточки и карусель. Звёзды и общий рейтинг выводятся, только если они есть в данных (rating у отзыва, DATA.reviewSummary)
(()=>{const stars=n=>`<span class="rv-stars" role="img" aria-label="Оценка ${n} из 5">${'★★★★★'.slice(0,Math.round(n))}<span class="rv-stars-off">${'★★★★★'.slice(Math.round(n))}</span></span>`;
 const pid=p=>p.startsWith('PUR')?'232':p.includes('матов')?'mat':p.startsWith('ИП 222')?'222':p.includes('211')?'211':null;
 const short=p=>p.startsWith('PUR 232')?'PUR 232':p.includes('матов')?'ИП 222 мат.':p.startsWith('ИП 222')?'ИП 222':p;
 $('#review-list').innerHTML=DATA.reviews.map((r,i)=>{const date=(r.meta.match(/\d{2}\.\d{2}\.\d{4}/)||[''])[0],ral=(r.meta.match(/RAL:?\s*(\d{4})/)||[])[1],id=pid(r.product),c=id&&ral&&(productColours[id]||[]).find(x=>String(x.code)===ral);
  return `<article class="rv-card" data-review="review-${i+1}" aria-label="Отзыв ${i+1} из ${DATA.reviews.length}"><div class="rv-top"><span class="rv-ava" aria-hidden="true">${esc(r.author.trim()[0])}</span><div class="rv-who"><p class="rv-name">${esc(r.author)}</p><p class="rv-sub">${r.rating?stars(r.rating):''}<time>${esc(date)}</time></p></div>`+
   `<p class="rv-prod">${c?`<i style="background:${esc(c.hex)}" aria-hidden="true"></i>`:''}${esc(r.product.includes(" · ")?r.product:short(r.product))}${ral?' · RAL '+esc(ral):''}</p></div>`+
   `<blockquote class="rv-quote" id="rv-q-${i}">${esc(r.text)}</blockquote><button type="button" class="rv-more" aria-expanded="false" aria-controls="rv-q-${i}" hidden>Читать полностью</button><a class="rv-src" href="${esc(r.url)}" target="_blank" rel="noopener">Отзыв на ${esc(r.source || 'ВсеИнструменты')}<span class="icon-arrow icon-external" aria-hidden="true"></span></a></article>`}).join('');
 const sum=DATA.reviewSummary,box=$('#review-summary');if(sum&&sum.rating){box.innerHTML=`<strong class="rv-score">${esc(Number(sum.rating).toFixed(1).replace('.',','))}</strong>${stars(sum.rating)}`+(sum.url&&sum.count?`<a href="${esc(sum.url)}" target="_blank" rel="noopener">${esc(sum.count)} отзывов на ВсеИнструменты <span class="icon-arrow icon-external" aria-hidden="true"></span></a>`:sum.note?`<span class="rv-note">${esc(sum.note)}</span>`:'');box.hidden=false}
 const D=$$; D('#review-list .rv-quote').forEach(q=>{const b=q.nextElementSibling;const check=()=>{if(b.getAttribute('aria-expanded')==='true')return;b.hidden=q.scrollHeight<=q.clientHeight+2};check();new ResizeObserver(check).observe(q);b.onclick=()=>{const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));if(open)landingGoal('review_expand',{review:q.closest('.rv-card').dataset.review});b.textContent=open?'Свернуть':'Читать полностью';q.classList.toggle('is-open',open)}});
 const track=$('#review-list'),cards=$$('.rv-card',track),prev=$('#review-prev'),next=$('#review-next'),pos=$('#review-pos'),nav=$('#reviews .rv-nav');
 const step=()=>cards.length>1?cards[1].getBoundingClientRect().left-cards[0].getBoundingClientRect().left:track.clientWidth;
 const visibleCount=()=>Math.max(1,Math.round((track.clientWidth+parseFloat(getComputedStyle(track).columnGap))/step()));
 const firstVisible=()=>Math.max(0,Math.min(cards.length-1,Math.round(track.scrollLeft/step())));
 function upd(){
   const visible=visibleCount(),first=firstVisible()+1,last=Math.min(cards.length,first+visible-1);
   nav.hidden=cards.length<=visible;
   pos.textContent=(last>first?first+'–'+last:String(first))+' / '+cards.length;
   prev.disabled=track.scrollLeft<4;
   next.disabled=track.scrollLeft>=track.scrollWidth-track.clientWidth-4;
 }
 function layout(){
   const visible=visibleCount(),missing=(visible-cards.length%visible)%visible;
   const gap=parseFloat(getComputedStyle(track).columnGap);
   track.style.setProperty('--rv-end-space',Math.max(0,missing*step()-gap)+'px');
   track.toggleAttribute('data-end-space',cards.length>visible && missing>0);
   upd();
 }
 let animationFrame=0, targetIndex=null;
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 function stopAnimation(){
   cancelAnimationFrame(animationFrame);
   targetIndex=null;
   track.style.removeProperty('scroll-snap-type');
 }
 function go(direction){
   const visible=visibleCount(),index=targetIndex??firstVisible();
   const page=direction>0?Math.floor(index/visible)+1:Math.ceil(index/visible)-1;
   const destination=Math.max(0,Math.min(Math.ceil(cards.length/visible)-1,page))*visible;
   cancelAnimationFrame(animationFrame);
   const start=track.scrollLeft,end=Math.min(destination*step(),track.scrollWidth-track.clientWidth);
   if(reducedMotion.matches || Math.abs(end-start)<1){
     stopAnimation();
     track.scrollTo({left:end,behavior:'instant'});
     return;
   }
   targetIndex=destination;
   track.style.scrollSnapType='none';
   const started=performance.now(),duration=visible===1?520:640;
   function advance(now){
     const progress=Math.min(1,(now-started)/duration);
     const eased=(1-Math.cos(Math.PI*progress))/2;
     track.scrollTo({left:start+(end-start)*eased,behavior:'instant'});
     if(progress<1) animationFrame=requestAnimationFrame(advance);
     else stopAnimation();
   }
   animationFrame=requestAnimationFrame(advance);
 }
 for(const event of ['pointerdown','wheel','keydown']) track.addEventListener(event,stopAnimation,{passive:true});
 reducedMotion.addEventListener('change',stopAnimation);
 prev.onclick=()=>go(-1);next.onclick=()=>go(1);
 let raf;track.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(upd)},{passive:true});
 new ResizeObserver(()=>{stopAnimation();layout()}).observe(track);layout();
})();
// Увеличенное фото: в карусели объектов листается стрелками, клавишами ← → и свайпом; после закрытия карусель встаёт на последний открытый кадр
let lbGroup=[],lbIdx=0;
function showLb(){const b=lbGroup[lbIdx];$('#large-photo').src=b.dataset.photo;$('#large-photo').alt=b.dataset.caption;$('#photo-caption').textContent=b.dataset.caption;$$('#lightbox .lb-nav').forEach(n=>n.hidden=lbGroup.length<2)}
function stepLb(d){if(lbGroup.length<2)return;lbIdx=(lbIdx+d+lbGroup.length)%lbGroup.length;showLb()}
function bindPhotos(root=document){$$('[data-photo]',root).forEach(b=>b.onclick=()=>{const g=b.closest('.ob-stage');lbGroup=g?$$('[data-photo]',g):[b];lbIdx=lbGroup.indexOf(b);if(g)landingGoal('photo_open',photoInfo(b));showLb();openDialog($('#lightbox'))})}bindPhotos();
(()=>{const d=$('#lightbox');$('.lb-prev',d).onclick=()=>stepLb(-1);$('.lb-next',d).onclick=()=>stepLb(1);
 d.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();stepLb(1)}if(e.key==='ArrowLeft'){e.preventDefault();stepLb(-1)}});
 let x0=null;const im=$('#large-photo');im.draggable=false;im.addEventListener('pointerdown',e=>{x0=e.clientX},{passive:true});im.addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40)stepLb(dx<0?1:-1)},{passive:true});
})();
function demo(type){$('#info-body').innerHTML=`<h2 id="info-title">Ссылка готовится</h2><p>${type==='ozon'?'Точная ссылка на магазин или товар на Ozon ещё не добавлена. Вы можете посмотреть карточки продуктов или связаться с производителем.':'Общая ссылка на магазин бренда ещё не добавлена. В подробных карточках уже есть ссылки на конкретные товары во ВсеИнструменты.'}</p><div class="actions"><button class="btn" id="demo-catalog">Перейти к каталогу</button><a class="btn ghost" href="tel:88001015239">Позвонить</a></div>`;$('#demo-catalog').onclick=()=>{$('#info').close();jump($('#catalog'))};openDialog($('#info'))}
function bindDemos(root=document){$$('[data-demo]',root).forEach(b=>b.onclick=()=>demo(b.dataset.demo))}bindDemos();

const citySelect = $('#city');
let currentShop, currentAddress;
function branchCity(shop,address){
  return address.match(/^г\.\s*([^,]+),/i)?.[1].trim() || shop.city;
}
const sortedCities = [...new Set(directory.flatMap(shop => shop.addresses.length ?
  shop.addresses.map(address=>branchCity(shop,address)) : [shop.city]))].sort((a,b)=>a.localeCompare(b,'ru'));
let origin = '', locationRequest = 0;

function shopLabel(shop) {
  return [shop.name, shop.addresses[0] !== shop.name && shop.addresses[0]].filter(Boolean).join(' · ');
}
function renderAddress() {
  const shop = directory[currentShop];
  const address = currentAddress;
  const point=shop.points?.[address];
  const center=point || [shop.coords[1],shop.coords[0]];
  const params=new URLSearchParams({ll:center.join(','),z:point?'16':'10',l:'map'});
  if(point)params.set('pt',point.join(',')+',pm2rdm');
  if(shop.mapId){
    $('#map-route').href=shop.source;
    $('#map-route').innerHTML='Открыть карту на сайте КВИЛ <span class="icon-arrow icon-external" aria-hidden="true"></span>';
    return;
  }
  $('#map-route').href='https://yandex.ru/maps/?'+(point?
    new URLSearchParams({rtext:origin+'~'+point[1]+','+point[0],rtt:'auto'}):params);
  if(address && !point){
    const formatted=displayAddress(address);
    const hasCity=formatted.split(',').some(part=>part.trim().replace(/^(?:г|пгт)\.\s*/i,'').toLowerCase()===shop.city.toLowerCase());
    const destination=hasCity?formatted:shop.city+', '+formatted;
    $('#map-route').href='https://yandex.ru/maps/?'+new URLSearchParams({rtext:origin+'~'+destination,rtt:'auto'});
  }
  $('#map-route').innerHTML=address?'Построить маршрут':'Открыть город в Яндекс Картах <span class="icon-arrow icon-external" aria-hidden="true"></span>';
}
function displayAddress(address) {
  return address.replace(/^г\.\s*/i,'').replace(/,\s*/g,', ').replace(/(ул\.|д\.|просп\.)\s*/gi,'$1 ').trim();
}
function formatShopName(name){
  return name.replace(/"([^"]+)"/g,'«$1»');
}
function contactText(line){
  const pattern=/(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:https?:\/\/)?(?:[\p{L}\d-]+\.)+(?:ru|рф|kz|by|com|global|info)(?:\/[^\s,;]*)?|(?:\+?\d|\(\d)[\d ()-]{7,}\d)/giu;
  let out='',offset=0;
  for(const m of line.matchAll(pattern)){
    out+=esc(line.slice(offset,m.index));
    let label=m[0], href='';
    if(label.includes('@'))href='mailto:'+label;
    else if(/\p{L}/u.test(label))href=/^https?:/i.test(label)?label:'https://'+label;
    else {
      const digits=label.replace(/\D/g,'');
      if(digits.length===10)href='tel:+7'+digits;
      if(digits.length===11 && /^[78]/.test(digits))href='tel:+7'+digits.slice(1);
      if(digits.length===12 && digits.startsWith('375'))href='tel:+'+digits;
      if(label==='(4722)31-59-24')label='+7 (4722) 31-59-24';
    }
    out+=href?external(href,esc(label)):esc(label);
    offset=m.index+m[0].length;
  }
  return out+esc(line.slice(offset));
}
function contactRows(shop,address){
  const rows=[];
  let section='';
  const splitContacts=shop.addresses.length>1 && shop.addresses.every(a=>{
    const pos=shop.details.findIndex(l=>l.includes(a));
    return pos>=0 && /тел|моб/i.test(shop.details.slice(pos,pos+2).join(' '));
  });
  for(let line of shop.details){
    const addr=shop.addresses.find(a=>line.includes(a));
    if(addr){
      section=addr;
      line=line.slice(line.indexOf(addr)+addr.length).replace(/^\s*[,;]\s*/,'').trim();
    }
    if(!line||/^_+$|^город:\s*|^п\. г\. т\.:/i.test(line))continue;
    if(splitContacts && section && section!==address)continue;
    if(line==='пн-пт : 8:15-17:00, суб: 9:00-15:00, вс-выходной'){
      rows.push('Пн–пт　8:15–17:00','Сб　9:00–15:00','Вс　выходной');continue;
    }
    line=line.replace(/^Телефоны?:/i,'Телефон: ').replace(/^(Тел\.|Моб\.|Сайт|E-mail):\s*/i,'$1: ');
    if(!rows.includes(line))rows.push(line);
  }
  return rows.map(line=>'<p>'+contactText(line)+'</p>').join('');
}
function addressParts(raw,city){
  let street=displayAddress(raw).replace(/<br\s*\/?>/gi,'').replace(/^(?:\d{6}[,\s]+)?(?:Россия[,\s]+)?/i,'');
  street=street.replace(/^(?:город[:\s]+|г\.\s*|г\s+)/i,'');
  street=street.replace(/^пгт\.\s*|^п\.\s*/i,'');
  const pos=street.toLocaleLowerCase('ru').indexOf(city.toLocaleLowerCase('ru'));
  if(pos>=0 && (pos===0 || street.slice(0,pos).includes('обл.'))){
    const rest=street.slice(pos+city.length);
    if(/^[,\s]/.test(rest))street=rest.replace(/^[,\s]+/,'');
  }
  const [line,...notes]=street.split('(');
  return {street:line.replace(/[,\s]+$/,''),note:notes.join('(').replace(/\)/g,'').trim()};
}
function brandStore(shop){return shop.name.startsWith('Фирменный магазин')}
function storeName(shop){
  return formatShopName(shop.name).replace(/^Фирменный магазин\s*«(.+)»$/,'$1').replace(/<br>/gi,'');
}
const weekdayNames=['вс','пн','вт','ср','чт','пт','сб'];
function renderHours(now=new Date()){
  const shop=directory[currentShop],hours=shop?.hours;
  const table=$('#hours-table'),status=$('#hours-status');
  table.hidden=!hours;status.hidden=!hours;
  if(!hours)return;
  const clock=new Intl.DateTimeFormat('en-GB',{timeZone:shop.timeZone,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now);
  const parts=Object.fromEntries(clock.map(p=>[p.type,p.value]));
  const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(parts.weekday);
  const minutes=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
  const time=Number(parts.hour)*60+Number(parts.minute);
  table.innerHTML=hours.map(([label,days,start,end])=>'<tr'+(days.includes(day)?' class="today"':'')+'><th scope="row">'+esc(label)+'</th><td>'+(start?start+'–'+end:'выходной')+'</td></tr>').join('');
  const today=hours.find(row=>row[1].includes(day));
  if(!today){status.textContent='';return}
  const [, ,open,close]=today;
  let text='Закрыто';
  if(open && time<minutes(open))text='Откроется в '+open;
  if(open && time>=minutes(open) && time<minutes(close))text='Открыто до '+close;
  status.textContent='Сегодня, '+weekdayNames[day]+' · '+text;
}
setInterval(()=>{if(!document.hidden)renderHours()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderHours()});
function cityKey(value){
  return value.trim().toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/^г[.]\s*/,'').replace(/[‐‑–—]/g,'-').replace(/\s+/g,' ');
}
const citiesByKey=new Map(sortedCities.map(city=>[cityKey(city),city]));


const points=[];
const dealerKeys=new Set();
directory.forEach((shop,i)=>{
  const key=JSON.stringify([shop.city,shop.name,shop.details]);
  if(dealerKeys.has(key))return;
  dealerKeys.add(key);
  for(const address of shop.addresses.length?shop.addresses:['']){
    const point=shop.points?.[address];
    points.push({i,address,city:branchCity(shop,address),latlng:point?[point[1],point[0]]:shop.coords});
  }
});
const mapHost=$('#dealer-map');
const widget=document.createElement('iframe');
widget.title='Яндекс Карты · Дилеры и магазины';widget.loading='lazy';

let dealerMap=null,activePoint=null,visiblePoints=points;
let layouts,markers,cluster,cityLayer;
function pointBounds(){
  const lats=visiblePoints.map(p=>p.latlng[0]),lons=visiblePoints.map(p=>p.latlng[1]);
  return [[Math.min(...lats),Math.min(...lons)],[Math.max(...lats),Math.max(...lons)]];
}
// Claude, карта на телефоне: запасной виджет грузим только если API Яндекс Карт не загрузилось — без двойной загрузки
let widgetAllowed=false;
function allowWidget(){if(dealerMap||widgetAllowed)return;widgetAllowed=true;updateWidget()}
function enableDealerMap(){
  mapHost.append(widget);
  const sdk=document.createElement('script');
  sdk.src='assets/dealer-map.js?v=cd12b5d';
  sdk.onerror=allowWidget;
  document.head.append(sdk);
  setTimeout(allowWidget,8000);
}
function updateWidget(){
  if(!widgetAllowed)return;
  const bounds=pointBounds();
  const params=new URLSearchParams({l:'map',scroll:matchMedia('(pointer:coarse)').matches?'false':'true'});
  const [[south,west],[north,east]]=bounds;
  if(south===north && west===east){params.set('ll',[west,south]);params.set('z','15')}
  else{
    const mercator=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
    const centerLat=Math.atan(Math.sinh((mercator(north)+mercator(south))/2))*180/Math.PI;
    const zoomX=Math.log2((mapHost.clientWidth-64)*360/(256*(east-west)));
    const zoomY=Math.log2((mapHost.clientHeight-64)*2*Math.PI/(256*(mercator(north)-mercator(south))));
    params.set('ll',[(west+east)/2,centerLat]);
    params.set('z',String(Math.max(1,Math.min(16,Math.floor(Math.min(zoomX,zoomY))))));
  }
  if(focusedDealer){
    params.set('ll',[focusedDealer.latlng[1],focusedDealer.latlng[0]]);
    params.set('z',directory[focusedDealer.i].points?.[focusedDealer.address]?'14':'11');
  }
  params.set('pt',points.map(p=>[p.latlng[1],p.latlng[0],p===activePoint?'pm2rdl':'pm2orm'].join(',')).join('~'));
  const url='https://yandex.ru/map-widget/v1/?'+params;
  if(widget.src!==url)widget.src=url;
}
let focusedDealer=null;
function fitDealers(){
  if(!dealerMap){updateWidget();return}
  dealerMap.container.fitToViewport();
  if(focusedDealer){
    dealerMap.setCenter(focusedDealer.latlng,directory[focusedDealer.i].points?.[focusedDealer.address]?14:11,{duration:300});
    return;
  }
  const bounds=pointBounds();
  if(bounds[0].every((v,i)=>v===bounds[1][i]))dealerMap.setCenter(bounds[0],15);
  else dealerMap.setBounds(bounds,{zoomMargin:32,checkZoomRange:false,duration:0});
}
function showDealerPins(){
  if(dealerMap){
    dealerMap.geoObjects.removeAll();
    cluster.removeAll();cityLayer.removeAll();
    // Claude, карта: при выборе города метки других городов не пропадают — город отдельно без объединения, остальные в кластерах
    const inCity=new Set(visiblePoints===points?[]:visiblePoints);
    cluster.add(points.filter(p=>!inCity.has(p)).map(p=>markers.get(p)));dealerMap.geoObjects.add(cluster);
    if(inCity.size){for(const p of inCity)cityLayer.add(markers.get(p));dealerMap.geoObjects.add(cityLayer)}
  }
  fitDealers();
}
function highlightDealer(point){
  if(markers && activePoint)markers.get(activePoint).options.set({iconLayout:layouts.normal,zIndex:0});
  activePoint=point;
  if(markers && point)markers.get(point).options.set({iconLayout:layouts.selected,zIndex:1000});
  if(!dealerMap && point)updateWidget();
}
let dealerWidth=0;
new ResizeObserver(([entry])=>{
  if(dealerWidth!==entry.contentRect.width){dealerWidth=entry.contentRect.width;fitDealers()}
}).observe(mapHost);
let selectFromMap=()=>false;
function renderCity(query='',requestedPoint=null,unknown=false){
  selectFromMap=()=>false;
  const panel=$('#dealer-address-details');
  const contacts=$('#dealer-contact-card');
  $('.dealer-scroll').append(contacts);
  contacts.hidden=true;
  focusedDealer=null;
  const preferred=citiesByKey.get(cityKey(query));
  citySelect.value=preferred || query;
  $('#dealer-online').classList.remove('emphasis');
  closeSuggestions();
  $('#dealer-online').classList.toggle('no-match',unknown);
  $('#dealer-online').hidden=!unknown;
  $('#online-message').textContent='Извините, в этом городе нас пока нет.';
  const browser=$('.dealer-browser');
  browser.classList.toggle('has-shop',!!preferred);
  for(const el of [$('.dealer-sidebar'),$('.dealer-city-head')])el.hidden=!preferred;
  panel.hidden=true;
  currentShop=undefined;currentAddress='';
  highlightDealer(null);
  if(!preferred){
    $('#dealer-options').replaceChildren();
    if(visiblePoints!==points || !widget.src){visiblePoints=points;showDealerPins()}
    return;
  }
  const choices=points.filter(point=>point.city===preferred);
  visiblePoints=choices;
  showDealerPins();
  function selectChoice(index,fromMap=false){
    const {i,address}=choices[index],shop=directory[i];
    cards[index].dataset.contactSource=fromMap?'dealer_map':'dealer_list';
    landingGoal('dealer_select',{...dealerContext(cards[index]),view:fromMap?'map':'list'});currentShop=i;currentAddress=address;
    citySelect.value=preferred;
    focusedDealer=choices[index];
    highlightDealer(choices[index]);
    fitDealers();
    const parts=addressParts(address,preferred);
    $('#shop-type').hidden=!brandStore(shop);
    $('#shop-name').textContent=storeName(shop);
    $('#display-address').textContent=parts.street || (shop.mapId?preferred:'Адрес уточняется');
    $('#address-note').textContent=parts.note;
    $('#address-note').hidden=!parts.note;
    const details=$('#shop-details');
    details.innerHTML=contactRows(shop,address);
    for(const row of Array.from(details.children)){if(/^Адрес:/i.test(row.textContent.trim()))row.remove()}
    if(shop.hours){
      for(const row of Array.from(details.children)){
        if(/^(?:пн|сб|вс|ежедневно|часы работы|режим работы)/i.test(row.textContent))row.remove();
      }
    }
    renderHours();
    const phoneRows=Array.from(details.children).filter(row=>row.querySelector('a[href^="tel:"]'));
    $('#dealer-phones').replaceChildren(...phoneRows);
    decorateContacts(phoneRows,details);
    buttons[index].parentElement.append(contacts);
    contacts.hidden=false;
    list.querySelector('.dealer-choice[aria-expanded="true"]')?.setAttribute('aria-expanded','false');
    buttons[index].setAttribute('aria-expanded','true');
    $('.dealer-browser').classList.add('has-shop');
    // Claude, карта на телефоне: плашка «Построить маршрут» поверх карты убрана, маршрут — в карточке магазина
    panel.hidden=true;
    renderAddress();
    // Claude, карточки дилеров: «Город в Яндекс Картах» убран, маршрут — только при известном адресе
    let route=contacts.querySelector('.dc-route');
    if(shop.addresses.length){
      if(!route){route=document.createElement('a');route.className='dc-route';route.target='_blank';route.rel='noopener';contacts.append(route)}
      route.href=$('#map-route').href;route.innerHTML=DC_ICON.pin+'<span>'+esc(shop.routeLabel || 'Маршрут')+'</span>';
    }else route?.remove();
    if(fromMap){
      group.replaceChildren(...cards);group.prepend(cards[index]);
      cards[index].scrollIntoView({block:'nearest',behavior:scrollBehavior()});
    }

  }

  choices.sort((a,b)=>Number(brandStore(directory[b.i]))-Number(brandStore(directory[a.i])) || directory[a.i].name.localeCompare(directory[b.i].name,'ru'));
  const list=$('#dealer-options');
  const group=document.createElement('section'),buttons=[],cards=[];
  const n=choices.length;
  const plural=new Intl.PluralRules('ru').select(n);
  const noun=({one:'точка',few:'точки',many:'точек'})[plural] || 'точек';
  $('#dealer-count').textContent=preferred+' · '+n+' '+noun+' продаж';
  for(const [k,{i,address}] of choices.entries()){
    const shop=directory[i];
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='dealer-choice';
    btn.setAttribute('aria-controls',panel.id+' '+contacts.id);
    btn.setAttribute('aria-expanded','false');
    if(brandStore(shop)){
      const type=document.createElement('small');
      type.className='brand-type';type.textContent='Фирменный магазин';btn.append(type);
    }
    const parts=addressParts(address,preferred);
    // Claude, шаг 9: в строке списка всегда название, под ним адрес
    btn.append(storeName(shop));
    const hasPhone=shop.details.some(l=>/^Телефон/i.test(l));
    const where=document.createElement('span');where.textContent=parts.street || (hasPhone?'Адрес уточняйте по телефону':'Адрес уточняется');btn.append(where);
    if(parts.note){const note=document.createElement('small');note.textContent=parts.note;btn.append(note)}
    btn.onclick=()=>{
      cancelLocate();
      if(btn.getAttribute('aria-expanded')==='true'){
        btn.setAttribute('aria-expanded','false');
        panel.hidden=true;contacts.hidden=true;
       }else{
        selectChoice(k);

      }
    };
    buttons.push(btn);
    // Claude, шаг 9 (вариант B): магазин карточкой, первый телефон виден сразу
    const card=document.createElement('div');card.className='dealer-card';card.dataset.storeType=brandStore(shop)?'brand_store':'partner';card.dataset.contactSource='dealer_list';card.dataset.dealer=shop.name;card.dataset.point=i+'-'+shop.addresses.indexOf(address);card.dataset.city=preferred;
    if (dealerPointIds[shop.code]) card.dataset.dealerPointId = dealerPointIds[shop.code];
    card.append(btn);
    const phone=(shop.details.find(l=>/^Телефон/i.test(l))||'').replace(/^Телефоны?:\s*/i,'').split(/[,;]/)[0].trim();
    if(phone){const a=document.createElement('a');a.className='dc-phone';let d=phone.replace(/[^\d+]/g,'');if(/^8\d{10}$/.test(d))d='+7'+d.slice(1);else if(/^\d{10}$/.test(d))d='+7'+d;a.href='tel:'+d;a.innerHTML=DC_ICON.phone+'<span>'+esc(phone)+'</span>';card.append(a)}
    else if(shop.phonePlaceholder){
      const label=document.createElement('span');
      label.className='dc-phone';
      label.innerHTML=DC_ICON.phone+'<span>'+esc(shop.phonePlaceholder)+'</span>';
      card.append(label);
    }
    group.append(card);cards.push(card);
  }
  list.replaceChildren(group);

  if(requestedPoint)selectChoice(choices.indexOf(requestedPoint),true);
  selectFromMap=point=>{const k=choices.indexOf(point);if(k<0)return false;if(buttons[k].getAttribute('aria-expanded')!=='true')selectChoice(k,true);else {cards[k].dataset.contactSource='dealer_map';cards[k].scrollIntoView({block:'nearest',behavior:scrollBehavior()})}return true};
}
// Claude, карточки дилеров: звонок — главной кнопкой, почта и сайт — строками с иконками
const DC_SVG=d=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const DC_ICON={
  phone:DC_SVG('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
  mail:DC_SVG('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  web:DC_SVG('<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>'),
  pin:DC_SVG('<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>')
};
function dcIconRow(row,icon){
  const first=row.firstChild;
  if(first?.nodeType===3)first.textContent=first.textContent.replace(/^\s*(?:E-mail|Эл\. ?почта|Сайт|Телефоны?|Тел\.|Моб\.)\s*:\s*/i,'');
  row.classList.add('dc-row');row.insertAdjacentHTML('afterbegin',DC_ICON[icon]);
}
function decorateContacts(phoneRows,details){
  const box=$('#dealer-phones');
  const tels=phoneRows.flatMap(r=>[...r.querySelectorAll('a[href^="tel:"]')]);
  if(!tels.length){box.replaceChildren();}
  else{
    const call=document.createElement('a');
    call.className='dc-call';call.href=tels[0].href;
    call.innerHTML=DC_ICON.phone+'<span>Позвонить '+esc(tels[0].textContent.trim())+'</span>';
    tels[0].remove();
    for(const row of phoneRows){
      if(!row.querySelector('a[href^="tel:"]')){row.remove();continue}
      dcIconRow(row,'phone');
      row.innerHTML=row.innerHTML.replace(/(<\/svg>)\s*[,;]\s*/,'$1');
      details.prepend(row);
    }
    box.replaceChildren(call);
  }
  for(const row of [...details.children]){
    if(row.classList.contains('dc-row'))continue;
    const link=row.querySelector('a');
    if(link?.href.startsWith('mailto:'))dcIconRow(row,'mail');
    else if(link && /^https?:/.test(link.getAttribute('href'))){
      dcIconRow(row,'web');
      link.textContent=link.textContent.replace(/^https?:\/\//i,'').replace(/^www\./i,'').replace(/\/$/,'');
    }
  }
}
function cancelLocate() {
  locationRequest++;
  $('#location-status').textContent='';
}
const suggestionList=$('#city-names');
let activeSuggestion=-1;
function closeSuggestions(){
  suggestionList.hidden=true;
  suggestionList.replaceChildren();
  citySelect.setAttribute('aria-expanded','false');
  citySelect.removeAttribute('aria-activedescendant');
  activeSuggestion=-1;
}
function searchDealer(submitted){
  cancelLocate();
  const value=citySelect.value,key=cityKey(value);
  const matches=key?sortedCities.filter(name=>cityKey(name).startsWith(key)):[];
  if(submitted && key && (matches.length<=1 || citiesByKey.has(key)))landingGoal('city_search',{city:citiesByKey.get(key)||matches[0]||'unknown',result:matches.length?'found':'not_found'});
  if(submitted && matches.length===1){renderCity(matches[0]);return}
  renderCity(value,null,!!key && !matches.length);
  if(!matches.length || citiesByKey.has(key))return;
  for(const [index,name] of matches.entries()){
    const option=document.createElement('div');
    option.setAttribute('role','option');option.setAttribute('aria-selected','false');
    option.id='dealer-city-option-'+index;option.textContent=name;
    option.onmousedown=e=>e.preventDefault();
    option.onclick=()=>{landingGoal('city_search',{city:name,result:'found'});renderCity(name)};
    suggestionList.append(option);
  }
  suggestionList.hidden=false;citySelect.setAttribute('aria-expanded','true');
}
citySelect.oninput=()=>searchDealer(false);
$('.city-clear').onclick = () => {
  citySelect.value = '';
  citySelect.focus();
  citySelect.dispatchEvent(new Event('input', {bubbles:true}));
};
citySelect.onkeydown=e=>{
  if(suggestionList.hidden)return;
  const items=[...suggestionList.children];
  if(e.key==='Escape'){e.preventDefault();closeSuggestions();return}
  if(e.key==='Enter' && activeSuggestion>=0){
    e.preventDefault();items[activeSuggestion].click();return;
  }
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();
  activeSuggestion=e.key==='ArrowDown'?(activeSuggestion+1)%items.length:
    (activeSuggestion<=0?items.length-1:activeSuggestion-1);
  items.forEach((item,i)=>item.setAttribute('aria-selected',String(i===activeSuggestion)));
  const option=items[activeSuggestion];
  citySelect.setAttribute('aria-activedescendant',option.id);option.scrollIntoView({block:'nearest'});
};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.city-field'))closeSuggestions()});
citySelect.addEventListener('blur',()=>setTimeout(()=>{if(!document.activeElement.closest('.city-field'))closeSuggestions()},0));
$('#city-search').onsubmit=event=>{event.preventDefault();searchDealer(true)};
$('#all-dealer-cities').onclick=()=>{cancelLocate();renderCity()};
renderCity();
$('#locate-shop').onclick=()=>{
  const request=++locationRequest, status=$('#location-status');
  function unavailable(){
    if(request!==locationRequest)return;
    origin='';citySelect.value='';renderCity();
    status.textContent='';
  }
  if(!navigator.geolocation){unavailable();return}
  status.textContent='Определяем местоположение…';
  navigator.geolocation.getCurrentPosition(({coords})=>{
    if(request!==locationRequest)return;
    origin=coords.latitude+','+coords.longitude;
    const rad=Math.PI/180;
    function distance(lat,lon) {
      const h=Math.sin((lat-coords.latitude)*rad/2)**2+
        Math.cos(coords.latitude*rad)*Math.cos(lat*rad)*Math.sin((lon-coords.longitude)*rad/2)**2;
      return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
    }
    let nearest=null,km=Infinity;
    for(const point of points){
      const d=distance(...point.latlng);
      if(d<km){nearest=point;km=d}
    }
    if(km<=100)renderCity(nearest.city);
    else{renderCity();$('#online-message').textContent='Поблизости пока нет дилеров.';$('#dealer-online').hidden=false;$('#dealer-online').classList.add('emphasis')}
    status.textContent='';
  },unavailable,
  {timeout:10000,maximumAge:120000});
};
// Claude, шаг 13: запрос дилеру из справочника (ТЗ, раздел 5) — выбор реального дилера, затем готовый текст
const da={req:null,city:'',view:'list',point:null,origin:null};
const daLower={'211':'грунт УниЭпокс 211','232':'эмаль PUR 232','222':'грунт-эмаль ИП 222',mat:'грунт-эмаль ИП 222 матовая',kovka:'грунт-эмаль Ковка'};
function daPhone(shop){const raw=(shop.details.find(l=>/^Телефон/i.test(l))||'').replace(/^Телефоны?:\s*/i,'').split(/[,;]/)[0].trim();if(!raw)return null;let d=raw.replace(/[^\d+]/g,'');if(/^8\d{10}$/.test(d))d='+7'+d.slice(1);else if(/^\d{10}$/.test(d))d='+7'+d;return {raw:raw==='(4722)31-59-24'?'+7 (4722) 31-59-24':raw,href:'tel:'+d}}
function daHours(shop){
  if(shop.hours){const day=new Date().getDay(),row=shop.hours.find(r=>r[1].includes(day));return row?(row[2]?'Сегодня '+row[2]+'–'+row[3]:'Сегодня выходной'):''}
  const k=shop.details.findIndex(l=>/^Режим работы/i.test(l));const line=k>=0?(shop.details[k].replace(/^Режим работы:?\s*/i,'')||shop.details[k+1]||''):(shop.details.find(l=>/^(пн|ежедневно)/i.test(l))||'');
  return line.replace(/\s*:\s*/g,' ').replace(/(\d)-(\d)/g,'$1–$2').trim();
}
function daKm(p){if(!da.origin)return null;const [la,lo]=da.origin,rad=Math.PI/180,[b1,b2]=p.latlng;const h=Math.sin((b1-la)*rad/2)**2+Math.cos(la*rad)*Math.cos(b1*rad)*Math.sin((b2-lo)*rad/2)**2;return 12742*Math.asin(Math.sqrt(Math.min(1,h)))}
const daFmtKm=km=>km==null?'':(km<10?km.toFixed(1).replace('.',','):Math.round(km))+' км';
function daPoints(){
  let list=da.city?points.filter(p=>p.city===da.city):points.slice();
  if(da.origin)list.sort((a,b)=>daKm(a)-daKm(b));
  else list.sort((a,b)=>(da.city?0:a.city.localeCompare(b.city,'ru'))||Number(brandStore(directory[b.i]))-Number(brandStore(directory[a.i]))||directory[a.i].name.localeCompare(directory[b.i].name,'ru'));
  return list;
}
function daMapUrl(pts,host){
  const lats=pts.map(p=>p.latlng[0]),lons=pts.map(p=>p.latlng[1]);
  const south=Math.min(...lats),north=Math.max(...lats),west=Math.min(...lons),east=Math.max(...lons);
  const params=new URLSearchParams({l:'map',scroll:matchMedia('(pointer:coarse)').matches?'false':'true'});
  if(south===north&&west===east){params.set('ll',[west,south]);params.set('z','14')}
  else{const m=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360)),c=Math.atan(Math.sinh((m(north)+m(south))/2))*180/Math.PI;
    const zx=Math.log2((host.clientWidth-64)*360/(256*(east-west))),zy=Math.log2((host.clientHeight-64)*2*Math.PI/(256*(m(north)-m(south))));
    params.set('ll',[(west+east)/2,c]);params.set('z',String(Math.max(1,Math.min(15,Math.floor(Math.min(zx,zy))))))}
  params.set('pt',pts.map(p=>[p.latlng[1],p.latlng[0],'pm2orm'].join(',')).join('~'));
  return 'https://yandex.ru/map-widget/v1/?'+params;
}
function daSummary(){const r=da.req;return `<div class="da-req"><div><small>${esc(r.label)}</small><strong>${esc(r.line)}</strong></div></div>`}
function daCard(p){
  const shop=directory[p.i],parts=addressParts(p.address,p.city),phone=daPhone(shop),hours=daHours(shop),km=daKm(p);
  const where=[parts.street||(shop.mapId?p.city:'Адрес уточняется'),!da.city&&!parts.street.includes(p.city)?p.city:'',daFmtKm(km)].filter(Boolean).join(' · ');
  return `<article class="da-card" data-dealer="${esc(shop.name)}" data-city="${esc(p.city)}" data-dealer-point-id="${dealerPointIds[shop.code] || ''}" data-point="${p.i}-${shop.addresses.indexOf(p.address)}" data-store-type="${brandStore(shop)?'brand_store':'partner'}" data-contact-source="purchase_dialog">${brandStore(shop)?'<small class="da-brand">Фирменный магазин</small>':''}<h3>${esc(storeName(shop))}</h3><p class="da-addr">${esc(where)}</p>${hours?`<p class="da-hours">${esc(hours)}</p>`:''}
    <div class="da-card-foot">${phone?`<a class="da-phone" href="${esc(phone.href)}">${esc(phone.raw)}</a>`:`<span class="da-phone">${esc(shop.phonePlaceholder || '')}</span>`}<button type="button" class="da-pick" data-p="${points.indexOf(p)}">${esc(da.req.cta)}</button></div></article>`;
}
function daStep1(body){
  const pts=daPoints(),unknown=da.typed&&!da.city;
  const head=da.city?`${da.city} · ${pts.length} ${ruPlural(pts.length,'точка','точки','точек')} продаж`:da.origin?'Все точки продаж · ближайшие сверху':`Все точки продаж · ${new Set(points.map(p=>p.city)).size} ${ruPlural(new Set(points.map(p=>p.city)).size,'город','города','городов')}`;
  // Катя 26.11: окно «Купить» — сначала маркетплейсы по товарам запроса, затем магазины
  const online=(da.req.ids||[]).map(id=>{const p=products.find(x=>x.id===id);const links=p?productShopLinks(p,'qz-shop'):'';
    return links?`<div class="da-online-row">${da.req.ids.length>1?`<span class="da-online-name">${esc(productTitles[id][1])}</span>`:''}<div class="da-online-links">${links}</div></div>`:''}).join('');
  body.innerHTML=`<h2 id="da-title" tabindex="-1">Где купить</h2>${daSummary()}
   ${online?`<section class="da-online" aria-labelledby="da-online-title"><h3 id="da-online-title" class="da-part">Онлайн</h3>${online}</section><h3 class="da-part">В магазине</h3>`:''}
   <form class="da-city" role="search"><label for="da-city-input" class="da-label">Ваш город</label><div class="da-city-row"><input id="da-city-input" list="da-cities" autocomplete="off" placeholder="Например, Белгород" value="${esc(da.typed||da.city)}"><button type="submit" class="da-find">Найти</button></div>
   <datalist id="da-cities">${sortedCities.map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
   <div class="da-city-tools"><button type="button" class="da-locate">Определить моё место</button>${da.city||da.typed?'<button type="button" class="da-all">Все города</button>':''}<span class="da-status" role="status"></span></div></form>
   ${unknown?`<div class="da-none"><p><strong>В городе «${esc(da.typed)}» пока нет дилеров.</strong> ${da.origin?'Ниже — ближайшие точки.':'Выберите город из списка, определите своё место или закажите онлайн.'}</p><div class="da-markets">${marketplaces.map(({key,name})=>{const a=document.querySelector('#buy [data-market-link="'+key+'"]');const href=a?.getAttribute('href');return href?`<a class="qz-shop" href="${esc(href)}" target="_blank" rel="noopener">${marketIcon(key)}${esc(name)}</a>`:''}).join('')}</div></div>`:''}
   <div class="da-switch" role="group" aria-label="Вид"><button type="button" data-view="list" aria-pressed="${da.view==='list'}">Списком</button><button type="button" data-view="map" aria-pressed="${da.view==='map'}">На карте</button></div>
   <p class="da-count">${esc(head)}</p>${da.view==='map'?'<div class="da-map"></div>':''}<div class="da-list">${pts.map(daCard).join('')}</div>
   <p class="da-note">Цену, наличие и колеровку уточняйте у продавца.</p>`;
  if(da.view==='map'){const host=$('.da-map',body),f=document.createElement('iframe');f.title='Яндекс Карты · точки продаж';f.loading='lazy';host.append(f);requestAnimationFrame(()=>{f.src=daMapUrl(pts,host)})}
  const input=$('#da-city-input',body);
  $('.da-city',body).onsubmit=e=>{e.preventDefault();const v=input.value.trim(),k=cityKey(v);const hit=citiesByKey.get(k)||(k?sortedCities.filter(c=>cityKey(c).startsWith(k)):[]).find((c,_,arr)=>arr.length===1);da.city=hit||'';da.typed=hit?'':v;daRender()};
  input.addEventListener('change',()=>{const hit=citiesByKey.get(cityKey(input.value));if(hit){da.city=hit;da.typed='';daRender()}});
  const all=$('.da-all',body);if(all)all.onclick=()=>{da.city='';da.typed='';daRender()};
  $('.da-locate',body).onclick=()=>{const st=$('.da-status',body);if(!navigator.geolocation){st.textContent='Браузер не определяет местоположение.';return}
    st.textContent='Определяем местоположение…';
    navigator.geolocation.getCurrentPosition(({coords})=>{da.origin=[coords.latitude,coords.longitude];let best=null,km=Infinity;for(const p of points){const d=daKm(p);if(d<km){km=d;best=p}}
      da.city=km<=100?best.city:'';da.typed='';daRender();if(km>100)$('.da-status',$('#da-body')).textContent='Поблизости пока нет дилеров — ниже ближайшие точки.'},
      ()=>{st.textContent='Не удалось определить место. Выберите город.'},{timeout:10000,maximumAge:120000})};
  $$('[data-view]',body).forEach(b=>b.onclick=()=>{da.view=b.dataset.view;daRender();$('[data-view="'+da.view+'"]',$('#da-body')).focus()});
  $$('.da-pick',body).forEach(b=>b.onclick=()=>{da.point=points[b.dataset.p];daRender()});
}
function daStep2(body){
  const p=da.point,shop=directory[p.i],parts=addressParts(p.address,p.city);
  const tmp=document.createElement('div');tmp.innerHTML=contactRows(shop,p.address);[...tmp.children].forEach(r=>{if(/^Адрес:/i.test(r.textContent.trim()))r.remove()});
  const centralEmail='info@kvil.ru';
  const dealerEmail=tmp.querySelector('a[href^="mailto:"]')?.getAttribute('href').slice(7);
  const recipient=dealerEmail || centralEmail;
  const subject=`Запрос по покрытиям GRANT2K — ${storeName(shop)}, ${p.city}`;
  function mailLink(to,text){
    const cc=to.toLowerCase()===centralEmail ? '' : '&cc='+centralEmail;
    return 'mailto:'+to+'?subject='+encodeURIComponent(subject)+cc+'&body='+encodeURIComponent(text.replace(/\r\n|\r|\n/g,'\r\n'));
  }
  body.innerHTML=`<h2 id="da-title" tabindex="-1">${esc(storeName(shop))}</h2><p class="da-addr">${esc([p.city,parts.street||'Адрес уточняется'].join(', '))}</p>
   <div class="da-contacts" data-dealer-point-id="${dealerPointIds[shop.code] || ''}" data-dealer="${esc(shop.name)}" data-city="${esc(p.city)}">${tmp.innerHTML}</div>
   <label class="da-label da-text-label" for="da-text">Текст запроса — можно изменить</label>
   <div class="da-text-wrap"><textarea id="da-text" rows="7">${esc(da.text??da.req.text)}</textarea>
     <button type="button" class="da-copy" title="Скопировать текст" aria-label="Скопировать текст">
       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1"/></svg>
     </button>
   </div>
   <span class="da-copied" role="status"></span>
   <div class="da-send"><a class="btn da-email">${dealerEmail?'Написать дилеру':'Написать в КВИЛ'}</a></div>`;
  const ta=$('#da-text',body);
  const contacts=[...body.querySelectorAll('.da-contacts a[href^="mailto:"]')].map(link=>[link,link.getAttribute('href').slice(7)]);
  function updateMailLinks(){
    $('.da-email',body).href=mailLink(recipient,ta.value);
    for(const [link,to] of contacts) link.href=mailLink(to,ta.value);
  }
  ta.oninput=()=>{da.text=ta.value;$('.da-copied',body).textContent='';updateMailLinks()};
  updateMailLinks();
  if(da.req.save&&sysOK){const r=sysSave(da.req.save,'quiz');const n=document.createElement('p');n.className='da-saved';n.setAttribute('role','status');
    n.innerHTML=r==='saved'||r==='exists'?favIcon(true,16)+' Комплект в избранном · <button type="button" class="da-ms">Открыть <span class="icon-chevron" aria-hidden="true"></span></button>':r==='full'?'В избранном уже 20 позиций — комплект не добавлен. Запрос можно отправить.':'';
    if(n.innerHTML){$('.da-addr',body).after(n);const m=$('.da-ms',n);if(m)m.onclick=openMySystems}}
  $('.da-copy',body).onclick=async()=>{const st=$('.da-copied',body);
    try{await navigator.clipboard.writeText(ta.value);st.textContent='Текст скопирован'}
    catch{ta.focus();ta.select();let ok=false;try{ok=document.execCommand('copy')}catch{}st.textContent=ok?'Текст скопирован':'Текст выделен — скопируйте его вручную'}};
}
function daBack(){if(da.point){da.point=null;daRender()}}
$('#da-back').onclick = daBack;
function daRender(){
  const d=$('#dealer-ask'),body=$('#da-body');
  $('#da-step').textContent=da.point?'Запрос дилеру':da.req.ids?'Купить':'Запрос дилеру · шаг 1 из 2';
  $('#da-back').hidden=!da.point;
  (da.point?daStep2:daStep1)(body);
  body.scrollTop=0;$('#da-title').focus({preventScroll:true});
}
function openDealerRequest(req,point=null){
  const known=citiesByKey.get(cityKey(citySelect.value||''));
  Object.assign(da,{req,point,text:null,typed:'',city:known||da.city||''});
  if(origin&&!da.origin){const [a,b]=origin.split(',').map(Number);if(!isNaN(a))da.origin=[a,b]}
  daRender();const d=$('#dealer-ask');if(!d.open){lastFocus=document.activeElement;d.showModal()}$('#da-title').focus({preventScroll:true});
}
$('#shop-request').onclick=()=>{
  if(!focusedDealer)return;
  // Катя 26.11: если пришли по кнопке «Купить», запрос сразу про выбранный товар или комплект
  if(buyFocus){if(buyFocus.length===1)openProductRequest(products.find(p=>p.id===buyFocus[0]),focusedDealer);
    else openSystemRequest(buyFocus,buyFocus.find(id=>id!=='211')||null,buyFocusAnswers,focusedDealer);return}
  openDealerRequest({label:'Ваш запрос',line:'Покрытия GRANT2K',cta:'Подготовить запрос',
    text:'Здравствуйте! Хочу заказать покрытие GRANT2K. Цвет уточню. Подскажите, пожалуйста, наличие, возможность колеровки, фасовку, цену и срок поставки.'},focusedDealer);
};
function openProductRequest(product,point=null){
  const detail=product.id==='211'?'Есть ли светло-серый грунт в наличии?':'Цвет уточню.';
  const terms=product.id==='211'?'фасовку, цену и срок поставки':'наличие, возможность колеровки, фасовку, цену и срок поставки';
  openDealerRequest({label:'Ваш товар',line:productTitles[product.id][1],cta:'Запросить товар',ids:[product.id],
    text:`Здравствуйте! Хочу заказать GRANT2K — ${daLower[product.id]}. ${detail} Подскажите, пожалуйста, ${terms}.`},point);
}
function openSystemRequest(ids,fin,ans,point=null){
  const items=ids.map((id,i)=>`${i+1}) ${daLower[id]}${id===fin?', цвет уточню':''}`);
  openDealerRequest({ids,label:'Ваша система',line:ids.map(id=>productTitles[id][1]).join(' + '),cta:'Запросить комплект',
    save:{items:ids.map(product=>({product})),answers:ans||{}},
    text:'Здравствуйте! Хочу заказать систему GRANT2K: '+items.join('; ')+'. Подскажите, пожалуйста, наличие, возможность колеровки, фасовку, цену и срок поставки.'},point);
}
// Катя 26.11: «Купить» не открывает отдельное окно, а ведёт в раздел «Где купить» с картой.
// Выбранный товар показан плашкой; Ozon и ВсеИнструменты ведут на этот товар, запрос дилеру — про него
var buyFocus=null,buyFocusAnswers={};
// ТЗ «онлайн по товару» (Катя 26.11): один товар — строка площадки ведёт на него, подпись «Купить …»;
// система — строка площадки не ссылка, под названием кнопки товаров (вариант В); товара нет на площадке — его не показываем
function marketFor(p,key){
  if(!p?.[key])return null;
  return {url:p[key],id:p.id,short:productTitles[p.id][1],verb:'Купить'};
}
const MK_ARROW='<span class="icon-arrow icon-external" aria-hidden="true"></span>';
function buyFocusPaint(){
  const chip=$('#buy-focus');
  $$('#buy .mk-set').forEach(e=>e.remove());
  const sel=(buyFocus||[]).map(id=>products.find(x=>x.id===id)).filter(Boolean);
  marketplaces.forEach(({key,name,storeUrl})=>{const card=$(`#buy [data-market="${key}"]`);if(!card)return;
    const sub=$('.mk-sub',card);if(sub&&!sub.dataset.base)sub.dataset.base=sub.textContent;
    let url=storeUrl,text=sub?.dataset.base,hide=false;
    if(sel.length===1){const m=marketFor(sel[0],key);if(m){url=m.url;text=m.verb+' '+m.short}else hide=true}
    else if(sel.length>1){hide=true;const ms=sel.map(p=>marketFor(p,key)).filter(Boolean);
      if(ms.length){const row=document.createElement('div');row.className='marketplace mk-set';
        row.innerHTML=`<div><strong>${$('strong img',card)?.outerHTML||''}${esc(name)}</strong><span class="mk-sub mk-pills">${ms.map(m=>`<a data-analytics-product="${esc(m.id)}" href="${esc(m.url)}" target="_blank" rel="noopener" aria-label="${esc(m.verb+' '+m.short+' на '+name)}">${esc(m.short)}${MK_ARROW}</a>`).join('')}</span></div>`;
        card.after(row)}}
    if(url)card.href=url;if(sub&&text)sub.textContent=text;card.hidden=hide});
  if(!buyFocus){chip.hidden=true;chip.innerHTML='';return}
  const name=buyFocus.map(id=>productTitles[id][1]).join(' + ');
  chip.innerHTML=`<img loading="lazy" src="${catalogPhoto({id:buyFocus[buyFocus.length-1]})}" alt=""><span>Вы выбрали: <b>${esc(name)}</b></span><button type="button" class="buy-focus-x" aria-label="Сбросить выбор товара"><span class="icon-close" aria-hidden="true"></span></button>`;
  chip.hidden=false;$('.buy-focus-x',chip).onclick=()=>{buyFocus=null;buyAttempt=null;buyFocusAnswers={};buyFocusPaint()};
}
let buyAttempt=null;
function goBuy(ids,answers){
  buyAttempt=lastControl?.closest('#quiz') && attempt?.finished ? attempt.id : null;
  landingGoal('where_to_buy_click',{where:controlContext().block,product:ids?.join('+') || 'unspecified',...(buyAttempt?{attempt:buyAttempt}:{})});
  buyFocus=ids&&ids.length?[...ids]:null;buyFocusAnswers=answers||{};buyFocusPaint();
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  setTimeout(()=>{jump($('#buy'));$('#buy-focus')?.focus?.({preventScroll:true})},60);
}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-dealer-product]');if(!a)return;
  e.preventDefault();goBuy([a.dataset.dealerProduct]);
});
// Claude, шаг 14: сохранение систем в этом браузере, «Система» в шапке, «Мои системы» (ТЗ, разделы 3, 6, 10)
const SYS_KEY='grant2k.systems.v2',SYS_MAX=20;
const sysOK=(()=>{try{localStorage.setItem(SYS_KEY+'.test','1');localStorage.removeItem(SYS_KEY+'.test');return true}catch{return false}})();
let sysPending=null; // удалённая, но ещё не стёртая запись: {rec,index,timer}
function sysRead(){if(!sysOK)return [];try{const d=JSON.parse(localStorage.getItem(SYS_KEY)||'{"version":2,"systems":[]}');if(!Array.isArray(d.systems))return [];
  const clean=d.systems.filter(s=>!Array.isArray(s?.items)||!s.items.some(it=>it&&Object.hasOwn(it,'colour')));
  if(clean.length!==d.systems.length)sysWrite(clean);
  return clean}catch{return []}}
function sysWrite(list){if(!sysOK)return false;try{localStorage.setItem(SYS_KEY,JSON.stringify({version:2,systems:list}));return true}catch{return false}}
// запись с неизвестным товаром не показываем и не считаем, но и не стираем
const sysValid=s=>Array.isArray(s?.items)&&s.items.length>0&&s.items.every(it=>products.some(p=>p.id===it.product));
const sysSig=items=>items.map(it=>it.product).sort().join('-');
function sysVisible(){return sysRead().filter(s=>sysValid(s)&&s.id!==sysPending?.rec.id)}
function sysFromQuiz(){const r=result(),fin=qzFinish(),ids=qzAlt()?r.ids.filter(id=>id==='211'||id===answers.variant):r.ids;
  return {ids,fin,items:ids.map(product=>({product})),answers:{...answers}}}
function sysExists(items){const k=sysSig(items);return sysVisible().some(s=>sysSig(s.items)===k)}
function sysSave(sys,source){
  if(!sysOK)return 'off';
  if(sysExists(sys.items))return 'exists';
  if(sysVisible().length>=SYS_MAX)return 'full';
  const list=sysRead();list.push({id:'s_'+Date.now(),savedAt:new Date().toISOString(),source,answers:sys.answers||{},items:sys.items});
  if(!sysWrite(list))return 'error';
  sysChanged();sysPulse();return 'saved';
}
// Катя 26.11: «Мои системы» стали «Избранным» — в шапке сердце со счётчиком вместо значка-банки
const FAV_PATH='M12 20.3s-7.3-4.4-9.1-9C1.6 7.9 3.7 4.6 7.1 4.6c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.4 0 5.5 3.3 4.2 6.7-1.8 4.6-9.1 9-9.1 9z';
const favIcon=(filled,size=20)=>`<svg class="fav-ico" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"><path d="${FAV_PATH}" fill="${filled?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
const favLabel=saved=>favIcon(saved)+(saved?'В избранном':'В избранное');
// подпись под кнопкой: cls — класс кнопки-ссылки, которая открывает избранное
function favNote(msg,saved,cls,errTail=''){
  return msg==='full'?`В избранном уже 20 позиций — удалите лишние в <button type="button" class="${cls}">«Избранном»</button>`
    :msg==='error'?'Не получилось добавить в избранное в этом браузере.'+errTail
    :saved?`Добавлено в избранное · <button type="button" class="${cls}">Открыть <span class="icon-chevron" aria-hidden="true"></span></button>`:'';
}
function sysPillUpdate(){const b=$('#sys-pill');if(!b)return;const n=sysVisible().length;b.hidden=!n;
  b.innerHTML=favIcon(n>0,24)+(n?`<span class="fav-label">Избранное</span><span class="sys-badge" aria-hidden="true">${n}</span>`:'');b.classList.toggle('has-fav',n>0);b.title='Избранное';
  b.setAttribute('aria-label',n?`Избранное: ${n}`:'Избранное: пока пусто')}
function sysPulse(){const b=$('#sys-pill');if(!b||matchMedia('(prefers-reduced-motion: reduce)').matches)return;b.classList.remove('is-pulse');void b.offsetWidth;b.classList.add('is-pulse');b.addEventListener('animationend',()=>b.classList.remove('is-pulse'),{once:true})}
function sysChanged(){sysPillUpdate();if(qzLink&&$('#quiz').open)qzLinkSave();cdSaveState();if($('#quiz').open&&quizStep==='result')qzSaveState();if($('#my-systems').open)msRender()}
// кнопка «Сохранить» в результате подбора
function qzSaveState(msg){
  const box=$('#quiz-body .qz-save');if(!box)return;const b=$('button',box),note=$('#quiz-body .qz-saved');
  if(!sysOK){box.hidden=true;return}
  const saved=sysExists(sysFromQuiz().items);
  b.innerHTML=favLabel(saved);b.setAttribute('aria-pressed',String(saved));b.classList.toggle('is-saved',saved);
  note.innerHTML=favNote(msg,saved,'qz-ms',' Купить можно и без этого.');
  const ms=$('.qz-ms',note);if(ms)ms.onclick=()=>openMySystems();
}
function qzSaveBind(body){
  const box=$('.qz-save',body);if(!box)return;
  $('button',box).onclick=()=>{if(qzChanged()){qzAsk('save');return}if(sysExists(sysFromQuiz().items)){openMySystems();return}const r=sysSave(sysFromQuiz(),'quiz');qzSaveState(r==='saved'||r==='exists'?'':r)};
  qzSaveState();
}
// «Мои системы»
const msMat={steel:'сталь и чугун',zinc:'оцинковка и алюминий',concrete:'бетон',wood:'дерево'};
const msObj={home:'Дом и участок',tech:'Прицепы и техника',equipment:'Металлоизделия и оборудование'};
function msTitle(s){const a=s.answers||{};return a.object||a.material?[msObj[a.object],msMat[a.material]].filter(Boolean).join(' · '):s.items.length>1?'Грунт и эмаль':qzName(s.items[0].product)}
function msCard(s){
  const line=s.items.map(it=>qzName(it.product)).join(' + '),title=msTitle(s);
  return `<article class="ms-card" data-id="${esc(s.id)}"><div class="ms-pics" aria-hidden="true">${s.items.map(it=>`<img loading="lazy" src="${catalogPhoto({id:it.product})}" alt="">`).join('')}</div>
    <div class="ms-info"><h3>${esc(title)}</h3>${line!==title?`<p class="ms-line ms-items">${s.items.map(it=>`<span>${esc(qzName(it.product)).replace(/ (\S+)$/,'&nbsp;$1')}</span>`).join('')}</p>`:''}</div>
    <div class="ms-acts"><button type="button" class="ms-buy">${s.items.length>1?'Купить комплект':'Купить'}</button><button type="button" class="ms-open">Подробнее</button><button type="button" class="ms-del" aria-label="Удалить из избранного: ${esc(title)}" title="Удалить"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/></svg></button></div></article>`;
}
function msRender(){
  const body=$('#ms-body'),list=sysVisible().slice().reverse();
  body.innerHTML=`<p class="ms-sub">Хранится в этом браузере, без регистрации</p>`+
   (list.length?`<div class="ms-list">${list.map(msCard).join('')}</div>`:`<div class="ms-empty"><p class="ms-empty-title">В избранном пока пусто</p></div>`)+
   `<div class="ms-quiz-more"><p>Нужно покрытие для другой задачи?</p><button type="button" class="ms-quiz-btn ms-quiz">Подобрать покрытие</button></div>`+
   (sysPending?`<div class="ms-toast" role="status"><span>Удалено из избранного</span><button type="button" class="ms-undo">Отменить</button></div>`:'<div class="ms-toast-live" role="status"></div>');
  const quiz=$('.ms-quiz',body);if(quiz)quiz.onclick=()=>{$('#my-systems').close();answers={};history=[];quizStep='material';quizPreset=null;quizReset();startAttempt();renderQuiz();if(!$('#quiz').open)openDialog($('#quiz'))};
  $$('.ms-card',body).forEach(card=>{const s=sysRead().find(x=>x.id===card.dataset.id);
    $('.ms-open',card).onclick=()=>msOpen(s);
    $('.ms-buy',card).onclick=()=>goBuy(s.items.map(it=>it.product),s.answers);
    $('.ms-del',card).onclick=()=>msDelete(s)});
  const undo=$('.ms-undo',body);if(undo)undo.onclick=msUndo;
}
function msFinalize(){if(!sysPending)return;clearTimeout(sysPending.timer);const id=sysPending.rec.id;sysPending=null;sysWrite(sysRead().filter(s=>s.id!==id));sysPillUpdate()}
function msDelete(s){msFinalize();sysPending={rec:s,timer:setTimeout(()=>{msFinalize();if($('#my-systems').open)msRender()},5000)};sysPillUpdate();msRender();$('.ms-undo',$('#ms-body'))?.focus()}
function msUndo(){if(!sysPending)return;clearTimeout(sysPending.timer);const id=sysPending.rec.id;sysPending=null;sysPillUpdate();msRender();$(`.ms-card[data-id="${CSS.escape(id)}"] .ms-del`,$('#ms-body'))?.focus()}
function msOpen(s){
  // Claude, шаг 15: система из каталога (без ответов подбора) открывается карточкой товара
  if(s.source==='catalog'||!s.answers?.material){const it=s.items.find(x=>x.product!=='211')||s.items[0];$('#my-systems').close();selectTab('Все',it.product);return}
  const a={...(s.answers||{})};answers={};quizPreset=null;quizReset();
  // восстановить путь подбора, чтобы «Назад» вёл по шагам этой системы
  Object.assign(answers,a);const path=qzPath();history=[];let partial={};
  for(const step of path){history.push({step,answers:{...partial},chosen:a[step]??null});partial[step]=a[step]}
  answers=a;quizStep=a.material?'result':'material';
  qzOrigin=quizStep==='result'?{id:s.id,items:s.items.map(it=>({...it}))}:null;
  $('#my-systems').close();renderQuiz();if(!$('#quiz').open)openDialog($('#quiz'));
}
function openMySystems(){msRender();const d=$('#my-systems');if(!d.open){lastFocus=document.activeElement;d.showModal()}$('#ms-title').focus({preventScroll:true})}
$('#my-systems').addEventListener('close',()=>{msFinalize()});
$('#sys-pill').onclick=openMySystems;
addEventListener('storage',e=>{if(e.key===SYS_KEY||e.key===null)sysChanged()});
sysPillUpdate();
// Claude, шаг 16: ссылка на систему, экран «по ссылке», случаи Б и В (ТЗ 7, 10; Miro «Подбор · по ссылке», «особый случай Б/В»)
var qzOrigin=null,qzAsking=null,qzLink=null;
const LINK_KEYS=['material','object','location','finish','variant'];
const linkEnc=v=>encodeURIComponent(String(v)).replace(/-/g,'%2D').replace(/\./g,'%2E');
function sysLink(items,ans={}){
  const u=new URL(location.origin+location.pathname);
  let q='s='+items.map(it=>linkEnc(it.product)).join('-');
  const a=LINK_KEYS.map(k=>ans[k]).filter(Boolean);if(a.length)q+='&a='+a.map(linkEnc).join('.');
  return u.href+'?'+q;
}
function sysShareText(items){
  const parts=items.map(it=>daLower[it.product]);
  return 'Система покрытия GRANT2K: '+parts.join(' + ');
}
async function copyText(text){
  try{await navigator.clipboard.writeText(text);return true}catch{}
  const t=document.createElement('textarea');t.value=text;t.setAttribute('readonly','');t.style.cssText='position:fixed;opacity:0;top:0;left:0';(document.querySelector('dialog[open]')||document.body).append(t);t.select();
  let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();return ok;
}
async function shareSystem(items,ans,btn){
  const url=sysLink(items,ans||{}),text=sysShareText(items);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'Система покрытия GRANT2K',text,url});return}catch(e){if(e&&e.name==='AbortError')return}}
  const ok=await copyText(url);if(!btn)return;
  const label=btn.dataset.label||btn.textContent;btn.dataset.label=label;
  btn.textContent=ok?'Ссылка скопирована':'Не удалось скопировать';
  if(ok){const icon=document.createElement('span');icon.className='icon-check';icon.setAttribute('aria-hidden','true');btn.prepend(icon, ' ')}
  btn.classList.add('is-done');
  clearTimeout(btn._t);btn._t=setTimeout(()=>{btn.textContent=label;btn.classList.remove('is-done')},3000);
}
// разбор ссылки: s — товары через «-», старый суффикс после точки игнорируется; a — ответы подбора (значения различимы, поэтому порядок не важен)
function parseSystemLink(){
  const m=location.search.match(/[?&]s=([^&]*)/);if(!m)return null;
  const dec=v=>{try{return decodeURIComponent(v)}catch{return null}};
  const items=[];let broken=!m[1];
  for(const part of m[1].split('-')){
    const pid=dec(part.split('.')[0]);
    if(!pid||!products.some(p=>p.id===pid)){broken=true;break}
    const it={product:pid};
    items.push(it);
  }
  if(!items.length||items.length>2)broken=true;
  const ans={},am=location.search.match(/[?&]a=([^&]*)/);
  if(am)for(const v of am[1].split('.').map(dec)){
    if(!v)continue;const key=['steel','zinc','concrete','wood'].includes(v)?'material':['home','tech','equipment'].includes(v)?'object':['inside','outside'].includes(v)?'location':['gloss','satin','hammer'].includes(v)?'finish':['222','mat'].includes(v)?'variant':null;
    if(key)ans[key]=v;
  }
  return {broken,items:broken?[]:items,answers:ans};
}
function stripLinkParams(){const u=new URL(location.href);u.searchParams.delete('s');u.searchParams.delete('a');window.history.replaceState(window.history.state,'',u.pathname+u.search+u.hash)}
function qzLinkHead(){
  $('#quiz-progress').textContent='Вам отправили систему покрытия';$('#quiz-bar').innerHTML='';$('#quiz-back-top').hidden=true;
  $('#quiz').classList.add('qz-sheet','has-result');
}
function qzLinkRender(){
  const L=qzLink,body=$('#quiz-body');body.onclick=null;quizStep='link';qzLinkHead();
  if(L.broken){
    body.innerHTML=`<span class="qz-badge">По ссылке</span><h2 id="quiz-title" tabindex="-1">Ссылка устарела или повреждена</h2><p class="qz-sub">Систему по этой ссылке открыть не получилось. Подберите покрытие заново — это займёт минуту.</p><div class="qz-foot qz-actions"><button type="button" class="btn qz-link-quiz">Подобрать покрытие</button></div>`;
  }else{
    const ids=L.items.map(it=>it.product),finIt=L.items.find(it=>it.product!=='211')||null,fin=finIt?.product||null;
    const a=L.answers,title=a.material?'Система покрытия для '+(qzMatGen[a.material]||'вашей задачи'):'Система покрытия';
    body.innerHTML=`<span class="qz-badge">По ссылке</span><h2 id="quiz-title" tabindex="-1">${esc(title).replace(/(^|\s)(и|для|в|на|с|по)\s/g,'$1$2&nbsp;')}</h2>
      ${systemSteps(ids,'link')}
      <div class="qz-foot qz-actions"><div class="qz-act-row"><button type="button" class="btn qz-dealer">${ids.length>1?'Купить комплект':'Купить'}</button><div class="qz-save"${sysOK?'':' hidden'}><button type="button" class="qz-save-btn" aria-pressed="false">В избранное</button></div><button type="button" class="qz-share qz-link-quiz">Подобрать покрытие</button></div><p class="qz-saved" aria-live="polite"></p><p class="qz-link-note">Без регистрации: избранное хранится в этом браузере</p></div>`;
    $('.qz-dealer',body).onclick=()=>goBuy(ids,{...a});
    $('.qz-save-btn',body).onclick=()=>{const items=qzLinkItems();if(sysExists(items)){openMySystems();return}const r=sysSave({items,answers:{...a}},'link');qzLinkSave(r==='saved'||r==='exists'?'':r)};
    $$('[data-link-product]',body).forEach(b=>b.onclick=()=>{const id=b.dataset.linkProduct;$('#quiz').close();openProduct(id)});
    qzLinkSave();
  }
  const q=$('.qz-link-quiz',body);if(q)q.onclick=()=>{qzLink=null;stripLinkParams();answers={};history=[];quizStep='material';quizPreset=null;quizReset();startAttempt();renderQuiz()};
  $('#quiz-title').focus({preventScroll:true});body.scrollTop=0;
}
function qzLinkItems(){return qzLink.items}
function qzLinkSave(msg){
  const body=$('#quiz-body'),b=$('.qz-save-btn',body),note=$('.qz-saved',body);if(!b||!qzLink||qzLink.broken)return;
  const saved=sysExists(qzLinkItems());
  b.innerHTML=favLabel(saved);b.setAttribute('aria-pressed',String(saved));b.classList.toggle('is-saved',saved);
  note.innerHTML=favNote(msg,saved,'qz-ms');
  const ms=$('.qz-ms',note);if(ms)ms.onclick=()=>openMySystems();
}
function openSystemFromLink(){
  const L=parseSystemLink();if(!L)return;
  qzLink=L;answers={...L.answers};history=[];quizPreset=null;quizChoice=null;qzOrigin=null;qzAsking=null;
  qzLinkRender();if(!$('#quiz').open)openDialog($('#quiz'));qzLinkRender();
}
// случай В: открыл сохранённую систему, изменил состав — перед закрытием или сохранением спросить
function qzChanged(){return !!qzOrigin&&!qzAsking&&quizStep==='result'&&sysSig(sysFromQuiz().items)!==sysSig(qzOrigin.items)}
function qzDiff(oldItems,newItems){
  const describe=items=>items.map(it=>qzName(it.product)).join(' + ');
  return {lead:'Вы изменили состав системы.',previous:describe(oldItems),next:describe(newItems)};
}
function qzAsk(trigger){
  const body=$('#quiz-body'),sys=sysFromQuiz(),sig=sysSig(sys.items);qzAsking=trigger;
  const other=sysVisible().find(x=>x.id!==qzOrigin.id&&sysSig(x.items)===sig);
  const d=qzDiff(qzOrigin.items,sys.items);
  $('#quiz-progress').textContent='Избранное';$('#quiz-bar').innerHTML='';$('#quiz-back-top').hidden=true;
  body.onclick=null;
  body.innerHTML=`<h2 id="quiz-title" tabindex="-1">${other?'Такая система уже в избранном':'Обновить избранное?'}</h2><p class="qz-sub">${esc(d.lead)}</p>
    <div class="qz-ask-diff"><div><p class="qz-ask-names">${esc(d.previous)} <span class="icon-arrow" aria-hidden="true"></span> ${esc(d.next)}</p></div></div>
    <div class="qz-foot qz-actions qz-ask-acts">${other?`<button type="button" class="btn qz-ask-open">Открыть её</button><button type="button" class="qz-share qz-ask-skip">Не сохранять</button>`:`<div class="qz-act-row"><button type="button" class="btn qz-ask-update">Обновить в избранном</button><button type="button" class="qz-share qz-ask-new">Добавить как новую</button></div><button type="button" class="text-link qz-ask-skip">Не сохранять</button><p class="qz-link-note">Избранное хранится только в этом браузере</p>`}</div>`;
  const done=()=>{qzAsking=null;if(trigger==='close'){qzOrigin=null;$('#quiz').close()}else renderQuiz()};
  const u=$('.qz-ask-update',body);if(u)u.onclick=()=>{const list=sysRead(),i=list.findIndex(x=>x.id===qzOrigin.id);
    if(i>=0){list[i]={...list[i],items:sys.items,answers:sys.answers,savedAt:new Date().toISOString()};if(sysWrite(list)){qzOrigin={id:list[i].id,items:sys.items.map(it=>({...it}))};sysChanged();sysPulse()}}else{sysSave(sys,'quiz')}
    done()};
  const n=$('.qz-ask-new',body);if(n)n.onclick=()=>{const r=sysSave(sys,'quiz');if(r==='saved'){const rec=sysVisible().find(x=>sysSig(x.items)===sig);qzOrigin=rec?{id:rec.id,items:rec.items.map(it=>({...it}))}:null}done()};
  const o=$('.qz-ask-open',body);if(o)o.onclick=()=>{qzAsking=null;msOpen(other)};
  $('.qz-ask-skip',body).onclick=()=>{if(trigger==='close'){qzAsking=null;qzOrigin=null;$('#quiz').close()}else{qzAsking=null;qzOrigin=null;renderQuiz()}};
  $('#quiz-title').focus({preventScroll:true});body.scrollTop=0;
}
(()=>{const q=$('#quiz');
  // Кнопка закрытия, Esc и щелчок мимо окна при изменённой системе сначала задают вопрос
  $('.modal-close',q).onclick=()=>{if(qzChanged()){qzAsk('close');return}q.close()};
  q.addEventListener('cancel',e=>{if(qzChanged()){e.preventDefault();qzAsk('close')}});
  q.addEventListener('click',e=>{if(e.target!==q||!qzChanged())return;const r=q.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){e.stopImmediatePropagation();qzAsk('close')}},true);
  q.addEventListener('close',()=>{qzAsking=null;if(qzLink){qzLink=null;stripLinkParams();q.classList.remove('qz-sheet','has-result')}});
})();

// Claude, шаг 17: общие нижние листы на телефоне (ТЗ 9) — «ручка» со свайпом вниз и закрытие кнопкой «Назад» браузера
// Шаг 18: запись в историю — только при открытии по нажатию (Safari при «Назад» пропускает записи без действия пользователя);
// у записи глубина, «Назад» закрывает листы глубже текущей записи — без счётчиков, которые могут разойтись с историей
(()=>{
  const phone=()=>!tabletLayout.matches;
  const stack=[];
  const isSheet=d=>d.id!=='quiz'||d.classList.contains('qz-sheet');
  const depthNow=()=>window.history.state?.sheetDepth||0;
  ['#product-dialog','#quiz','#dealer-ask','#my-systems'].forEach(sel=>{
    const d=$(sel);if(!d)return;
    let h=d.querySelector('.pd-handle');
    if(!h){h=document.createElement('div');h.className='sheet-handle';h.setAttribute('aria-hidden','true');h.innerHTML='<span></span>';d.prepend(h)}
    const show=d.showModal.bind(d);
    d.showModal=function(){show();
      const byUser=!navigator.userActivation||navigator.userActivation.isActive;
      if(phone()&&byUser){
        const top=stack[stack.length-1];
        const replace=top && (!top.open || top===d) && top._depth===depthNow();
        if(replace)stack.pop();
        d._depth=replace?depthNow():depthNow()+1;
        const state={...window.history.state,sheet:d.id,sheetDepth:d._depth};
        if(replace)window.history.replaceState(state,'');else window.history.pushState(state,'');
        stack.push(d);
      }};
    d.addEventListener('close',()=>{
      d.style.transform='';if(d.open)return;
      const i=stack.lastIndexOf(d);if(i<0)return;stack.splice(i,1);
      if(d._depth&&depthNow()===d._depth){
        const parent=stack.filter(sheet=>sheet.open).pop();
        window.history.go((parent?parent._depth:0)-d._depth);
      }
      d._depth=0;
    });
    let y0=null;
    h.addEventListener('pointerdown',e=>{if(!phone()||!isSheet(d))return;y0=e.clientY;try{h.setPointerCapture(e.pointerId)}catch{}d.style.transition='none'});
    h.addEventListener('pointermove',e=>{if(y0==null)return;d.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`});
    const end=e=>{if(y0==null)return;const dy=e.clientY-y0;y0=null;d.style.transition='';if(dy>80)d.close();else d.style.transform=''};
    h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);
  });
  addEventListener('popstate',()=>{
    const depth=depthNow();
    for(const d of [...stack].reverse()){
      if(d._depth<=depth||!d.open)continue;
      // случай В: изменённая система — сначала вопрос, лист остаётся открытым
      if(d.id==='quiz'&&qzChanged()){window.history.pushState({...(window.history.state||{}),sheet:d.id,sheetDepth:d._depth},'');qzAsk('close');return}
      stack.splice(stack.lastIndexOf(d),1);d._depth=0;d.close();
    }
  });
})();
if(/[?&]s=/.test(location.search))openSystemFromLink();

function showContactForm(partnership = false){$('#info-body').innerHTML=`<h2 id="info-title">${partnership ? 'Заявка на сотрудничество' : 'Заказать звонок'}</h2><p>Демонстрация формы. Введённые данные не сохраняются и не отправляются.</p><form class="form" id="callback-form"><label>Телефон<input name="phone" type="tel" required autocomplete="off" placeholder="+7 ___ ___-__-__" inputmode="tel" pattern="[+0-9 \\(\\)\\-]{10,24}"></label>${partnership ? '' : '<label>Имя <span class="note">Необязательно</span><input name="name" autocomplete="off"></label>'}<label>Комментарий <span class="note">Необязательно</span><textarea name="comment"></textarea></label><button class="btn" type="submit">Проверить форму</button></form><div id="form-result" role="status"></div>`;$('#callback-form').onsubmit=e=>{e.preventDefault();$('#form-result').className='message';$('#form-result').textContent='Демонстрация завершена. Заявка не отправлена. Для связи позвоните: 8-800-101-52-39.';e.target.reset()};openDialog($('#info'))};
if($('#callback'))$('#callback').onclick = () => showContactForm();
const showWholesale = () => {
  catalogServices.wholesale();
  openDialog(document.querySelector('#wh-form'));
  landingGoal('wholesale_form_open');
};
document.querySelector('#wh-open').onclick = showWholesale;
document.querySelector('#hero-offer-btn').onclick = () => document.querySelector('#buy').scrollIntoView({behavior: scrollBehavior()});
document.querySelector('#hero-consult').addEventListener('click', e => { e.preventDefault(); document.querySelector('#tech').scrollIntoView({behavior: scrollBehavior()}); });
document.querySelector('#calc-request').onclick = showWholesale;
document.querySelector('#bx-request').onclick = showWholesale;
document.querySelector('#tech-request').onclick = showWholesale;
document.querySelector('#partnership')?.addEventListener('click', e => { e.preventDefault(); showWholesale(); });
document.querySelector('#benefit-loyalty-open').onclick = () => document.querySelector('#loyalty').scrollIntoView({behavior: scrollBehavior()});
document.querySelector('#loyalty-request').onclick = showWholesale;
if(location.hash === '#opt') window.addEventListener('DOMContentLoaded',showWholesale);
window.addEventListener('b24:form:send:success', event => {
  if (String(event.detail?.object?.identification?.id) !== '7') return;
  landingGoal('wholesale_form_complete');
  landingGoal('wholesale_request');
});

if('IntersectionObserver' in window&&!motion()){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal');io.unobserve(e.target)}}),{threshold:.1});$$('.section h2,.application,.benefit,.steps li,.object,.review').forEach(el=>io.observe(el))}

function observeLandingViews() {
  if (!landingTracking || !window.IntersectionObserver) return;
  const watched = [...document.querySelectorAll('.ob-photo,.rv-src,#buy-online,#wh-open')];
  function extendVisit() {
    try {const stamp=Number(localStorage.getItem('grant2k.test.buyView'));if(Date.now()-stamp<1800000)localStorage.setItem('grant2k.test.buyView',String(Date.now()));} catch {}
  }
  for(const name of ['pointerdown','keydown','scroll']) document.addEventListener(name,extendVisit,{passive:true});
  const timers = new Map(), visible = new Set(), seen = new Set();
  function record(el) {
    if (document.hidden || el.closest('[aria-hidden="true"]') || seen.has(el)) return;
    if (el.matches('.ob-photo')) landingGoal('photo_view',photoInfo(el));
    else if (el.matches('.rv-src')) landingGoal('review_link_view',{review:el.closest('.rv-card').dataset.review});
    else if (el.id==='wh-open') landingGoal('wholesale_cta_view');
    else {
      const key='grant2k.test.buyView';
      try {
        if(Date.now()-Number(localStorage.getItem(key))<1800000) return;
        localStorage.setItem(key,String(Date.now()));
      } catch {}
      landingGoal('where_to_buy_view');
    }
    seen.add(el);
  }
  function schedule(el) {
    clearTimeout(timers.get(el));
    if (!document.hidden && visible.has(el) && !seen.has(el) && !el.closest('[aria-hidden="true"]'))
      timers.set(el,setTimeout(()=>record(el),el.matches('.ob-photo')?1000:0));
  }
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){if(e.intersectionRatio>=0.5)visible.add(e.target);else visible.delete(e.target);schedule(e.target)}
  },{threshold:[0,0.5]});
  watched.forEach(el=>observer.observe(el));
  document.addEventListener('visibilitychange',()=>watched.forEach(schedule));
  const stage=document.querySelector('.ob-stage');
  if(stage)new MutationObserver(()=>stage.querySelectorAll('.ob-photo').forEach(schedule)).observe(stage,{subtree:true,attributes:true,attributeFilter:['aria-hidden']});
}
catalogServices.init();

// Pure matrix function is exposed for repeatable local verification, without network requests.
window.grantPrototype={result,products,quizOptions};

(() => {
  const grid = document.querySelector('#loyalty .ly-grid'), count = document.querySelector('#ly-count');
  if (!grid || !count) return;
  const prev = document.querySelector('#ly-prev'), next = document.querySelector('#ly-next'), cards = [...grid.children];
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const index = () => grid.scrollLeft >= grid.scrollWidth - grid.clientWidth - 2 ? cards.length - 1 : Math.round(grid.scrollLeft / step());
  const update = () => { const i = index(); count.textContent = `${i + 1} / ${cards.length}`; prev.disabled = i === 0; next.disabled = i === cards.length - 1; };
  const go = d => grid.scrollTo({left: (index() + d) * step(), behavior: scrollBehavior()});
  prev.onclick = () => go(-1); next.onclick = () => go(1);
  grid.addEventListener('scroll', update, {passive: true}); update();
})();

// Объекты: крупная карточка с описанием, вкладки по типам и лента миниатюр
(() => {
  const root = document.querySelector('#obx');
  if (!root) return;
  const data = [{"photo": "assets/object-playground-yard.webp", "cat": "home", "pos": "50% 50%", "name": "Детская площадка во дворе", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Яркий и стойкий цвет на игровом оборудовании", "cond": "Двор, активные игры, улица круглый год: дождь, снег, солнце"}, {"photo": "assets/object-gates.webp", "cat": "home", "pos": "50% 55%", "name": "Кованые въездные ворота", "system": "Грунт-эмаль «Ковка»", "task": "Защитить металл и ковку от ржавчины, сохранить вид ворот", "cond": "Улица круглый год: дождь, снег, солнце"}, {"photo": "assets/object-substations-grey.webp", "cat": "ind", "pos": "50% 50%", "name": "Трансформаторные подстанции", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Защитить корпуса подстанций от коррозии", "cond": "Улица круглый год: дождь, снег, солнце"}, {"photo": "assets/object-tractor-trailer.webp", "cat": "tech", "pos": "50% 60%", "name": "Тракторный прицеп", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Защитить кузов и раму от ржавчины", "cond": "Поле и дорога, грязь, удары грузом, осадки"}, {"photo": "assets/object-vacuum-tanker.webp", "cat": "tech", "pos": "50% 50%", "name": "Вакуумная цистерна на шасси Scania", "system": "Грунтовка УниЭпокс 211 + эмаль HARDMAX PUR 232", "task": "Защитить металл цистерны от ржавчины", "cond": "Дороги круглый год: грязь, реагенты, мойка, удары камней"}, {"photo": "assets/object-stairs-grey.webp", "cat": "home", "pos": "50% 35%", "name": "Лестница на металлическом каркасе", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Защитить металлический каркас лестницы", "cond": "Улица круглый год: дождь, снег, солнце, ежедневная нагрузка"}, {"photo": "assets/object-locomotive.webp", "cat": "tech", "pos": "50% 50%", "name": "Маневровый тепловоз", "system": "Грунтовка УниЭпокс 211 + эмаль HARDMAX PUR 232", "task": "Защитить кабину и раму, обновить окраску", "cond": "Открытые пути, осадки, солнце, пыль и масла"}, {"photo": "assets/object-play-whale.webp", "cat": "home", "pos": "50% 50%", "name": "Игровой модуль «Кит»", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Обновить игровой модуль и защитить металл", "cond": "Улица круглый год: дождь, снег, солнце, активные игры"}, {"photo": "assets/object-dump-truck.webp", "cat": "tech", "pos": "50% 50%", "name": "Самосвал", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Защитить кузов и раму от коррозии", "cond": "Стройка и дороги: абразив, удары грузом, грязь"}, {"photo": "assets/object-stairs-forged.webp", "cat": "home", "pos": "50% 40%", "name": "Лестница с кованым ограждением", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Защитить кованое ограждение от ржавчины", "cond": "Улица круглый год: дождь, снег, солнце"}, {"photo": "assets/station.webp", "cat": "ind", "pos": "50% 50%", "name": "Трансформаторная подстанция", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Защитить корпус подстанции от коррозии", "cond": "Улица круглый год: дождь, снег, солнце"}, {"photo": "assets/object-semitrailer.webp", "cat": "tech", "pos": "50% 50%", "name": "Полуприцеп-контейнеровоз", "system": "Грунтовка УниЭпокс 211 + эмаль HARDMAX PUR 232", "task": "Защитить раму полуприцепа", "cond": "Дороги круглый год: грязь, реагенты, мойка, удары камней"}, {"photo": "assets/object-railing-kerch.webp", "cat": "home", "pos": "50% 40%", "name": "Кованые перила лестницы", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Защитить перила от ржавчины", "cond": "Улица круглый год: дождь, снег, солнце, постоянные касания"}, {"photo": "assets/object-substation-field.webp", "cat": "ind", "pos": "50% 55%", "name": "Трансформаторная подстанция в поле", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Защитить корпус подстанции от коррозии", "cond": "Открытое поле: ветер, осадки, солнце"}, {"photo": "assets/object-hangar.webp", "cat": "ind", "pos": "50% 50%", "name": "Стальной каркас ангара", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Защитить стальной каркас от коррозии", "cond": "Перепады температуры и влажности"}, {"photo": "assets/object-railcar.webp", "cat": "tech", "pos": "50% 50%", "name": "Пассажирский вагон", "system": "Грунтовка УниЭпокс 211 + эмаль HARDMAX PUR 232", "task": "Защитить и обновить кузов вагона", "cond": "Открытые пути, осадки, солнце, мойка"}, {"photo": "assets/object-substation-red.webp", "cat": "ind", "pos": "50% 45%", "name": "Трансформаторная подстанция", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Защитить корпус подстанции, выделить его цветом", "cond": "Улица круглый год: дождь, снег, солнце"}, {"photo": "assets/object-gas-tanker.webp", "cat": "tech", "pos": "50% 50%", "name": "Полуприцеп-газовоз", "system": "Грунтовка УниЭпокс 211 + эмаль HARDMAX PUR 232", "task": "Защитить цистерну и раму от коррозии", "cond": "Дороги круглый год: грязь, реагенты, мойка, удары камней"}, {"photo": "assets/truck.webp", "cat": "tech", "pos": "50% 50%", "name": "Грузовая техника", "system": "Грунтовка УниЭпокс 211 + эмаль HARDMAX PUR 232", "task": "Защитить грузовую технику от коррозии", "cond": "Дороги круглый год: грязь, реагенты, мойка, удары камней"}, {"photo": "assets/object-atv.webp", "cat": "tech", "pos": "50% 50%", "name": "Вездеход", "system": "Грунт-эмаль УР-2К ИП 222", "task": "Защитить раму и кузов вездехода", "cond": "Бездорожье: вода, грязь, удары веток и камней"}];
  const $r = q => root.querySelector(q);
  const photo = $r('.obx-photo'), img = photo.querySelector('img'), thumbs = $r('.obx-thumbs');
  let list = data, at = 0;
  const caption = o => `${o.name}, ${o.system}`;
  const info = o => ({photo: o.photo.split('/').pop(), object: o.name, coating: o.system});
  function show(i) {
    at = (i + list.length) % list.length;
    const o = list[at];
    img.src = o.photo; img.alt = `${o.name}, покрытие ${o.system}`; img.style.objectPosition = o.pos;
    photo.dataset.photo = o.photo; photo.dataset.caption = caption(o);
    photo.setAttribute('aria-label', 'Увеличить фото: ' + caption(o));
    $r('h3 strong').textContent = o.name;
    $r('figcaption span').innerHTML = o.system.split(' + ').map(x => x[0].toUpperCase() + x.slice(1)).join('<br>');
    $r('.obx-task').textContent = o.task; $r('.obx-cond').textContent = o.cond;
    $r('#obx-pos').textContent = `${at + 1} / ${list.length}`;
    [...thumbs.children].forEach((t, k) => t.setAttribute('aria-current', String(k === at)));
    const t = thumbs.children[at];
    thumbs.scrollTo({left: t.offsetLeft - (thumbs.clientWidth - t.offsetWidth) / 2, behavior: scrollBehavior()});
  }
  function fill(cat) {
    list = cat === 'all' ? data : data.filter(o => o.cat === cat);
    thumbs.replaceChildren(...list.map((o, k) => {
      const t = document.createElement('button'), im = document.createElement('img');
      t.type = 'button'; t.setAttribute('aria-label', o.name); im.src = o.photo; im.alt = ''; im.loading = 'lazy';
      t.append(im); t.onclick = () => show(k); return t;
    }));
    show(0);
  }
  root.querySelectorAll('.obx-tabs button').forEach(b => b.onclick = () => {
    root.querySelectorAll('.obx-tabs button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    fill(b.dataset.cat);
  });
  $r('#obx-prev').onclick = () => show(at - 1); $r('#obx-next').onclick = () => show(at + 1);
  let x0 = null, swiped = false;
  photo.addEventListener('pointerdown', e => { x0 = e.clientX; swiped = false; }, {passive: true});
  photo.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { swiped = true; show(at + (dx < 0 ? 1 : -1)); }
  }, {passive: true});
  img.draggable = false;
  photo.onclick = () => {
    if (swiped) { swiped = false; return; }
    lbGroup = list.map(o => ({dataset: {photo: o.photo, caption: caption(o)}})); lbIdx = at;
    landingGoal('photo_open', info(list[at])); showLb(); openDialog(document.querySelector('#lightbox'));
  };
  document.querySelector('#ob-request').onclick = showWholesale;
  fill('all');
})();
