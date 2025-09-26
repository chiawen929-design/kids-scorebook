/* ====== 固定項目與標籤 ====== */
const ITEMS = [
  {cat:"🚗 在車子", rows:[
    {key:"item1", label:"上車自動繫好安全帶", plus:2, minus:-2},
    {key:"item2", label:"車上講話小聲 / 不吵鬧", plus:10, minus:-5},
    {key:"item3", label:"車上吃飯乾淨（不掉屑、不打翻）", plus:5, minus:-5},
    {key:"item4", label:"車上不亂丟垃圾", plus:1, minus:-1},
    {key:"item7", label:"車上乖乖休息（不亂發脾氣）", plus:5, minus:-5},
  ]},
  {cat:"🌅 早上", rows:[
    {key:"item5", label:"早上乖乖吃早餐", plus:1, minus:-1},
    {key:"item6", label:"綁頭髮時配合不亂動", plus:1, minus:-1},
  ]},
  {cat:"🏠 在家裡", rows:[
    {key:"item20", label:"回到家自己放好鞋子襪子", plus:1, minus:-2},
    {key:"item8",  label:"吃東西垃圾自己丟", plus:1, minus:-1},
    {key:"item9",  label:"吃完飯碗筷收好", plus:1, minus:-1},
    {key:"item10", label:"看電視能輪流 / 協調", plus:2, minus:-2},
    {key:"item19", label:"在家保持整潔（不亂丟東西）", plus:2, minus:-2},
  ]},
  {cat:"📚 學習", rows:[
    {key:"item11", label:"寫作業專心（不拖拉、不趴地）", plus:10, minus:-10},
    {key:"item12", label:"字寫工整（盡力）", plus:5,  minus:-2},
    {key:"item13", label:"完成作業", plus:5, minus:-5},
  ]},
  {cat:"🌙 晚上", rows:[
    {key:"item14", label:"睡前整理好書包、拉好拉鍊", plus:2, minus:-2},
    {key:"item15", label:"洗澡快、洗後馬上穿衣服", plus:1, minus:-1},
    {key:"item16", label:"睡前自己準備明天衣服", plus:1, minus:-1},
    {key:"item17", label:"自己刷牙使用漱口水，給爸媽牙線檢查", plus:1, minus:-1},
    {key:"item18", label:"9:30 前上床準備睡覺", plus:5, minus:-5},
  ]},
];
const LABELS = Object.fromEntries(ITEMS.flatMap(g=>g.rows.map(r=>[r.key,r.label])));

/* ====== 儲存（只留每日，累積用日期重算） ====== */
const KEY_DAY  = 'scorebook_days_v17';   // bump
const rd = ()=>JSON.parse(localStorage.getItem(KEY_DAY)||'{}');
const wd = (o)=>localStorage.setItem(KEY_DAY,JSON.stringify(o));

