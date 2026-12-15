import { actionFor, excursions, type Action, type Activity } from '@/lib/islandActivities';

const labels={
  call:['呼唤信鸥','信鸥跟上了','Call the gull','Flying with you'],
  bye:['送信鸥回家','回见，信鸥','Send home','See you soon'],
  feed:['喂小鸭','小鸭游来了','Feed the duck','Here it comes'],
  beacon:['点亮灯塔','灯塔亮了','Light the beacon','Beacon lit'],
  tune:['弹奏木桥','木桥在唱歌','Play the bridge','Bridge melody'],
  petals:['摇花树','花瓣雨','Shake a blossom tree','Petal shower'],
  fruit:['摇橘子树','橘子落地了','Shake an orange tree','Oranges falling'],
};
const gull='M2 9c4-2 8 0 10 4 1-4 5-7 10-6-4 2-6 4-7 8l-4 2C9 13 6 11 2 9Z';
const icons={
  call:gull,bye:gull,
  beacon:'M5 21h14M7 21l2-10h6l2 10M7 11h10M9 11V6h6v5M8 6l4-4 4 4M2 7l3 1M22 7l-3 1M9 15l6 2',
  feed:'M15 11a4 4 0 1 1 6-4l2 1-3 2c2 6-2 9-8 9s-9-4-9-9c4 3 7 1 12 1ZM8 14q3 3 6 0m4-7h.2',
  tune:'M9 17V6l11-3v11M9 9l11-3M9 17a3 2.5-15 1 1-6 1 3 2.5-15 1 1 6-1Zm11-3a3 2.5-15 1 1-6 1 3 2.5-15 1 1 6-1Z',
  petals:'M9 8c-1-8 7-8 6 0 7-4 10 4 3 6 6 6-2 10-6 3-4 7-12 3-6-3C-1 12 2 4 9 8ZM10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z',
  fruit:'M12 8c-11-3-12 14 0 14S23 5 12 8Zm0 0C11 4 9 3 5 2c0 4 2 6 7 6Zm0 0q1-4 5-5M7 13q0-1 2-2',
};
function ActivityIcon({action}: {action:Action}) {
  return <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={icons[action]}/></svg>;
}

export function PlayButton({zh,action,performing,interact}:{zh:boolean; action:Action; performing:boolean; interact:()=>void}) {
  const title=labels[action][(zh?0:2)+Number(performing)];
  return <button className="island-play" data-action={action} aria-keyshortcuts="R" aria-label={title} aria-disabled={performing} onClick={()=>{if (!performing) interact();}}>
    <ActivityIcon action={action}/><span aria-live="polite">{title}</span><kbd>R</kbd>
  </button>;
}

export function PlayGuide({zh,go}:{zh:boolean; go:(spot:Activity)=>void}) {
  return <div className="atlas-play" role="group" aria-label={zh?'去岛上玩':'Play on the island'}>
    {excursions.map(target=>{
      const action=actionFor(target,false);
      return <button key={action} data-action={action} onClick={()=>go(target)}><ActivityIcon action={action}/>{labels[action][zh?0:2]}</button>;
    })}
  </div>;
}
