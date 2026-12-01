import { motivationItems, personalityItems, surveyPages, type SurveyItem } from './questionnaires';
export class SurveyRun {
  items:SurveyItem[];pages:SurveyItem[][];answers:(number|null)[];index=0;elapsed=0;paused=false;finished=false;
  constructor(motivation=false){this.items=motivation?motivationItems():personalityItems();this.pages=surveyPages(this.items);this.answers=Array(this.items.length).fill(null);}
  tick(dt:number){if(!this.paused&&!this.finished&&Number.isFinite(dt)&&dt>0)this.elapsed+=dt;}
  answer(id:number,value:number){const item=this.items[id-1];if(!this.paused&&!this.finished&&item&&Number.isInteger(value)&&value>=0&&value<item.options.length)this.answers[id-1]=value;}
  go(index:number){if(!this.paused&&!this.finished&&index>=0&&index<this.pages.length)this.index=index;}
  get missing(){return this.answers.filter(a=>a===null).length;}
  finish(){if(!this.missing)this.finished=true;else this.index=this.pages.findIndex(page=>page.some(item=>this.answers[item.id-1]===null));}
  pause(){if(!this.finished)this.paused=true;}resume(){this.paused=false;}
}