/* ====== 工具 ====== */
function todayStr(){const d=new Date(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return `${d.getFullYear()}-${m}-${day}`;}
function yymm(date){const [y,m]=date.split('-');return `${y}-${m}`;}
function prettyTW(date){const [y,m,d]=date.split('-');return `${y}/${m}/${d}`;}
function escapeHTML(s){return (s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);}
function ensureDay(date){
  const all=rd();
  if(!all[date]){
    all[date]={ s:{items:{},custom:[]}, l:{items:{},custom:[]}, posted:{s:0,l:0}, submitted:{s:false,l:false}, redeem:{s:null,l:null} };
    wd(all);
  }else{
    ['s','l'].forEach(suf=>{
      if(!all[date][suf]?.items) all[date][suf]={items:{},custom:[]};
      if(!Array.isArray(all[date][suf].custom)) all[date][suf].custom=[];
    });
    if(!all[date].posted) all[date].posted={s:0,l:0};
    if(!all[date].submitted) all[date].submitted={s:false,l:false};
    if(!all[date].redeem) all[date].redeem={s:null,l:null};
    wd(all);
  }
  return rd();
}
const redeemVal = (obj)=> (obj && typeof obj==='object') ? (parseInt(obj.v,10)||0) : (parseInt(obj,10)||0);
const redeemReason = (obj)=> (obj && typeof obj==='object' && obj.reason) ? String(obj.reason) : '';

/* ====== 累積（至昨日）＝ Σ(過去 posted) − Σ(過去 redeem) ====== */
function sumBeforeToday(suf){
  const all = rd(); const t = todayStr();
  let sumPosted = 0, sumRedeem = 0;
  for(const d of Object.keys(all)){
    if(d < t){
      sumPosted  += (all[d].posted?.[suf]||0);
      sumRedeem  += redeemVal(all[d].redeem?.[suf]);
    }
  }
  return sumPosted - sumRedeem;
}

/* ====== 產生任務表 ====== */
function buildBehaviorRows(){
  const tb=document.getElementById('tbody-all');
  ITEMS.forEach(gr=>{
    const trCat=document.createElement('tr');
    trCat.innerHTML=`<th colspan="5" class="category">${gr.cat}</th>`;
    tb.appendChild(trCat);
    gr.rows.forEach(r=>{
      const tr=document.createElement('tr');
      tr.innerHTML=`
        <td>${r.label}</td>
        <td class="plus">+${r.plus}</td>
        <td class="minus">${r.minus}</td>
        <td class="child-choose">
          <span class="mob-name">Sherry</span>
          <label><input type="radio" name="${r.key}_s" value="${r.plus}"> 加
            <span class="mob-val plus">+${r.plus}</span></label>
          <label><input type="radio" name="${r.key}_s" value="${r.minus}"> 扣
            <span class="mob-val minus">${r.minus}</span></label>
          <label><input type="radio" name="${r.key}_s" value="0" checked> 無
            <span class="mob-val zero">0</span></label>
        </td>
        <td class="child-choose">
          <span class="mob-name">Lulu</span>
          <label><input type="radio" name="${r.key}_l" value="${r.plus}"> 加
            <span class="mob-val plus">+${r.plus}</span></label>
          <label><input type="radio" name="${r.key}_l" value="${r.minus}"> 扣
            <span class="mob-val minus">${r.minus}</span></label>
          <label><input type="radio" name="${r.key}_l" value="0" checked> 無
            <span class="mob-val zero">0</span></label>
        </td>`;
      tb.appendChild(tr);
    });
  });

  document.querySelectorAll('input[type="radio"]').forEach(r=>{
    r.addEventListener('change',()=>{
      const suf=r.name.endsWith('_s')?'s':'l';
      recalcPreview(suf,true);
    });
  });
}

/* ====== 計算 ====== */
function calcItemsOnly(all,date,suf){
  const items=all[date][suf]?.items||{}; let total=0;
  Object.values(items).forEach(v=> total+=parseInt(v,10)||0);
  return total;
}
function calcSavedTotal(all,date,suf){
  const itemsTotal = calcItemsOnly(all,date,suf);
  const custom=all[date][suf]?.custom||[];
  let total=itemsTotal; custom.forEach(e=> total+=(e.v||0));
  return {total, itemsTotal};
}

/* ====== 預覽與顯示 ====== */
function recalcPreview(suf, save){
  const date=datePicker.value||todayStr(); const all=ensureDay(date);
  const {total} = calcSavedTotal(all,date,suf);
  document.getElementById(`preview-${suf}`).textContent = total;
  document.getElementById(`today-${suf}`).textContent   = (all[date].posted?.[suf]||0);
  if(save) saveItemsForDay();
}
function refreshPostedTodayKPI(date){
  const all = ensureDay(date);
  ['s','l'].forEach(suf=>{
    document.getElementById(`today-${suf}`).textContent = all[date].posted?.[suf] || 0;
  });
}
function refreshBanks(){
  ['s','l'].forEach(suf=>{
    document.getElementById(`bank-${suf}`).textContent = sumBeforeToday(suf);
  });
}

/* ====== 儲存目前 radio 選擇 ====== */
function saveItemsForDay(){
  const date=datePicker.value||todayStr(); const all=ensureDay(date);
  ['s','l'].forEach(suf=>{
    const items={};
    document.querySelectorAll(`input[type="radio"][name$="_${suf}"]:checked`).forEach(r=>{
      const key=r.name.split('_')[0]; items[key]=parseInt(r.value,10);
    });
    all[date][suf].items=items;
  });
  wd(all);
}

/* ====== 自訂加減分（立即進入今日預覽） ====== */
function renderCustomListEditable(suf){
  const date = datePicker.value;
  const list = (rd()[date]?.[suf]?.custom) || [];
  const ul = document.getElementById(`custom-${suf}-list`);
  if(!ul) return;

  if(list.length === 0){
    ul.innerHTML = '<li class="mini-empty">今天尚無自訂加減分</li>';
    return;
  }
  ul.innerHTML = list.map((e, idx) => {
    const cls = e.v >= 0 ? 'plus' : 'minus';
    const sign = e.v > 0 ? '+' : '';
    const d = new Date(e.ts || Date.now());
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `
      <li id="cust-${suf}-${idx}">
        <div class="info">
          <span class="pill">${hh}:${mm}</span>
          <span class="val ${cls}">${sign}${e.v}</span>
          <span>｜${escapeHTML(e.reason)}</span>
        </div>
        <div>
          <button class="action-btn" onclick="enterEditCustom('${suf}', ${idx})">編輯</button>
          <button class="action-btn" onclick="deleteCustom('${suf}', ${idx})">刪除</button>
        </div>
      </li>`;
  }).join('');
}
function enterEditCustom(suf, idx){
  const date = datePicker.value;
  if(date !== todayStr()){ alert('僅能在「今天」編輯自訂加減分'); return; }
  const all = ensureDay(date);
  const item = all[date][suf].custom[idx];
  const li = document.getElementById(`cust-${suf}-${idx}`);
  if(!li || !item) return;
  li.innerHTML = `
    <div class="mini-edit">
      <input id="edit-${suf}-${idx}-val" class="amt" type="number" step="1" value="${item.v}">
      <input id="edit-${suf}-${idx}-reason" class="text" type="text" value="${escapeHTML(item.reason)}">
    </div>
    <div>
      <button class="action-btn primary" onclick="saveEditCustom('${suf}', ${idx})">儲存</button>
      <button class="action-btn" onclick="renderCustomListEditable('${suf}')">取消</button>
    </div>`;
}
function saveEditCustom(suf, idx){
  const date = datePicker.value;
  if(date !== todayStr()){ alert('僅能在「今天」編輯自訂加減分'); return; }
  const all = ensureDay(date);
  const list = all[date][suf].custom;
  const item = list[idx]; if(!item) return;
  const v = parseInt(document.getElementById(`edit-${suf}-${idx}-val`).value, 10);
  const reason = (document.getElementById(`edit-${suf}-${idx}-reason`).value || '').trim();
  if(isNaN(v)) return alert('請輸入數字（可正或負）');
  if(!reason) return alert('請輸入原因');
  const old = item.v;
  item.v = v; item.reason = reason; item.ts = Date.now();
  wd(all);
  if(all[date].submitted?.[suf]){
    all[date].posted[suf] = (all[date].posted?.[suf]||0) + (v - old);
    wd(all);
  }
  renderCustomListEditable(suf);
  recalcPreview(suf, false);
  refreshPostedTodayKPI(date);
}
function deleteCustom(suf, idx){
  const date = datePicker.value;
  if(date !== todayStr()){ alert('僅能在「今天」刪除自訂加減分'); return; }
  const all = ensureDay(date);
  const item = all[date][suf].custom[idx]; if(!item) return;
  if(all[date].submitted?.[suf]){
    all[date].posted[suf] = (all[date].posted?.[suf]||0) - item.v;
    if(all[date].posted[suf] < 0) all[date].posted[suf] = 0;
  }
  all[date][suf].custom.splice(idx, 1);
  wd(all);
  renderCustomListEditable(suf);
  recalcPreview(suf, false);
  refreshPostedTodayKPI(date);
}
function addCustomFor(suf){
  const date=datePicker.value; if(date!==todayStr()) return alert('自訂加減分僅能在「今天」新增');
  const v=parseInt(document.getElementById(`custom-${suf}-val`).value,10);
  const reason=(document.getElementById('custom-reason').value||'').trim();
  if(isNaN(v)) return alert('請輸入數字（可正或負）');
  if(!reason) return alert('請先填「項目/原因」');
  const all=ensureDay(date);
  all[date][suf].custom.push({v,reason,ts:Date.now()});
  wd(all);
  document.getElementById(`custom-${suf}-val`).value='';
  document.getElementById('custom-reason').value='';
  renderCustomListEditable(suf);
  recalcPreview(suf,false);
}

/* ====== 兌換（含原因；從「至昨日累積」扣） ====== */
function setTodayRedeem(suf){
  const date=datePicker.value; if(date!==todayStr()) return alert('僅能設定「今天」的兌換');
  const input=document.getElementById(`setRedeem-${suf}-amt`);
  const rInput=document.getElementById(`setRedeem-${suf}-reason`);
  let val=parseInt(input.value,10);
  if(isNaN(val)||val<0) return alert('請輸入 0 或正整數');
  const all=ensureDay(date);
  const oldObj=all[date].redeem?.[suf];
  const oldVal=redeemVal(oldObj);

  const available = sumBeforeToday(suf) + oldVal;
  if(val > available){ val = available; alert('兌換不可超過可用餘額（至昨日累積），已調整為上限：'+val); }

  all[date].redeem[suf] = { v: val, reason: (rInput.value||'').trim() };
  wd(all);

  document.getElementById(`redeem-today-${suf}`).textContent=val;
  refreshBanks();
  input.value=''; rInput.value='';
}
function clearTodayRedeem(suf){
  const date=datePicker.value; if(date!==todayStr()) return alert('僅能清除「今天」的兌換');
  const all=ensureDay(date);
  const old=all[date].redeem?.[suf];
  if(!old || redeemVal(old)===0) return alert('今天尚未設定兌換。');
  all[date].redeem[suf]=null; wd(all);
  document.getElementById(`redeem-today-${suf}`).textContent=0;
  refreshBanks(); alert('已清除今日兌換（點數與原因）');
}

/* ====== 重置今日（不影響至昨日累積） ====== */
function resetTodayFor(suf){
  const date = todayStr();
  const all  = ensureDay(date);
  all[date][suf] = { items:{}, custom:[] };
  all[date].posted[suf]    = 0;
  all[date].submitted[suf] = false;
  all[date].redeem[suf]    = null;
  wd(all);

  ITEMS.forEach(g => g.rows.forEach(r=>{
    document.querySelectorAll(`input[type="radio"][name="${r.key}_${suf}"][value="0"]`).forEach(i=> i.checked = true);
  }));
  document.getElementById(`redeem-today-${suf}`).textContent = 0;
  renderCustomListEditable(suf);
  recalcPreview(suf, false);
  refreshPostedTodayKPI(date);

  alert((suf==='s'?'Sherry':'Lulu') + ' 今天已重置（不影響至昨日累積）');
}

/* ====== 一鍵送出今日（兩位）——只更新 posted ====== */
function submitBothToday(){
  const date = datePicker.value || todayStr();
  if (date !== todayStr()) { alert('僅能提交「今天」'); return; }
  const all = ensureDay(date);

  saveItemsForDay();
  ['s','l'].forEach(suf=>{
    const {total} = calcSavedTotal(all, date, suf);
    all[date].posted[suf] = total;
    all[date].submitted[suf] = true;
  });
  wd(all);

  refreshPostedTodayKPI(date);
  recalcPreview('s', false);
  recalcPreview('l', false);
  refreshBanks();
  alert('已送出今日分數（Sherry 與 Lulu）');
}

/* ====== 月報（存摺）— 一行預覽（手機保留表格，不卡片化）
   欄位：日期｜任務分數｜當日兌換點數｜餘額｜備註
   規則：先列任務分數－兌換（備註含「當日任務」與兌換原因），再逐筆列「特殊加減分」行（備註＝原因）。 */
function openMonthly(){
  const all = rd();
  const months = {};
  Object.keys(all).sort().forEach(d=>{
    const ym = yymm(d);
    if(!months[ym]) months[ym] = [];
    months[ym].push(d);
  });
  const curYM = yymm(todayStr());

  function balanceBefore(date, suf){
    let bal = 0;
    const dates = Object.keys(all).sort();
    for(const d of dates){
      if(d >= date) break;
      const {total} = calcSavedTotal(all,d,suf);
      bal += total;
      bal -= redeemVal(all[d].redeem?.[suf]);
    }
    return bal;
  }

  function renderLedgerFor(suf, label){
    const ymBlocks = Object.entries(months).sort().map(([ym, dates])=>{
      dates.sort();
      let rows = '';
      let bal = balanceBefore(dates[0], suf);

      dates.forEach(d=>{
        const {itemsTotal} = calcSavedTotal(all, d, suf);
        const customs = all[d][suf]?.custom || [];
        const rObj  = all[d].redeem?.[suf];
        const rVal  = redeemVal(rObj);
        const rNote = redeemReason(rObj);

        // 主行：任務分數 - 兌換；備註包含「當日任務」＋（若有兌換原因則附上）
        bal += itemsTotal;
        bal -= rVal;
        const taskNote = rNote ? `當日任務；兌換：${escapeHTML(rNote)}` : '當日任務';
        rows += `<tr>
          <td>${prettyTW(d)}</td>
          <td class="t-right">${itemsTotal>0?'+':''}${itemsTotal}</td>
          <td class="t-right">-${rVal}</td>
          <td class="t-right">${bal}</td>
          <td>${taskNote}</td>
        </tr>`;

        // 特殊加減分逐筆
        customs.forEach(e=>{
          bal += e.v;
          rows += `<tr>
            <td>${prettyTW(d)}</td>
            <td class="t-right ${e.v>=0?'plus':'minus'}">${e.v>0?'+':''}${e.v}</td>
            <td class="t-right">0</td>
            <td class="t-right">${bal}</td>
            <td>${escapeHTML(e.reason||'—')}</td>
          </tr>`;
        });
      });

      return `
        <details class="month-acc" ${ym===curYM?'open':''}>
          <summary>${label} 的月份：${ym}（期末餘額：${bal}）</summary>
          <div class="ledger-wrap">
            <table class="tbl ledger">
              <thead>
                <tr><th>日期</th><th class="t-right">任務分數</th><th class="t-right">當日兌換點數</th><th class="t-right">餘額</th><th>備註</th></tr>
              </thead>
              <tbody>${rows || `<tr><td colspan="5">本月無紀錄</td></tr>`}</tbody>
            </table>
          </div>
        </details>
      `;
    }).join('');

    return `<h3>${label} 存摺</h3>${ymBlocks || '<p>尚無紀錄。</p>'}`;
  }

  const html = renderLedgerFor('s','Sherry') + '<hr/>' + renderLedgerFor('l','Lulu');
  document.getElementById('modalTitle').textContent=`本月紀錄（${curYM}）`;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modal').classList.add('active');
}

/* ====== 顯示區更新 ====== */
const datePicker=document.createElement('input'); // 固定今天（不插入DOM）
datePicker.value = todayStr();
document.getElementById('todayLabel').textContent = todayStr();

function loadDay(date){
  const all=ensureDay(date);
  // reset radio → 0
  ['s','l'].forEach(suf=>{
    ITEMS.forEach(g=>g.rows.forEach(r=>{
      document.querySelectorAll(`input[type="radio"][name="${r.key}_${suf}"][value="0"]`).forEach(i=>i.checked=true);
    }));
  });
  // apply saved
  ['s','l'].forEach(suf=>{
    const data=all[date][suf] || {items:{},custom:[]};
    Object.entries(data.items).forEach(([k,val])=>{
      document.querySelectorAll(`input[type="radio"][name="${k}_${suf}"]`).forEach((r)=>{
        if(parseInt(r.value,10)===val) r.checked=true;
      });
    });
    // 今日兌換顯示數字（如果是舊資料 number 仍可相容）
    const rObj = all[date].redeem?.[suf];
    document.getElementById(`redeem-today-${suf}`).textContent = redeemVal(rObj);
  });

  const isToday=(date===todayStr());
  ['s','l'].forEach(suf=>{
    document.querySelectorAll(`input[type="radio"][name$="_${suf}"]`).forEach(r=> r.disabled = !isToday );
    ['setRedeem','clearRedeem'].forEach(act=>{
      document.getElementById(`${act}-${suf}`).disabled = !isToday;
    });
    document.getElementById(`setRedeem-${suf}-amt`).disabled = !isToday;
    document.getElementById(`setRedeem-${suf}-reason`).disabled = !isToday;
    document.getElementById(`lock-${suf}`).style.display = isToday ? 'none' : 'block';
  });

  renderCustomListEditable('s');
  renderCustomListEditable('l');

  recalcPreview('s',false);
  recalcPreview('l',false);
  refreshPostedTodayKPI(date);
  refreshBanks();

  // 手機：避免「Sherry｜Lulu」被拆開
  document.getElementById('previewPair').style.flexWrap = 'nowrap';
}

/* 綁定事件 */
document.getElementById('openMonthly').addEventListener('click', openMonthly);
document.getElementById('closeModal').addEventListener('click', ()=> document.getElementById('modal').classList.remove('active'));
document.getElementById('setRedeem-s').addEventListener('click', ()=>setTodayRedeem('s'));
document.getElementById('setRedeem-l').addEventListener('click', ()=>setTodayRedeem('l'));
document.getElementById('clearRedeem-s').addEventListener('click', ()=>clearTodayRedeem('s'));
document.getElementById('clearRedeem-l').addEventListener('click', ()=>clearTodayRedeem('l'));
document.getElementById('custom-s-add').addEventListener('click', ()=>addCustomFor('s'));
document.getElementById('custom-l-add').addEventListener('click', ()=>addCustomFor('l'));
document.getElementById('submit-both').addEventListener('click', submitBothToday);

/* 重置今日：低調確認 */
document.getElementById('resetToday-s').addEventListener('click', ()=>{
  if (confirm('【確認】要重置 Sherry 的「今天」嗎？（不影響至昨日累積）')) resetTodayFor('s');
});
document.getElementById('resetToday-l').addEventListener('click', ()=>{
  if (confirm('【確認】要重置 Lulu 的「今天」嗎？（不影響至昨日累積）')) resetTodayFor('l');
});

/* 初始化 */
buildBehaviorRows();
loadDay(todayStr());
