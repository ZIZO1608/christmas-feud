/* All the questions. The game loads this file in the browser and server.js uses it for the family vote.
   Each question: English, Arabic, then the answers with preset points (used until the family votes). */
const BANK=(()=>{
const RAW=[
["Who is always late?", "مين دايماً بيتأخر؟", ["Nareg", "ناريك", 36], ["Zaven", "زاوين", 29], ["Serj", "سيرج", 16], ["Rakel", "راكيل", 11], ["Jano", "جانو", 8]],
["Who eats the most?", "مين بياكل أكتر شي؟", ["Garen", "غارين", 32], ["Vatche", "فاتشي", 26], ["Jano", "جانو", 19], ["Gary", "غاري", 13], ["Serj", "سيرج", 10]],
["Who farts the most?", "مين بيفسّي أكتر شي؟", ["Vatche", "فاتشي", 36], ["Garen", "غارين", 29], ["Gary", "غاري", 16], ["Jean", "جان", 11], ["Sako", "ساكو", 8]],
["Who talks the most?", "مين بيحكي أكتر شي؟", ["Houry", "هوري", 36], ["Garbis", "غاربيس", 29], ["Rakel", "راكيل", 16], ["Noushig", "نوشيك", 11], ["Jean", "جان", 8]],
["Who drinks Nescafé 24 hours a day?", "مين بيشرب نسكافيه 24 ساعة؟", ["Gary", "غاري", 36], ["Sako", "ساكو", 29], ["Karni", "كارني", 16], ["Zaven", "زاوين", 11], ["Houry", "هوري", 8]],
["Who gets angry the fastest?", "مين بيعصّب أسرع شي؟", ["Vatche", "فاتشي", 45], ["Garbis", "غاربيس", 20], ["Serj", "سيرج", 15], ["Houry", "هوري", 12], ["Jean", "جان", 8]],
["Who spends the longest time in the toilet?", "مين بيطوّل أكتر شي بالحمّام؟", ["Garen", "غارين", 32], ["Nareg", "ناريك", 26], ["Gary", "غاري", 19], ["Jano", "جانو", 13], ["Serj", "سيرج", 10]],
["Who drives the craziest?", "مين بيسوق أجنّ سواقة؟", ["Galin", "غالين", 36], ["Zaven", "زاوين", 29], ["Gary", "غاري", 16], ["Nareg", "ناريك", 11], ["Rakel", "راكيل", 8]],
["Who burps the loudest after eating?", "مين بيتدشّى أعلى شي بعد الأكل؟", ["Vatche", "فاتشي", 36], ["Garen", "غارين", 29], ["Jano", "جانو", 16], ["Nareg", "ناريك", 11], ["Sako", "ساكو", 8]],
["Who goes home last?", "مين آخر واحد بيروح عالبيت؟", ["Zaven", "زاوين", 32], ["Sako", "ساكو", 26], ["Nareg", "ناريك", 19], ["Rakel", "راكيل", 13], ["Jano", "جانو", 10]],
["Who farts and blames someone else?", "مين بيفسّي وبيتهم غيره؟", ["Sako", "ساكو", 34], ["Garen", "غارين", 26], ["Jano", "جانو", 18], ["Vatche", "فاتشي", 13], ["Nareg", "ناريك", 9]],
["Who laughs the loudest?", "مين ضحكته أعلى شي؟", ["Vatche", "فاتشي", 45], ["Rakel", "راكيل", 20], ["Noushig", "نوشيك", 15], ["Jano", "جانو", 12], ["Garen", "غارين", 8]],
["Who is the best dancer?", "مين أحلى رقص؟", ["Galin", "غالين", 45], ["Karni", "كارني", 20], ["Serj", "سيرج", 15], ["Rakel", "راكيل", 12], ["Jano", "جانو", 8]],
["Who is the worst singer?", "مين أبشع صوت بالغنا؟", ["Ani", "آني", 32], ["Noushig", "نوشيك", 26], ["Sako", "ساكو", 19], ["Gary", "غاري", 13], ["Jean", "جان", 10]],
["Who snores the loudest?", "مين بيشخر أعلى شي؟", ["Garbis", "غاربيس", 34], ["Jean", "جان", 26], ["Serj", "سيرج", 18], ["Vatche", "فاتشي", 13], ["Gary", "غاري", 9]],
["Who is always on the phone?", "مين دايماً عالموبايل؟", ["Vatche", "فاتشي", 36], ["Zaven", "زاوين", 29], ["Karni", "كارني", 16], ["Serj", "سيرج", 11], ["Galin", "غالين", 8]],
["Who falls asleep first?", "مين بينام أول واحد؟", ["Vatche", "فاتشي", 45], ["Jean", "جان", 20], ["Garbis", "غاربيس", 15], ["Noushig", "نوشيك", 12], ["Gary", "غاري", 8]],
["Who tells the worst jokes?", "مين نكته أبيخ شي؟", ["Sako", "ساكو", 36], ["Garen", "غارين", 29], ["Jean", "جان", 16], ["Garbis", "غاربيس", 11], ["Zaven", "زاوين", 8]],
["Who is the best cook?", "مين أطيب طبخ؟", ["Ani", "آني", 32], ["Noushig", "نوشيك", 26], ["Houry", "هوري", 19], ["Rakel", "راكيل", 13], ["Garbis", "غاربيس", 10]],
["Who spends the most on shopping?", "مين بيصرف أكتر شي عالتسوّق؟", ["Ani", "آني", 32], ["Galin", "غالين", 26], ["Karni", "كارني", 19], ["Rakel", "راكيل", 13], ["Houry", "هوري", 10]],
["Who takes the most selfies?", "مين بيتصور سيلفي أكتر شي؟", ["Galin", "غالين", 36], ["Karni", "كارني", 29], ["Rakel", "راكيل", 16], ["Gary", "غاري", 11], ["Ani", "آني", 8]]];
/* added later: about the family */
const NAMES=[
["Who says “five minutes away” while still at home?","مين بيقول «خمس دقايق وبكون عندك» وهو لسا بالبيت؟",["Zaven","زاوين",34],["Nareg","ناريك",27],["Galin","غالين",18],["Serj","سيرج",12],["Jano","جانو",9]],
["Who answers a WhatsApp message after three days?","مين بيرد عالواتساب بعد تلات أيام؟",["Sako","ساكو",33],["Garen","غارين",26],["Jean","جان",19],["Nareg","ناريك",13],["Ani","آني",9]],
["Who cries during films?","مين بيبكي بالأفلام؟",["Houry","هوري",35],["Rakel","راكيل",25],["Karni","كارني",18],["Garbis","غاربيس",13],["Ani","آني",9]],
["Who cheats at cards?","مين بيغش بلعب الورق؟",["Gary","غاري",34],["Jean","جان",25],["Vatche","فاتشي",19],["Sako","ساكو",13],["Zaven","زاوين",9]],
["Who comes back from the shop with everything except what they went for?","مين بيرجع من السوق بكل شي إلا اللي راح مشانه؟",["Jean","جان",32],["Garbis","غاربيس",26],["Rakel","راكيل",19],["Serj","سيرج",13],["Noushig","نوشيك",10]],
["Who dies first in a horror film?","مين أول واحد بيموت بفيلم رعب؟",["Jano","جانو",33],["Garen","غارين",26],["Karni","كارني",18],["Gary","غاري",13],["Vatche","فاتشي",10]],
["Who gives advice and never follows it?","مين بيعطي نصايح وما بيعمل فيها؟",["Garbis","غاربيس",34],["Houry","هوري",25],["Sako","ساكو",19],["Ani","آني",12],["Vatche","فاتشي",10]]];
const MORE=[['Silva','سيلفا'],['Garbis Thomas','غاربيس توماس']];
const GUESTS=[...new Map([...RAW.flatMap(r=>r.slice(2)),...MORE].map(a=>[a[0],{en:a[0],ar:a[1]}])).values()].sort((a,b)=>a.en<b.en?-1:1);
const mk=(id,x)=>(r,i)=>({id:id+i,on:true,...x,q:{en:r[0],ar:r[1]},a:r.slice(2).map(a=>({en:a[0],ar:a[1],p:a[2]}))});
/* every answer is a family name */
const all=()=>[...NAMES.map(mk('n',{})),...RAW.map(mk('b',{}))];
return{all,GUESTS}})();
if(typeof module!=='undefined')module.exports=BANK;
