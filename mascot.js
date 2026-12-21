/* Corporate originals remain intact. Canvas recolours orange areas only. */
(() => {
  'use strict';
  const characters=[
    {id:'hello',name:'Привет, команда!',eyes:[43,48,37,-1],prop:'Флажок',symbol:'flag'},
    {id:'peek',name:'На связи',eyes:[44,45,33,23],prop:'Рация',symbol:'radio'},
    {id:'reader',name:'Знаток',eyes:[49,38,38,6],prop:'Карандаш',symbol:'pencil'},
    {id:'multitasker',name:'Успеваю всё',eyes:[44,37,35,3],prop:'Лампочка идеи',symbol:'bulb'},
    {id:'cozy',name:'В своей стихии',eyes:[45,48,40,36],prop:'Морская звезда',symbol:'star'},
    {id:'captain',name:'Капитан',eyes:[43,41,38,0],prop:'Компас',symbol:'compass'},
    {id:'builder',name:'Строю результат',eyes:[53,41,32,0],prop:'Ключ к победе',symbol:'key'},
    {id:'hero',name:'Суперсила команды',eyes:[66,38,34,-8],prop:'Молния',symbol:'bolt'},
    {id:'no',name:'Уверенный аргумент',eyes:[58,42,37,0],prop:'Мегафон',symbol:'megaphone'},
    {id:'heart',name:'С заботой',eyes:[50,43,38,18],prop:'Цветок',symbol:'flower'},
    {id:'eco',name:'Зелёный курс',eyes:[53,40,29,0],prop:'Листочек',symbol:'leaf'}
  ];
  const colors=[{id:'orange',name:'Фирменный оранжевый',value:'#ff7b32',hue:null},{id:'azure',name:'Лазурный',value:'#258ec5',hue:202},{id:'teal',name:'Бирюзовый',value:'#26adad',hue:178},{id:'violet',name:'Сиреневый',value:'#a778d1',hue:272},{id:'rose',name:'Розовый',value:'#e780a1',hue:338}];
  const phrases=['Без фразы','Освобождаю от холестерина','Выигрываю!','Восемь рук — всё успею','Держу курс на плюс','Обнимаю результат'];
  const items=[{id:'glasses',name:'Солнечные очки',description:'Чтобы выглядеть круто.'},{id:'cup',name:'Кубок',description:'Победный настрой всегда под рукой.'},{id:'bubbles',name:'Пузырьки',description:'Добавим лёгкости и немного морского настроения.'},{id:'prop',name:'Предмет в руку',description:'У каждого героя свой маленький помощник.'}];
  const svg=body=>`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const icons={
    glasses:svg('<path d="M8 32Q28 21 47 35h6q21-14 40-3L88 58q-20 19-33-10H45Q29 79 12 57Z" fill="#182b48" stroke="#ffcc47" stroke-width="6"/><path d="m18 39 15-3m29 3 14-3" stroke="#ffffff60" stroke-width="3"/>'),
    cup:svg('<path d="M27 15h46v29q0 26-23 27-23-1-23-27Z" fill="#ffc54b"/><path d="M27 22H12v12q0 21 24 22m37-34h15v12q0 21-24 22" fill="none" stroke="#eaa023" stroke-width="7"/><path d="M50 67v19m-17 1h34" stroke="#eaa023" stroke-width="9"/><path d="m50 23 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z" fill="#fff0ac"/>'),
    bubbles:svg('<g fill="#a8e8f644" stroke="#6ccef2" stroke-width="2"><circle cx="30" cy="30" r="18"/><circle cx="67" cy="62" r="24"/><circle cx="17" cy="77" r="9"/></g><path d="M20 24q3-7 11-7m24 37q4-9 12-9" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/>'),
    flag:svg('<path d="M25 92V12" stroke="#194a76" stroke-width="6"/><path d="M28 14h58L68 36l18 22H28" fill="#ffb84f"/><path d="m48 28 8 8 14-15" fill="none" stroke="white" stroke-width="5"/>'),
    radio:svg('<rect x="27" y="22" width="48" height="68" rx="8" fill="#194a76"/><path d="M37 24V7m23 32H40m0 12h23" stroke="#83d4ee" stroke-width="6"/><circle cx="52" cy="73" r="9" fill="#ffb84f"/>'),
    pencil:svg('<path d="m22 68 45-52 17 15-46 52-20 6Z" fill="#ffbf43" stroke="#d58c14" stroke-width="2"/><path d="m22 68 16 15-20 6Z" fill="#fbe2bd"/><path d="m18 89 4-13 8 8" fill="#194a76"/>'),
    bulb:svg('<path d="M50 13a27 27 0 0 0-19 46l6 13h26l6-13A27 27 0 0 0 50 13" fill="#ffd157"/><path d="M37 78h26m-23 8h20m-10-15V44m-9-5 9 10 10-10" fill="none" stroke="#1674aa" stroke-width="5"/>'),
    star:svg('<path d="m50 8 12 27 30 3-23 21 7 31-26-16-26 16 7-31L8 38l30-3Z" fill="#ffbd43" stroke="#ec963a" stroke-width="3"/>'),
    compass:svg('<circle cx="50" cy="52" r="35" fill="#f9e3aa" stroke="#c88a35" stroke-width="7"/><path d="m61 28-5 31-19 17 7-34Z" fill="#f77938"/><path d="m50 52-13 24 7-34Z" fill="#075fa6"/>'),
    key:svg('<circle cx="34" cy="30" r="19" fill="none" stroke="#ffbd43" stroke-width="12"/><path d="m46 44 38 38m-13-9 10-10m-21 0 10-10" stroke="#ffbd43" stroke-width="11"/>'),
    bolt:svg('<path d="M53 5 20 57h27l-7 38 42-58H55l13-32Z" fill="#ffcc47" stroke="#eaa023" stroke-width="2"/>'),
    megaphone:svg('<path d="m17 39 61-23v64L17 58Z" fill="#075fa6"/><path d="m30 61 8 25h13l-6-21" fill="#ffbd43"/><path d="M80 48h14M80 25l10-8m-10 56 10 8" stroke="#ffbd43" stroke-width="5"/>'),
    flower:svg('<g fill="#f79ec2"><ellipse cx="50" cy="32" rx="15" ry="24"/><ellipse cx="50" cy="32" rx="15" ry="24" transform="rotate(60 50 44)"/><ellipse cx="50" cy="32" rx="15" ry="24" transform="rotate(120 50 44)"/></g><circle cx="50" cy="44" r="12" fill="#ffcf4b"/><path d="M50 65v31m0-14q-24 5-23-12 17-3 23 12" fill="#31ad8d" stroke="#31ad8d" stroke-width="4"/>'),
    leaf:svg('<path d="M18 82Q4 14 88 12 91 80 18 82" fill="#35b28b"/><path d="m17 91 57-63M39 66l-4-23m4 23 27 1" stroke="#c0f3cb" fill="none" stroke-width="4"/>')
  };
  function character(id){return characters.find(c=>c.id===id)||characters[0];}
  function color(id){return colors.find(c=>c.id===id)||colors[0];}
  function render(choice={}){
    const c=character(choice.character),p=color(choice.color),worn=choice.items||[];
    return `<div class="corporate-character" data-character="${c.id}"><canvas class="character-art" width="600" height="600" role="img" aria-label="Корпоративный осьминог «${c.name}», ${p.name.toLowerCase()}"></canvas>${worn.includes('glasses')?`<span class="wardrobe-overlay wardrobe-glasses" style="left:${c.eyes[0]}%;top:${c.eyes[1]}%;width:${c.eyes[2]}%;transform:translate(-50%,-50%) rotate(${c.eyes[3]}deg)">${icons.glasses}</span>`:''}${worn.includes('cup')?`<span class="wardrobe-overlay wardrobe-cup">${icons.cup}</span>`:''}${worn.includes('prop')?`<span class="wardrobe-overlay wardrobe-prop">${icons[c.symbol]}</span>`:''}${worn.includes('bubbles')?`<span class="wardrobe-overlay wardrobe-bubbles">${icons.bubbles}</span>`:''}</div>`;
  }
  const cache=new Map();
  async function paint(canvas,choice){
    const c=character(choice.character),p=color(choice.color),key=c.id+':'+p.id;
    if(!cache.has(key)) cache.set(key,new Promise((resolve,reject)=>{
      const img=new Image();img.onload=()=>{
        const out=document.createElement('canvas');out.width=600;out.height=600;
        const ctx=out.getContext('2d');ctx.drawImage(img,0,0,600,600);
        if(p.hue!==null){
          const bitmap=ctx.getImageData(0,0,600,600),v=bitmap.data;
          for(let i=0;i<v.length;i+=4){
            const r=v[i]/255,g=v[i+1]/255,b=v[i+2]/255,max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;
            if(delta<0.08||max===0||max!==r)continue;
            const h=((g-b)/delta*60+360)%360;
            if(h<9||h>48||delta/max<0.25)continue;
            const hue=p.hue/60,chroma=delta,x=chroma*(1-Math.abs(hue%2-1)),m=min;
            const rgb=hue<1?[chroma,x,0]:hue<2?[x,chroma,0]:hue<3?[0,chroma,x]:hue<4?[0,x,chroma]:hue<5?[x,0,chroma]:[chroma,0,x];
            const weight=Math.min(1,(h-9)/6,(48-h)/6);
            for(let j=0;j<3;j++)v[i+j]=Math.round(v[i+j]*(1-weight)+(rgb[j]+m)*255*weight);
          }
          ctx.putImageData(bitmap,0,0);
        }
        resolve(out);
      };img.onerror=()=>reject(Error('Не удалось загрузить изображение осьминога.'));img.src=`./assets/characters/${c.id}.jpg`;
    }));
    const source=await cache.get(key);if(canvas.isConnected)canvas.getContext('2d').drawImage(source,0,0);
  }
  window.OCTO_MASCOT={characters,colors,phrases,items,icons,character,color,render,paint};
})();
