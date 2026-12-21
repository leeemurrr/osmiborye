/* The editable source of truth is data/program.xlsx, not this script. */
(() => {
  'use strict';
  const months = [2,3,4,5,6,7];
  const monthNames = {2:'Февраль',3:'Март',4:'Апрель',5:'Май',6:'Июнь',7:'Июль'};
  const fields = ['mdlp','ms','testing','activity'];
  const activities = [
    {id:'pharmacy',month:2,title:'Фотографии из аптек',category:'Встречаемся в аптеке',character:'sunny',description:'Покажите Аторис Плюс в аптеках: соберём фотографии с мест и увидим работу команды в разных городах.',steps:['Сделайте фотографию с Аторис Плюс в аптеке, согласовав съёмку.','Передайте фото и название брика организаторам. Они опубликуют материалы активности.']},
    {id:'arguments',month:3,title:'Борьба со статинофобией',category:'Делимся опытом',character:'reader',description:'Какие аргументы помогают контактам убеждать пациентов в необходимости приёма статинов? Поделитесь лучшими примерами, которые вы слышали на ИМ.',steps:['Вспомните полезный аргумент, услышанный от контакта на ИМ.','Передайте организаторам цитату, имя автора и название брика. Лучшие примеры появятся здесь.']},
    {id:'clean-start',month:4,title:'Чистый старт / Субботник',category:'Экоинициатива',character:'eco',description:'Сдайте пластик, батарейки или другой мусор на переработку либо поучаствуйте в субботнике. Сделаем пространство вокруг чище вместе.',steps:['Поучаствуйте в субботнике или сдайте отходы в подходящий пункт переработки.','Сделайте фото с субботника или рядом с контейнером с логотипом Аторис Плюс. Формат логотипа уточнят организаторы.','Передайте фото и название брика организаторам.']},
    {id:'useful-minute',month:5,title:'Минута пользы',category:'Живая обратная связь',character:'multitasker',description:'15–30 секунд полезной обратной связи: короткое видео с контактами или фармацевтами об Аторис Плюс.',steps:['Запишите с согласия участника видео на 15–30 секунд с обратной связью об Аторис Плюс.','Передайте ролик организаторам и укажите свой брик.']},
    {id:'materials',month:6,title:'Плюс к материалам',category:'Идеи от команды',character:'builder',description:'Что сделает промоматериалы полезнее? Соберём идеи контактов и команды для еБрошюр, печатных и цифровых материалов.',steps:['Соберите конкретную идею для еБрошюры, печатного или цифрового материала.','Передайте организаторам цитату с фотографией, именем автора и названием брика.']},
    {id:'reusable-day',month:7,title:'День без одноразового',category:'Экоинициатива',character:'heart',description:'Любимая кружка, многоразовая бутылка или контейнер — небольшой выбор, который легко сделать привычкой. Проведём день без одноразового вместе.',steps:['Используйте многоразовую бутылку, кружку или контейнер вместо одноразовых.','Сделайте фотографию и передайте её организаторам вместе с названием брика.']}
  ];
  const data = {
    months,monthNames,activities,fields,rows:[],media:[],settings:null,
    parseWorkbook(book, XLSX) {
      const read = name => {
        if (!book.Sheets[name]) throw Error(`Нет листа «${name}» в файле баллов.`);
        const sheet=book.Sheets[name],range=XLSX.utils.decode_range(sheet['!ref']||'A1');
        if(range.e.r>5000||range.e.c>100)throw Error(`Лист «${name}» слишком большой. Удалите лишние строки или столбцы.`);
        return XLSX.utils.sheet_to_json(sheet,{header:1,range:`A1:${XLSX.utils.encode_cell(range.e)}`,defval:null,raw:true});
      };
      const table=read('Баллы'), config=read('Настройки'), materials=read('Материалы');
      const expected=['ID','Брик',...months.flatMap(m=>[`${monthNames[m]}: MDLP`,`${monthNames[m]}: доля рынка`,`${monthNames[m]}: тесты`,`${monthNames[m]}: активности`])];
      if(expected.some((value,i)=>table[6]?.[i+1]!==value)) throw Error('На листе «Баллы» изменены заголовки столбцов в строке 7.');
      const ids=new Set(), names=new Set();
      const rows=table.slice(7).filter(row=>row.slice(1).some(v=>v!==null&&v!=='')).map((row,index)=>{
        const id=row[1],name=String(row[2]??'').trim();
        if(!Number.isInteger(id)||id<1||ids.has(id)) throw Error(`Строка ${index+8}: нужен уникальный положительный ID брика.`);
        if(!name||name.length>100||names.has(name)) throw Error(`Строка ${index+8}: проверьте название брика, названия не должны повторяться.`);
        ids.add(id);names.add(name);
        const scores={};
        months.forEach((m,j)=>{
          scores[m]={};fields.forEach((f,k)=>{
            const value=row[3+j*4+k];
            if(value===null||value===undefined||value==='') scores[m][f]=null;
            else if(typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=1000000) scores[m][f]=value;
            else throw Error(`Строка ${index+8}, ${expected[2+j*4+k]}: введите число от 0 до 1 000 000 или оставьте ячейку пустой.`);
          });
        });
        return {id,name,scores};
      });
      if(!rows.length) throw Error('В таблице нет бриков.');
      const get = label => config.find(row=>row[1]===label)?.[2];
      const settings={mode:get('Режим'),previewMonth:get('Месяц просмотра'),year:get('Год сезона'),demo:get('Данные')==='demo',refreshSeconds:get('Обновление, сек')};
      if(!['preview','calendar'].includes(settings.mode)) throw Error('Режим сезона должен быть preview или calendar.');
      if(!months.includes(settings.previewMonth)) throw Error('Месяц просмотра должен быть от 2 до 7.');
      if(!Number.isInteger(settings.year)||settings.year<2020||settings.year>2100) throw Error('Укажите год сезона числом на листе «Настройки».');
      if(!['demo','real'].includes(get('Данные'))) throw Error('На листе «Настройки» укажите demo или real в строке «Данные».');
      if(!Number.isInteger(settings.refreshSeconds)||settings.refreshSeconds<15||settings.refreshSeconds>3600)throw Error('Интервал обновления должен быть от 15 до 3600 секунд.');
      const media=materials.slice(7).filter(row=>row.slice(1).some(v=>v!==null&&v!=='')).map((row,index)=>{
        const [month,type,file,text,author,brick,caption]=row.slice(1,8);
        const safeFile=String(file??'').trim();
        if(!months.includes(month)||!['photo','video','quote','quote-photo'].includes(type)) throw Error(`«Материалы», строка ${index+8}: проверьте месяц и тип публикации.`);
        if(!ids.has(brick)) throw Error(`«Материалы», строка ${index+8}: неизвестный ID брика.`);
        if(type!=='quote'&&(!/^assets\/media\/[\p{L}\p{N}_ /.-]+\.(?:jpg|jpeg|png|webp|mp4|webm)$/iu.test(safeFile)||safeFile.includes('..'))) throw Error(`«Материалы», строка ${index+8}: нужен безопасный путь к файлу в assets/media/.`);
        if(type==='video'&&!/\.(mp4|webm)$/i.test(safeFile)) throw Error('Для видео нужен файл MP4 или WebM.');
        if(['photo','quote-photo'].includes(type)&&!/\.(jpg|jpeg|png|webp)$/i.test(safeFile)) throw Error('Для фотографии нужен файл JPG, PNG или WebP.');
        if(type.startsWith('quote')&&(!String(text??'').trim()||!String(author??'').trim())) throw Error('У цитаты должны быть текст и автор.');
        return {month,type,file:safeFile,text:String(text??''),author:String(author??''),brick,caption:String(caption??'')};
      });
      return {rows,settings,media};
    },
    apply(parsed){this.rows=parsed.rows;this.settings=parsed.settings;this.media=parsed.media;},
    availableMonths(now=new Date()){
      if(!this.settings) return [];
      if(this.settings.mode==='preview') return months.filter(m=>m<=this.settings.previewMonth);
      const parts=Object.fromEntries(new Intl.DateTimeFormat('en',{timeZone:'Europe/Moscow',year:'numeric',month:'numeric'}).formatToParts(now).map(p=>[p.type,p.value]));
      if(Number(parts.year)<this.settings.year) return [];
      return months.filter(m=>Number(parts.year)>this.settings.year||m<=Number(parts.month));
    },
    getMonth(month){
      if(!months.includes(month)) throw RangeError('Unknown program month');
      return this.rows.map(row=>{
        const values=row.scores[month],complete=fields.every(f=>values[f]!==null);
        return {id:row.id,name:row.name,...values,total:complete?fields.reduce((n,f)=>n+values[f],0):null};
      });
    },
    getCumulative(month){
      if(!months.includes(month)) throw RangeError('Unknown program month');
      return this.rows.map(row=>{
        const result={id:row.id,name:row.name};
        fields.forEach(f=>{const values=months.filter(m=>m<=month).map(m=>row.scores[m][f]);result[f]=values.includes(null)?null:values.reduce((a,b)=>a+b,0);});
        result.total=fields.some(f=>result[f]===null)?null:fields.reduce((n,f)=>n+result[f],0);return result;
      });
    },
    standings(month,metric='total'){
      if(!['total',...fields].includes(metric)) throw RangeError('Unknown ranking metric');
      return this.getCumulative(month).sort((a,b)=>(a[metric]===null)-(b[metric]===null)||(b[metric]??0)-(a[metric]??0)||a.id-b.id);
    },
    rankOf(id,month,metric='total'){
      const rows=this.standings(month,metric),row=rows.find(r=>r.id===id);
      return !row||row[metric]===null?null:rows.findIndex(r=>r[metric]===row[metric])+1;
    },
    rankChange(id,month,metric='total'){
      const prev=months.filter(m=>m<month).at(-1);if(!prev)return null;
      const before=this.rankOf(id,prev,metric),after=this.rankOf(id,month,metric);
      return before===null||after===null?null:before-after;
    }
  };
  window.OCTO_DATA=data;
})();
