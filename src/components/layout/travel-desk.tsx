"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, FileCheck2, Building2, Luggage, ListChecks } from "lucide-react";
import { useLanguage } from "@/lib/i18n/provider";
import items from "./checks.json";

const tools = [
  {url:"/analyze-offer",icon:FileCheck2,name:["مراجعة العرض","Review an offer"],hint:["السعر والرسوم وشروط الإلغاء","Costs, fees and cancellation"]},
  {url:"/analyze-hotel",icon:Building2,name:["هوية الفندق","Hotel identity"],hint:["الاسم والفرع والموقع","Name, branch and location"]},
  {url:"/guides/before-travel-checklist",icon:Luggage,name:["قائمة قبل السفر","Before departure"],hint:["الوثائق والحجوزات والأمتعة","Documents, bookings and baggage"]},
];

export function TravelDesk(){
 const path=usePathname();
 const lang=useLanguage().locale==="ar"?0:1;
 const [checked,change]=useState<number[]>([]);
 const index=tools.findIndex(t=>t.url===path);
 if(path==="/")return <section className="desk" id="tools" aria-label={lang?"Traveler tools":"أدوات المسافر"}>
 {tools.map(({url,icon:Icon,name,hint})=><Link key={url} href={url}><Icon aria-hidden/><span>{name[lang]}<small>{hint[lang]}</small></span><ArrowLeft aria-hidden className="ltr:rotate-180"/></Link>)}
 </section>;
 if(index<0)return null;
 const choices=items[lang][index];
 const count=choices.filter((_,i)=>checked.includes(index*10+i)).length;
 return <details className="quick" key={index}><summary><ListChecks aria-hidden size={21}/>{lang?"Self-check":"مراجعة ذاتية"} · {tools[index].name[lang]}<span aria-live="polite">{count} / {choices.length}</span></summary>
 <div>{choices.map((label,i)=>{const id=index*10+i;return <label key={id}><input type="checkbox" checked={checked.includes(id)} onChange={()=>change(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])}/>{label}</label>})}
 <div className="flex flex-wrap items-center justify-between gap-3 py-3"><span>{lang?"Clears on reload.":"تُمسح اختياراتك عند تحديث الصفحة."}</span><button onClick={()=>change(old=>old.filter(x=>Math.floor(x/10)!==index))}>{lang?"Reset":"مسح الاختيارات"}</button></div></div></details>;
}
