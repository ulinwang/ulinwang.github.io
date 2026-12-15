'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useUiPrefs } from './UiPrefs';

const records = [
  {
    key:'category', zh:'分类', en:'Category', count:1996, first:24, other:47.4,
    label:['工艺品和工业设备等组合标签','Combined craft and industrial equipment label'],
    note:['原表把多个分类合在一个字段里。这里保留原有组合，拆开标签再计数会得到另一种分布。','The source combines several labels in a single field. Counting each label separately would change the distribution.'],
  },
  {
    key:'technique', zh:'技法', en:'Technique', count:54, first:5.9, other:70.4,
    label:['绘画','Painting'],
    note:['绘画是出现最多的单项，也只占 5.9%。查看原图可以看到，还有把塑形、造型和绘画写在一起的记录。','Painting is the largest single entry at just 5.9%. Some records group painting with shaping and modelling.'],
  },
  {
    key:'material', zh:'材质', en:'Material', count:2959, first:41.1, other:43.4,
    label:['铁合金','Iron alloy'],
    note:['铁合金出现了 2,959 次。图中还保留了“铁”这个单独的标签，合并材料名称前需要先确认分类口径。','Iron alloy appears 2,959 times. The chart lists iron separately. Combining the two would require checking how the materials were classified.'],
  },
  {
    key:'origin', zh:'来源地', en:'Origin', count:80, first:9.7, other:53.6,
    label:['trurie ; Latium（原表标签）','trurie ; Latium (original label)'],
    note:['有的记录标注制作地，有的记录标注发现地。把这些地名放在一张地图上之前，要先区分它们描述的事件。','Some records give the place of manufacture, others the place of discovery. They describe different events and need to be separated before mapping.'],
  },
];

export function CloudStudy() {
  const { lang } = useUiPrefs();
  const en = lang==='en', l=en?1:0;
  const [selected,setSelected] = useState(2);
  const item=records[selected];
  const values=[item.first,100-item.first-item.other,item.other];
  const labels=[item.label[l],en?'Other named groups':'其余单列项',en?'“Other” in the source':'原图中的“其他”'];
  const caption=en?`${item.en} chart. Largest group, ${item.count.toLocaleString('en-US')} entries.`:`${item.zh}分布，首项 ${item.count.toLocaleString('zh-CN')} 条`;
  const src=`/uploads/yunwen/${item.key}.png`;
  return <figure className="study cloud-study">
    <figcaption>{en?'One collection, four ways to group it':'换个维度看馆藏'}</figcaption>
    <div className="study-options" role="group" aria-label={en?'Group by':'统计维度'}>
      {records.map((r,i)=><button key={r.key} aria-pressed={i===selected} onClick={()=>setSelected(i)}>{r[lang]}</button>)}
    </div>
    <div className="cloud-breakdown" aria-live="polite">
      <div className="cloud-ring" aria-hidden style={{background:`conic-gradient(var(--chart-one) ${item.first}%, var(--chart-two) ${item.first}% ${100-item.other}%, var(--line) ${100-item.other}%)`}}>
        <span>{item.first.toFixed(1)}%</span>
      </div>
      <dl>{labels.map((label,i)=><div key={i}><dt>{label}</dt><dd>{values[i].toFixed(1)}%</dd></div>)}</dl>
      <p key={item.key}>{item.note[l]}</p>
    </div>
    <details>
      <summary>{en?'View original chart (Chinese)':'查看原始统计图'}</summary>
      <a href={src} target="_blank" rel="noreferrer"><Image src={src} alt={caption} width={1248} height={800} unoptimized /></a>
    </details>
    <small>{en?'Shares are rounded in the original chart. Other named groups are calculated by subtraction.':'占比取自原图的舍入值，其余单列项按差额计算。'}</small>
  </figure>;
}

const levels = [1,1.08,1.16];
function quote(quantity: number) {
  const pool = 100/(100-quantity);
  const filled = Math.min(quantity,levels.length*10);
  const cost = levels.reduce((sum,price,i)=>sum+price*Math.max(0,Math.min(10,filled-i*10)),0);
  return { pool, book:cost/filled, filled };
}

export function MarketStudy() {
  const { lang } = useUiPrefs();
  const en=lang==='en';
  const [quantity,setQuantity]=useState(18);
  const {pool,book,filled}=quote(quantity);
  const x=(q:number)=>28+q*8.8;
  const y=(p:number)=>156-(p-1)*194;
  const line=(type:'pool'|'book')=>Array.from({ length:type==='pool'?41:31 },(_,q)=>`${q===0?'M':'L'}${x(q)} ${y(q?quote(q)[type]:1).toFixed(3)}`).join(' ');
  return <figure className="study market-study">
    <figcaption>{en?'Try a market buy':'试着买入一笔'}</figcaption>
    <p>{en?'Both markets start at 1.00. A constant-product pool holds 100 units of each asset. The book offers 10 units each at 1.00, 1.08 and 1.16.':'两边的起始价格都是 1.00。恒定乘积池中两种资产各有 100 份。订单簿在 1.00、1.08、1.16 三档各挂出 10 份。'}</p>
    <label>{en?'Units requested':'买入数量'} <output>{quantity}</output>
      <input type="range" min="1" max="40" value={quantity} aria-label={en?'Units requested':'买入数量'} onChange={e=>setQuantity(e.currentTarget.valueAsNumber)} />
    </label>
    <svg viewBox="0 0 400 183" aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[1,1.3,1.6].map(price=><g key={price}><path d={`M28 ${y(price)}H384`} stroke="var(--line)" strokeDasharray="4 4"/><text x="0" y={y(price)+4}>{price.toFixed(1)}</text></g>)}
      {[0,10,20,30,40].map(q=><text key={q} x={x(q)} y="177" textAnchor="middle">{q}</text>)}
      <path d={`M${x(quantity)} 16V156`} stroke="var(--muted)" strokeDasharray="2 3"/>
      <path d={line('pool')} stroke="var(--chart-one)" strokeWidth="3"/><path d={line('book')} stroke="var(--chart-two)" strokeWidth="3"/>
      <circle cx={x(quantity)} cy={y(pool)} r="5" fill="var(--chart-one)" stroke="var(--card)" strokeWidth="2"/>
      <rect x={x(filled)-5} y={y(book)-5} width="10" height="10" fill="var(--chart-two)" stroke="var(--card)" strokeWidth="2"/>
    </svg>
    <dl aria-live="polite">
      <div><dt>{en?'Pool average':'池内均价'}</dt><dd>{pool.toFixed(3)} <small>{quantity}/{quantity}</small></dd></div>
      <div><dt>{en?'Book average':'订单簿均价'}</dt><dd>{book.toFixed(3)} <small>{filled}/{quantity}</small></dd></div>
    </dl>
    <p aria-live="polite">{quantity>filled ? (en?`The book runs out after 30 units. The remaining ${quantity-filled} are unfilled.`:`卖单在第 30 份用完，还有 ${quantity-filled} 份未成交。`) : (en?`The book fills the order across ${Math.ceil(quantity/10)} price ${quantity<=10?'level':'levels'}. Try buying more than 30 units.`:`订单簿按 ${Math.ceil(quantity/10)} 档报价成交。把数量拖到 30 份以上，看看会发生什么。`)}</p>
    <small>{en?'Illustrative numbers, no fees. Averages include only filled units. The fractions show filled units over units requested.':'虚拟算例，忽略手续费。均价只计算已成交部分，分数表示成交量与委托量。'}</small>
  </figure>;
}
